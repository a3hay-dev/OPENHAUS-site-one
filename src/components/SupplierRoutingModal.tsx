import React, { useState, useEffect, useCallback } from 'react';
import { X, Plus, Trash2, Check, Mail, Lock, AlertCircle, FileText } from 'lucide-react';

interface SupplierRecord {
  id: string;
  name: string;
  email: string;
  specialisation: string;
  region: string;
  selected: boolean;
  createdAt: string;
}

interface LeadRecord {
  id: string;
  createdAt: string;
  name: string;
  contact: string;
  location: string;
  projectType: 'Residential' | 'Commercial';
  requirements: string;
  attachments: { filename: string; size: number }[];
  recipientEmails: string[];
  deliveryStatus: string;
  deliveryNote: string;
}

interface SupplierRoutingModalProps {
  open: boolean;
  onClose: () => void;
  onSuppliersUpdated?: () => void;
}

export const SupplierRoutingModal: React.FC<SupplierRoutingModalProps> = ({
  open,
  onClose,
  onSuppliersUpdated,
}) => {
  const [token, setToken] = useState<string | null>(null);
  const [claimed, setClaimed] = useState<boolean>(true);
  const [smtpConfigured, setSmtpConfigured] = useState<boolean>(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'suppliers' | 'leads'>('suppliers');
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [actionError, setActionError] = useState('');

  // Add supplier form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newSpec, setNewSpec] = useState('Architectural Aluminium & Glazing');
  const [newRegion, setNewRegion] = useState('All Regions');
  const [addingSupplier, setAddingSupplier] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      if (res.ok) {
        const data = (await res.json()) as {
          claimed: boolean;
          smtpConfigured: boolean;
        };
        setClaimed(data.claimed);
        setSmtpConfigured(data.smtpConfigured);
      }
    } catch {
      // Ignore network status failure cleanly
    }
  }, []);

  const fetchProtectedData = useCallback(
    async (authToken: string) => {
      try {
        const headers = { Authorization: `Bearer ${authToken}` };
        const [supRes, leadRes] = await Promise.all([
          fetch('/api/suppliers', { headers }),
          fetch('/api/leads', { headers }),
        ]);

        if (supRes.status === 401 || leadRes.status === 401) {
          setToken(null);
          return;
        }
        if (supRes.ok) {
          const supData = (await supRes.json()) as {
            suppliers: SupplierRecord[];
            smtpConfigured: boolean;
          };
          setSuppliers(supData.suppliers || []);
          setSmtpConfigured(Boolean(supData.smtpConfigured));
        }
        if (leadRes.ok) {
          const leadData = (await leadRes.json()) as { leads: LeadRecord[] };
          setLeads(leadData.leads || []);
        }
      } catch {
        setActionError('Unable to load supplier routing records.');
      }
    },
    []
  );

  useEffect(() => {
    if (!open) return;
    fetchStatus();
    if (token) {
      fetchProtectedData(token);
    }
  }, [open, token, fetchStatus, fetchProtectedData]);

  if (!open) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = claimed ? '/api/admin/login' : '/api/admin/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
      } else {
        setToken(data.token);
        setPasscode('');
        setClaimed(true);
        await fetchProtectedData(data.token);
      }
    } catch {
      setAuthError('Network error while authenticating.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setActionError('');
    setAddingSupplier(true);
    try {
      const res = await fetch('/api/suppliers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          specialisation: newSpec,
          region: newRegion,
        }),
      });
      const data = (await res.json()) as { supplier?: SupplierRecord; error?: string };
      if (!res.ok || !data.supplier) {
        setActionError(data.error || 'Could not add supplier.');
      } else {
        setSuppliers((prev) => [...prev, data.supplier!]);
        setNewName('');
        setNewEmail('');
        onSuppliersUpdated?.();
      }
    } catch {
      setActionError('Network error adding supplier.');
    } finally {
      setAddingSupplier(false);
    }
  };

  const handleToggleSupplier = async (supplier: SupplierRecord) => {
    if (!token) return;
    setActionError('');
    try {
      const res = await fetch(`/api/suppliers/${supplier.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ selected: !supplier.selected }),
      });
      if (res.ok) {
        setSuppliers((prev) =>
          prev.map((s) =>
            s.id === supplier.id ? { ...s, selected: !supplier.selected } : s
          )
        );
        onSuppliersUpdated?.();
      }
    } catch {
      setActionError('Unable to update supplier selection.');
    }
  };

  const handleDeleteSupplier = async (id: string) => {
    if (!token) return;
    setActionError('');
    try {
      const res = await fetch(`/api/suppliers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setSuppliers((prev) => prev.filter((s) => s.id !== id));
        onSuppliersUpdated?.();
      }
    } catch {
      setActionError('Unable to remove supplier.');
    }
  };

  const selectedCount = suppliers.filter((s) => s.selected).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#252A26]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Supplier Lead Routing Console"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-[#E3E5E1] rounded-[3px] max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 sm:px-8 py-5 border-b border-[#E3E5E1] flex items-center justify-between gap-4 bg-[#F5F5F2]">
          <div>
            <p className="micro-label text-[#9B2028] mb-1">OWNER ROUTING CONSOLE</p>
            <h3 className="font-serif font-normal text-[24px] text-[#252A26]">
              Selected Fenestration Suppliers &amp; Sales Leads
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close supplier console"
            className="p-2 text-[#737A73] hover:text-[#252A26] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 overflow-y-auto flex-1">
          {!token ? (
            <form onSubmit={handleAuthSubmit} className="max-w-md mx-auto py-6 space-y-5">
              <div className="flex items-center gap-2.5 text-[#252A26]">
                <Lock className="w-5 h-5 text-[#9B2028]" strokeWidth={1.5} />
                <h4 className="font-serif text-[22px]">
                  {claimed ? 'Owner Sign-In' : 'Set Owner Passcode (First-Run Setup)'}
                </h4>
              </div>
              <p className="text-[14px] leading-[1.6] text-[#737A73]">
                {claimed
                  ? 'Enter your owner passcode to manage which fenestration suppliers receive incoming customer and architect sales leads.'
                  : 'Create an owner passcode (minimum 6 characters) to protect your supplier email list and incoming project leads. You can also set ADMIN_PASSCODE in Secrets.'}
              </p>

              <div>
                <label
                  htmlFor="owner-passcode"
                  className="block micro-label text-[#737A73] mb-2"
                >
                  {claimed ? 'PASSCODE' : 'CHOOSE OWNER PASSCODE'}
                </label>
                <input
                  id="owner-passcode"
                  type="password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode"
                  required
                  className="w-full px-3.5 py-3 text-[14px] text-[#252A26] bg-[#F5F5F2] border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26]"
                />
              </div>

              {authError && (
                <p className="text-[13px] text-[#9B2028] bg-[#9B2028]/8 border border-[#9B2028]/25 rounded-[2px] px-3.5 py-2">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 px-6 text-[13.5px] font-medium text-white bg-[#9B2028] hover:bg-[#821920] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
              >
                {authLoading
                  ? 'Verifying...'
                  : claimed
                  ? 'Unlock Supplier Routing'
                  : 'Save Passcode & Continue'}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {/* SMTP Status Banner */}
              <div
                className={`p-4 rounded-[2px] border flex items-start gap-3 text-[13.5px] ${
                  smtpConfigured
                    ? 'bg-[#DCE3DB]/45 border-[#252A26]/25 text-[#252A26]'
                    : 'bg-[#EEECE5]/70 border-[#E3E5E1] text-[#252A26]'
                }`}
              >
                {smtpConfigured ? (
                  <Mail className="w-4 h-4 text-[#252A26] shrink-0 mt-0.5" strokeWidth={1.5} />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#9B2028] shrink-0 mt-0.5" strokeWidth={1.5} />
                )}
                <div>
                  <p className="font-medium">
                    {smtpConfigured
                      ? `Live SMTP Email Delivery Active (${selectedCount} selected supplier${selectedCount === 1 ? '' : 's'})`
                      : 'SMTP Mail Credentials Not Configured Yet'}
                  </p>
                  <p className="text-[12.5px] text-[#737A73] mt-0.5">
                    {smtpConfigured
                      ? 'Every submitted customer or architect brief and its attached drawings are automatically emailed as a sales lead to your checked suppliers below.'
                      : 'Add SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM in Settings → Secrets (or Render Environment Variables) to send live emails automatically.'}
                  </p>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex items-center justify-between border-b border-[#E3E5E1] pb-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('suppliers')}
                    className={`px-4 py-2 text-[13px] font-medium rounded-[2px] border cursor-pointer ${
                      activeTab === 'suppliers'
                        ? 'bg-[#252A26] text-white border-[#252A26]'
                        : 'bg-white text-[#737A73] border-[#E3E5E1]'
                    }`}
                  >
                    Selected Suppliers ({selectedCount}/{suppliers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('leads')}
                    className={`px-4 py-2 text-[13px] font-medium rounded-[2px] border cursor-pointer ${
                      activeTab === 'leads'
                        ? 'bg-[#252A26] text-white border-[#252A26]'
                        : 'bg-white text-[#737A73] border-[#E3E5E1]'
                    }`}
                  >
                    Dispatched Leads ({leads.length})
                  </button>
                </div>
              </div>

              {actionError && (
                <p className="text-[13px] text-[#9B2028] bg-[#9B2028]/8 border border-[#9B2028]/25 rounded-[2px] px-3.5 py-2">
                  {actionError}
                </p>
              )}

              {activeTab === 'suppliers' ? (
                <div className="space-y-6">
                  {/* Add Supplier Form */}
                  <form
                    onSubmit={handleAddSupplier}
                    className="bg-[#F5F5F2] border border-[#E3E5E1] rounded-[2px] p-4 space-y-3"
                  >
                    <p className="micro-label text-[#737A73]">ADD FENESTRATION SUPPLIER</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Supplier / Fabricator Name"
                        required
                        className="px-3 py-2 text-[13.5px] bg-white border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26]"
                      />
                      <input
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="sales@supplier.com"
                        required
                        className="px-3 py-2 text-[13.5px] bg-white border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26]"
                      />
                      <input
                        type="text"
                        value={newSpec}
                        onChange={(e) => setNewSpec(e.target.value)}
                        placeholder="Specialisation (e.g. Slimline Aluminium)"
                        className="px-3 py-2 text-[13.5px] bg-white border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26]"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newRegion}
                          onChange={(e) => setNewRegion(e.target.value)}
                          placeholder="Region"
                          className="flex-1 px-3 py-2 text-[13.5px] bg-white border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26]"
                        />
                        <button
                          type="submit"
                          disabled={addingSupplier}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-[#9B2028] hover:bg-[#821920] rounded-[2px] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-4 h-4" strokeWidth={1.75} />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </form>

                  {/* Supplier List */}
                  {suppliers.length === 0 ? (
                    <div className="py-10 text-center border border-dashed border-[#E3E5E1] rounded-[2px]">
                      <p className="text-[14px] text-[#737A73]">
                        No suppliers configured yet. Add your first fenestration supplier email above to start routing incoming sales leads.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {suppliers.map((sup) => (
                        <div
                          key={sup.id}
                          className={`p-4 border rounded-[2px] flex items-center justify-between gap-4 ${
                            sup.selected
                              ? 'bg-white border-[#252A26]'
                              : 'bg-[#F5F5F2]/60 border-[#E3E5E1] opacity-75'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() => handleToggleSupplier(sup)}
                              aria-label={
                                sup.selected
                                  ? `Unselect ${sup.name}`
                                  : `Select ${sup.name}`
                              }
                              className={`mt-0.5 w-5 h-5 rounded-[2px] border flex items-center justify-center shrink-0 cursor-pointer ${
                                sup.selected
                                  ? 'bg-[#9B2028] border-[#9B2028] text-white'
                                  : 'bg-white border-[#737A73]'
                              }`}
                            >
                              {sup.selected && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
                            </button>
                            <div className="min-w-0">
                              <p className="text-[14.5px] font-medium text-[#252A26] truncate">
                                {sup.name}
                              </p>
                              <p className="text-[13px] font-mono text-[#9B2028] truncate">
                                {sup.email}
                              </p>
                              <p className="text-[12px] text-[#737A73] mt-0.5">
                                {sup.specialisation} · {sup.region}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-[11.5px] font-medium text-[#737A73]">
                              {sup.selected ? 'Receiving Leads' : 'Paused'}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteSupplier(sup.id)}
                              aria-label={`Remove ${sup.name}`}
                              className="p-1.5 text-[#737A73] hover:text-[#9B2028] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {leads.length === 0 ? (
                    <div className="py-10 text-center border border-dashed border-[#E3E5E1] rounded-[2px]">
                      <p className="text-[14px] text-[#737A73]">
                        No customer or architect leads have been submitted yet.
                      </p>
                    </div>
                  ) : (
                    leads.map((lead) => (
                      <div
                        key={lead.id}
                        className="border border-[#E3E5E1] rounded-[2px] p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-medium text-[14.5px] text-[#252A26]">
                              {lead.name}
                            </span>
                            <span className="text-[13px] text-[#737A73] ml-2">
                              {lead.contact} · {lead.projectType} · {lead.location}
                            </span>
                          </div>
                          <span
                            className={`text-[11.5px] font-medium px-2.5 py-1 rounded-[2px] border ${
                              lead.deliveryStatus === 'smtp_sent'
                                ? 'bg-[#DCE3DB] text-[#252A26] border-[#252A26]/20'
                                : 'bg-[#F5F5F2] text-[#9B2028] border-[#E3E5E1]'
                            }`}
                          >
                            {lead.deliveryStatus === 'smtp_sent'
                              ? `Emailed (${lead.recipientEmails.length})`
                              : lead.deliveryStatus === 'no_active_suppliers'
                              ? 'No Active Suppliers'
                              : 'Queued (SMTP Unconfigured)'}
                          </span>
                        </div>
                        <p className="text-[13px] text-[#252A26]/85 leading-[1.55]">
                          {lead.requirements}
                        </p>
                        {lead.attachments.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {lead.attachments.map((att, idx) => (
                              <span
                                key={`${att.filename}-${idx}`}
                                className="inline-flex items-center gap-1.5 text-[12px] text-[#737A73] bg-[#F5F5F2] px-2.5 py-1 rounded-[2px] border border-[#E3E5E1]"
                              >
                                <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                                {att.filename}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
