import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import nodemailer from 'nodemailer';

interface SupplierRecord {
  id: string;
  name: string;
  email: string;
  specialisation: string;
  region: string;
  selected: boolean;
  createdAt: string;
}

interface LeadAttachmentMeta {
  filename: string;
  size: number;
  mimetype: string;
}

interface LeadRecord {
  id: string;
  createdAt: string;
  name: string;
  contact: string;
  location: string;
  projectType: 'Residential' | 'Commercial';
  requirements: string;
  attachments: LeadAttachmentMeta[];
  recipientEmails: string[];
  deliveryStatus: 'smtp_sent' | 'queued_smtp_unconfigured' | 'no_active_suppliers' | 'smtp_error';
  deliveryNote: string;
}

interface StoreState {
  adminHash: string | null;
  suppliers: SupplierRecord[];
  leads: LeadRecord[];
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const STORE_PATH = path.resolve(process.cwd(), '.openhaus-store.json');
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.dwg',
  '.dxf',
  '.xlsx',
  '.xls',
  '.csv',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeFilename(rawName: string): string {
  const base = path.basename(rawName || 'attachment');
  return base.replace(/[\r\n\t\0<>:"/\\|?*]+/g, '_').slice(0, 140) || 'attachment';
}

function hashPasscode(passcode: string, saltHex?: string): string {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derived = crypto.scryptSync(passcode, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

function verifyEnvPasscode(passcode: string, envPasscode: string): boolean {
  const a = crypto.createHash('sha256').update(passcode).digest();
  const b = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(a, b);
}

function signToken(role: 'owner'): string {
  const payload = Buffer.from(
    JSON.stringify({
      role,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'owner' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function loadStore(): StoreState {
  const initialEnvSuppliers: SupplierRecord[] = (process.env.SUPPLIER_LEAD_EMAILS || '')
    .split(',')
    .map((item) => item.trim())
    .filter((email) => EMAIL_REGEX.test(email))
    .map((email, idx) => ({
      id: `env-supplier-${idx + 1}`,
      name: email.split('@')[0].replace(/[._-]+/g, ' ').toUpperCase(),
      email,
      specialisation: 'Architectural Fenestration Partner',
      region: 'Configured via Environment',
      selected: true,
      createdAt: new Date().toISOString(),
    }));

  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreState>;
      const suppliers = Array.isArray(parsed.suppliers) ? parsed.suppliers : initialEnvSuppliers;
      return {
        adminHash: typeof parsed.adminHash === 'string' ? parsed.adminHash : null,
        suppliers,
        leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      };
    }
  } catch {
    // Fallback cleanly to empty store if unreadable
  }

  return {
    adminHash: null,
    suppliers: initialEnvSuppliers,
    leads: [],
  };
}

function saveStore(state: StoreState): void {
  fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), 'utf8');
}

function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (ALLOWED_EXTENSIONS.has(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${ext || 'unknown'}. Allowed: PDF, DWG, DXF, XLSX, CSV, PNG, JPG, WEBP.`));
    }
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const store = loadStore();

  const requireOwnerAuth = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token || !verifyToken(token)) {
      res.status(401).json({ error: 'Owner authentication required.' });
      return;
    }
    next();
  };

  // Owner auth status (never reveals passcode or supplier emails)
  app.get('/api/admin/status', (_req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const claimed = envConfigured || Boolean(store.adminHash);
    res.json({
      claimed,
      smtpConfigured: isSmtpConfigured(),
      activeSupplierCount: store.suppliers.filter((s) => s.selected).length,
    });
  });

  // First-run owner passcode claim (only allowed when ADMIN_PASSCODE unset and no hash claimed yet)
  app.post('/api/admin/claim', (req, res) => {
    if (process.env.ADMIN_PASSCODE?.trim() || store.adminHash) {
      res.status(409).json({ error: 'Owner passcode is already configured.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Passcode must be between 6 and 128 characters.' });
      return;
    }
    store.adminHash = hashPasscode(passcode);
    saveStore(store);
    res.json({ token: signToken('owner') });
  });

  // Owner login
  app.post('/api/admin/login', (req, res) => {
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const valid = envPasscode
      ? verifyEnvPasscode(passcode, envPasscode)
      : store.adminHash
      ? verifyPasscodeHash(passcode, store.adminHash)
      : false;

    if (!valid) {
      res.status(401).json({ error: 'Invalid owner passcode.' });
      return;
    }
    res.json({ token: signToken('owner') });
  });

  // Authenticated supplier management routes
  app.get('/api/suppliers', requireOwnerAuth, (_req, res) => {
    res.json({
      suppliers: store.suppliers,
      smtpConfigured: isSmtpConfigured(),
    });
  });

  app.post('/api/suppliers', requireOwnerAuth, (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 120) : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase().slice(0, 160) : '';
    const specialisation =
      typeof req.body?.specialisation === 'string'
        ? req.body.specialisation.trim().slice(0, 140)
        : 'Architectural Aluminium & Glazing';
    const region =
      typeof req.body?.region === 'string' ? req.body.region.trim().slice(0, 100) : 'All Regions';

    if (!name || !EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Valid supplier name and email address are required.' });
      return;
    }

    if (store.suppliers.some((s) => s.email.toLowerCase() === email)) {
      res.status(409).json({ error: 'A supplier with this email already exists.' });
      return;
    }

    const newSupplier: SupplierRecord = {
      id: crypto.randomUUID(),
      name,
      email,
      specialisation,
      region,
      selected: true,
      createdAt: new Date().toISOString(),
    };
    store.suppliers.push(newSupplier);
    saveStore(store);
    res.status(201).json({ supplier: newSupplier });
  });

  app.patch('/api/suppliers/:id', requireOwnerAuth, (req, res) => {
    const target = store.suppliers.find((s) => s.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Supplier not found.' });
      return;
    }
    if (typeof req.body?.selected === 'boolean') {
      target.selected = req.body.selected;
    }
    if (typeof req.body?.name === 'string' && req.body.name.trim()) {
      target.name = req.body.name.trim().slice(0, 120);
    }
    if (typeof req.body?.email === 'string' && EMAIL_REGEX.test(req.body.email.trim())) {
      target.email = req.body.email.trim().toLowerCase().slice(0, 160);
    }
    if (typeof req.body?.specialisation === 'string') {
      target.specialisation = req.body.specialisation.trim().slice(0, 140);
    }
    if (typeof req.body?.region === 'string') {
      target.region = req.body.region.trim().slice(0, 100);
    }
    saveStore(store);
    res.json({ supplier: target });
  });

  app.delete('/api/suppliers/:id', requireOwnerAuth, (req, res) => {
    const idx = store.suppliers.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Supplier not found.' });
      return;
    }
    store.suppliers.splice(idx, 1);
    saveStore(store);
    res.json({ ok: true });
  });

  app.get('/api/leads', requireOwnerAuth, (_req, res) => {
    res.json({ leads: store.leads.slice().reverse() });
  });

  // Public customer / architect sales lead submission with attached drawings & docs
  app.post('/api/leads', (req, res) => {
    upload.array('documents', 5)(req, res, async (uploadErr) => {
      if (uploadErr) {
        const msg =
          uploadErr instanceof Error ? uploadErr.message : 'File upload rejected.';
        res.status(400).json({ error: msg });
        return;
      }

      const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 120) : '';
      const contact =
        typeof req.body?.contact === 'string' ? req.body.contact.trim().slice(0, 160) : '';
      const location =
        typeof req.body?.location === 'string' ? req.body.location.trim().slice(0, 140) : '';
      const rawType = req.body?.projectType;
      const projectType: 'Residential' | 'Commercial' =
        rawType === 'Commercial' ? 'Commercial' : 'Residential';
      const requirements =
        typeof req.body?.requirements === 'string'
          ? req.body.requirements.trim().slice(0, 5000)
          : '';
      const consent = req.body?.consent === 'true' || req.body?.consent === true;

      if (!name || contact.length < 5 || !location || !requirements) {
        res.status(400).json({
          error: 'Name, contact details, project location, and requirements are required.',
        });
        return;
      }
      if (!consent) {
        res.status(400).json({
          error: 'Supplier-sharing consent must be accepted before submitting.',
        });
        return;
      }

      const uploadedFiles = Array.isArray(req.files) ? req.files : [];
      const attachmentMeta: LeadAttachmentMeta[] = uploadedFiles.map((file) => ({
        filename: sanitizeFilename(file.originalname),
        size: file.size,
        mimetype: file.mimetype || 'application/octet-stream',
      }));

      const selectedSuppliers = store.suppliers.filter(
        (s) => s.selected && EMAIL_REGEX.test(s.email)
      );
      const recipientEmails = selectedSuppliers.map((s) => s.email);

      let deliveryStatus: LeadRecord['deliveryStatus'] = 'queued_smtp_unconfigured';
      let deliveryNote = '';

      if (recipientEmails.length === 0) {
        deliveryStatus = 'no_active_suppliers';
        deliveryNote =
          'Brief recorded. No active fenestration supplier emails are currently selected in the Supplier Routing console.';
      } else if (!isSmtpConfigured()) {
        deliveryStatus = 'queued_smtp_unconfigured';
        deliveryNote = `Brief recorded for ${recipientEmails.length} selected supplier(s). Configure SMTP_HOST, SMTP_USER, and SMTP_PASS in Secrets to send live emails automatically.`;
      } else {
        try {
          const smtpPort = Number(process.env.SMTP_PORT) || 587;
          const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST?.trim(),
            port: smtpPort,
            secure: smtpPort === 465,
            auth: {
              user: process.env.SMTP_USER?.trim(),
              pass: process.env.SMTP_PASS?.trim(),
            },
          });

          const safeName = escapeHtml(name);
          const safeContact = escapeHtml(contact);
          const safeLocation = escapeHtml(location);
          const safeType = escapeHtml(projectType);
          const safeReqs = escapeHtml(requirements).replace(/\n/g, '<br/>');
          const filesListHtml =
            attachmentMeta.length > 0
              ? attachmentMeta
                  .map(
                    (f) =>
                      `<li>${escapeHtml(f.filename)} (${Math.max(1, Math.round(f.size / 1024))} KB)</li>`
                  )
                  .join('')
              : '<li>No files attached</li>';

          const fromAddress =
            process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim();

          await transporter.sendMail({
            from: `"OPENHAUS Sales Leads" <${fromAddress}>`,
            bcc: recipientEmails,
            replyTo: EMAIL_REGEX.test(contact) ? contact : undefined,
            subject: `[OPENHAUS Lead] ${projectType} Project · ${location} (${name})`,
            text: [
              `OPENHAUS — NEW FENESTRATION SALES LEAD`,
              `----------------------------------------`,
              `Name: ${name}`,
              `Contact: ${contact}`,
              `Project Location: ${location}`,
              `Project Type: ${projectType}`,
              ``,
              `Requirements & Opening Notes:`,
              requirements,
              ``,
              `Attached Documents: ${
                attachmentMeta.length > 0
                  ? attachmentMeta.map((f) => f.filename).join(', ')
                  : 'None'
              }`,
            ].join('\n'),
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #252A26; max-width: 640px; margin: 0 auto; border: 1px solid #E3E5E1; padding: 28px;">
                <p style="font-size: 11px; letter-spacing: 0.14em; color: #9B2028; text-transform: uppercase; margin: 0 0 8px;">OPENHAUS · SALES LEAD DISPATCH</p>
                <h2 style="font-weight: 500; font-size: 22px; margin: 0 0 20px; color: #252A26;">New ${safeType} Fenestration Enquiry</h2>
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
                  <tr><td style="padding: 8px 0; color: #737A73; width: 150px; border-bottom: 1px solid #E3E5E1;">Client / Architect</td><td style="padding: 8px 0; font-weight: 600; border-bottom: 1px solid #E3E5E1;">${safeName}</td></tr>
                  <tr><td style="padding: 8px 0; color: #737A73; border-bottom: 1px solid #E3E5E1;">Contact</td><td style="padding: 8px 0; font-weight: 600; border-bottom: 1px solid #E3E5E1;">${safeContact}</td></tr>
                  <tr><td style="padding: 8px 0; color: #737A73; border-bottom: 1px solid #E3E5E1;">Location</td><td style="padding: 8px 0; border-bottom: 1px solid #E3E5E1;">${safeLocation}</td></tr>
                  <tr><td style="padding: 8px 0; color: #737A73; border-bottom: 1px solid #E3E5E1;">Project Type</td><td style="padding: 8px 0; border-bottom: 1px solid #E3E5E1;">${safeType}</td></tr>
                </table>
                <p style="font-size: 11px; letter-spacing: 0.12em; color: #737A73; text-transform: uppercase; margin: 0 0 8px;">Requirements &amp; Notes</p>
                <div style="background: #F5F5F2; border: 1px solid #E3E5E1; padding: 16px; font-size: 14px; line-height: 1.6; margin-bottom: 20px;">${safeReqs}</div>
                <p style="font-size: 11px; letter-spacing: 0.12em; color: #737A73; text-transform: uppercase; margin: 0 0 8px;">Attached Drawings &amp; Documents</p>
                <ul style="font-size: 13.5px; color: #252A26; margin: 0; padding-left: 18px;">${filesListHtml}</ul>
              </div>
            `,
            attachments: uploadedFiles.map((file) => ({
              filename: sanitizeFilename(file.originalname),
              content: file.buffer,
              contentType: file.mimetype || 'application/octet-stream',
            })),
          });

          deliveryStatus = 'smtp_sent';
          deliveryNote = `Sales lead and ${attachmentMeta.length} attachment(s) dispatched to ${recipientEmails.length} selected supplier(s).`;
        } catch (mailErr) {
          console.error('SMTP dispatch failed:', mailErr);
          deliveryStatus = 'smtp_error';
          deliveryNote =
            'Lead recorded on server, but SMTP mail delivery failed. Please verify SMTP credentials in environment settings.';
        }
      }

      const leadRecord: LeadRecord = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        name,
        contact,
        location,
        projectType,
        requirements,
        attachments: attachmentMeta,
        recipientEmails,
        deliveryStatus,
        deliveryNote,
      };

      store.leads.push(leadRecord);
      if (store.leads.length > 200) {
        store.leads.splice(0, store.leads.length - 200);
      }
      saveStore(store);

      res.status(201).json({
        id: leadRecord.id,
        deliveryStatus,
        deliveryNote,
        supplierCount: recipientEmails.length,
        attachmentCount: attachmentMeta.length,
      });
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OPENHAUS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start OPENHAUS server:', err);
  process.exit(1);
});
