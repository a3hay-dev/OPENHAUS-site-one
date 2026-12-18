import React, { useState, useEffect, useRef } from 'react';
import { Upload, X, FileText, CheckCircle2, Settings2 } from 'lucide-react';

interface ProjectEnquiryProps {
  prefilledBrief: string;
  onOpenSupplierConsole: () => void;
  supplierCountHint?: number;
}

interface SubmissionResult {
  id: string;
  deliveryStatus: 'smtp_sent' | 'queued_smtp_unconfigured' | 'no_active_suppliers' | 'smtp_error';
  deliveryNote: string;
  supplierCount: number;
  attachmentCount: number;
}

export const ProjectEnquiry: React.FC<ProjectEnquiryProps> = ({
  prefilledBrief,
  onOpenSupplierConsole,
}) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [location, setLocation] = useState('');
  const [projectType, setProjectType] = useState<'Residential' | 'Commercial'>('Residential');
  const [requirements, setRequirements] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [consentChecked, setConsentChecked] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (prefilledBrief) {
      setRequirements((prev) =>
        prev && !prev.startsWith('Window Finder Preliminary Brief')
          ? `${prefilledBrief}\n\n${prev}`
          : prefilledBrief
      );
    }
  }, [prefilledBrief]);

  const handleFilesAdded = (fileList: FileList | null) => {
    if (!fileList) return;
    const incoming = Array.from(fileList);
    setFiles((prev) => [...prev, ...incoming].slice(0, 5));
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!contact.trim() || contact.trim().length < 5) {
      setErrorMsg('Please provide a valid email address or phone number.');
      return;
    }
    if (!location.trim()) {
      setErrorMsg('Please indicate your project city or region.');
      return;
    }
    if (!requirements.trim()) {
      setErrorMsg('Please describe your window or glazing requirements.');
      return;
    }
    if (!consentChecked) {
      setErrorMsg('Please confirm the supplier-sharing consent checkbox before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('contact', contact.trim());
      formData.append('location', location.trim());
      formData.append('projectType', projectType);
      formData.append('requirements', requirements.trim());
      formData.append('consent', 'true');
      files.forEach((file) => {
        formData.append('documents', file);
      });

      const res = await fetch('/api/leads', {
        method: 'POST',
        body: formData,
      });

      const data = (await res.json()) as SubmissionResult & { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to submit project brief.');
        return;
      }

      setResult(data);
    } catch {
      setErrorMsg('Network error while dispatching your project brief. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setName('');
    setContact('');
    setLocation('');
    setProjectType('Residential');
    setRequirements('');
    setFiles([]);
    setConsentChecked(false);
    setErrorMsg('');
    setResult(null);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <section
      id="project-enquiry"
      className="bg-white py-24 md:py-32 border-b border-[#E3E5E1]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Editorial Intro & Specification Bridge */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="micro-label text-[#737A73] mb-3">
                SPECIFICATION BRIDGE &amp; SALES LEAD ROUTING
              </p>
              <h2 className="font-serif font-normal text-[#252A26] text-[clamp(2.1rem,3.8vw,3.25rem)] leading-[1.12] tracking-[-0.02em] mb-6">
                Have a project in mind? Let&apos;s find your solution.
              </h2>
              <p className="text-[16px] leading-[1.65] text-[#737A73] max-w-[46ch] mb-8">
                Share your architectural drawings, window schedules, or early residential ideas. Submitted requirements and attached files are dispatched directly to selected fenestration suppliers as a structured sales lead.
              </p>

              <div className="border-t border-[#E3E5E1] pt-6 space-y-5 text-[14px] text-[#252A26]/85">
                <div>
                  <p className="micro-label text-[#737A73] mb-1">ACCEPTED DOCUMENTS</p>
                  <p>
                    Architectural floor plans, facade elevations, PDF/CAD schedules, BOQ sheets, and site reference photographs (up to 5 files, 10 MB each).
                  </p>
                </div>
                <div>
                  <p className="micro-label text-[#737A73] mb-1">DIRECT SUPPLIER DISPATCH</p>
                  <p>
                    Your brief and attachments are forwarded via email to active vetted fenestration specialists selected by Openhaus.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#E3E5E1]">
              <button
                type="button"
                onClick={onOpenSupplierConsole}
                className="inline-flex items-center gap-2 text-[13px] font-medium text-[#252A26] hover:text-[#9B2028] transition-colors cursor-pointer"
              >
                <Settings2 className="w-4 h-4" strokeWidth={1.5} />
                <span>Owner Console: Select Fenestration Suppliers &amp; View Leads</span>
              </button>
            </div>
          </div>

          {/* Right Column: Minimalist Hairline Form or Dispatch Confirmation */}
          <div className="lg:col-span-7">
            {!result ? (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-[#F5F5F2]/55 border border-[#E3E5E1] rounded-[3px] p-6 sm:p-10 space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block micro-label text-[#737A73] mb-2"
                    >
                      FULL NAME
                    </label>
                    <input
                      id="enquiry-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ananya Sharma / Studio K"
                      className="w-full px-3.5 py-3 text-[14px] text-[#252A26] bg-white border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-contact"
                      className="block micro-label text-[#737A73] mb-2"
                    >
                      EMAIL OR PHONE NUMBER
                    </label>
                    <input
                      id="enquiry-contact"
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="name@studio.com or +91 98..."
                      className="w-full px-3.5 py-3 text-[14px] text-[#252A26] bg-white border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="enquiry-location"
                      className="block micro-label text-[#737A73] mb-2"
                    >
                      PROJECT LOCATION
                    </label>
                    <input
                      id="enquiry-location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="City, Coastal Region, or Country"
                      className="w-full px-3.5 py-3 text-[14px] text-[#252A26] bg-white border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26] transition-colors"
                    />
                  </div>

                  <div>
                    <span className="block micro-label text-[#737A73] mb-2">
                      PROJECT TYPE
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(['Residential', 'Commercial'] as const).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setProjectType(type)}
                          className={`py-3 px-4 text-[13.5px] font-medium rounded-[2px] border transition-colors cursor-pointer ${
                            projectType === type
                              ? 'bg-[#252A26] text-white border-[#252A26]'
                              : 'bg-white text-[#252A26] border-[#E3E5E1] hover:border-[#737A73]'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-requirements"
                    className="block micro-label text-[#737A73] mb-2"
                  >
                    REQUIREMENTS &amp; OPENING NOTES
                  </label>
                  <textarea
                    id="enquiry-requirements"
                    rows={4}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="Outline approximate opening counts, preferred window typologies, acoustic or solar concerns, or finish preferences..."
                    className="w-full px-3.5 py-3 text-[14px] text-[#252A26] bg-white border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26] transition-colors resize-y"
                  />
                </div>

                {/* Clean File Upload Zone */}
                <div>
                  <span className="block micro-label text-[#737A73] mb-2">
                    DRAWINGS, SCHEDULES &amp; REFERENCE FILES (OPTIONAL · MAX 5 FILES)
                  </span>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      handleFilesAdded(e.dataTransfer.files);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`border border-dashed rounded-[2px] p-6 text-center transition-colors cursor-pointer ${
                      isDragging
                        ? 'bg-[#DCE3DB]/50 border-[#252A26]'
                        : 'bg-white border-[#CFD3CC] hover:border-[#737A73]'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.dwg,.dxf,.xlsx,.xls,.csv,.png,.jpg,.jpeg,.webp"
                      onChange={(e) => handleFilesAdded(e.target.files)}
                      className="sr-only"
                    />
                    <Upload
                      className="w-5 h-5 mx-auto mb-2 text-[#737A73]"
                      strokeWidth={1.5}
                    />
                    <p className="text-[13.5px] font-medium text-[#252A26]">
                      Click to browse or drop architectural drawings here
                    </p>
                    <p className="text-[12px] text-[#737A73] mt-1">
                      PDF floor plans, elevations, CAD schedules, BOQs, or site photos
                    </p>
                  </div>

                  {files.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {files.map((file, idx) => (
                        <li
                          key={`${file.name}-${idx}`}
                          className="flex items-center justify-between px-3.5 py-2 bg-white border border-[#E3E5E1] rounded-[2px] text-[13px]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-[#737A73] shrink-0" strokeWidth={1.5} />
                            <span className="truncate text-[#252A26] font-medium">
                              {file.name}
                            </span>
                            <span className="text-[11.5px] text-[#737A73] font-mono tabular-nums shrink-0">
                              {formatBytes(file.size)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            aria-label={`Remove ${file.name}`}
                            className="p-1 text-[#737A73] hover:text-[#9B2028] cursor-pointer"
                          >
                            <X className="w-4 h-4" strokeWidth={1.5} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Consent Checkbox */}
                <label className="flex items-start gap-3 cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[#9B2028] rounded-[2px] cursor-pointer"
                  />
                  <span className="text-[13px] leading-[1.55] text-[#737A73]">
                    I consent to Openhaus reviewing this brief and sharing the submitted project details and attachments with selected architectural fenestration suppliers as a sales lead.
                  </span>
                </label>

                {errorMsg && (
                  <p
                    role="alert"
                    className="text-[13px] font-medium text-[#9B2028] bg-[#9B2028]/8 border border-[#9B2028]/25 rounded-[2px] px-4 py-2.5"
                  >
                    {errorMsg}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-8 py-3.5 text-[14px] font-medium text-white bg-[#9B2028] hover:bg-[#821920] rounded-[2px] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? 'Sending Project Brief...' : 'Submit Project Brief'}
                  </button>
                </div>
              </form>
            ) : (
              /* Post-Submission Lead Dispatch Confirmation Screen */
              <div className="bg-[#DCE3DB]/35 border border-[#252A26] rounded-[3px] p-8 sm:p-10">
                <div className="flex items-center gap-3 mb-4">
                  <CheckCircle2 className="w-6 h-6 text-[#252A26]" strokeWidth={1.5} />
                  <span className="micro-label text-[#9B2028]">
                    {result.deliveryStatus === 'smtp_sent'
                      ? 'SALES LEAD EMAILED TO SUPPLIERS'
                      : 'LEAD RECORDED · CONFIGURATION NOTICE'}
                  </span>
                </div>

                <h3 className="font-serif font-normal text-[clamp(1.6rem,2.4vw,2.15rem)] text-[#252A26] mb-3">
                  {result.deliveryStatus === 'smtp_sent'
                    ? 'Your project brief and documents have been dispatched.'
                    : 'Your project brief has been received.'}
                </h3>

                <p className="text-[14.5px] leading-[1.65] text-[#252A26]/85 mb-6">
                  {result.deliveryNote}
                </p>

                <div className="bg-white border border-[#E3E5E1] rounded-[2px] p-5 mb-6 space-y-2.5 text-[13.5px]">
                  <div className="flex justify-between gap-4 border-b border-[#E3E5E1] pb-2">
                    <span className="text-[#737A73]">Contact</span>
                    <span className="font-medium text-[#252A26] text-right">
                      {name} · {contact}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#E3E5E1] pb-2">
                    <span className="text-[#737A73]">Project</span>
                    <span className="font-medium text-[#252A26] text-right">
                      {projectType} · {location}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#E3E5E1] pb-2">
                    <span className="text-[#737A73]">Attached Files</span>
                    <span className="font-medium text-[#252A26] text-right tabular-nums">
                      {result.attachmentCount}{' '}
                      {result.attachmentCount === 1 ? 'document' : 'documents'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 border-b border-[#E3E5E1] pb-2">
                    <span className="text-[#737A73]">Selected Suppliers</span>
                    <span className="font-medium text-[#252A26] text-right tabular-nums">
                      {result.supplierCount} active
                    </span>
                  </div>
                  <div className="pt-1">
                    <span className="block text-[#737A73] mb-1">Brief Notes</span>
                    <p className="text-[#252A26] leading-[1.55]">{requirements}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-6 py-2.5 text-[13px] font-medium text-[#252A26] bg-white border border-[#E3E5E1] hover:border-[#252A26] rounded-[2px] transition-colors cursor-pointer"
                  >
                    Submit Another Brief
                  </button>
                  {result.deliveryStatus !== 'smtp_sent' && (
                    <button
                      type="button"
                      onClick={onOpenSupplierConsole}
                      className="px-6 py-2.5 text-[13px] font-medium text-white bg-[#9B2028] hover:bg-[#821920] rounded-[2px] transition-colors cursor-pointer"
                    >
                      Configure Suppliers &amp; Mail
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
