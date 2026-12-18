import React, { useState } from 'react';
import { X } from 'lucide-react';

interface FooterProps {
  onSelectKnowledgePath: (path: 'homeowners' | 'architects') => void;
  onOpenSupplierConsole: () => void;
}

type ModalTopic = 'contact' | 'privacy' | 'terms' | null;

export const Footer: React.FC<FooterProps> = ({
  onSelectKnowledgePath,
  onOpenSupplierConsole,
}) => {
  const [modalTopic, setModalTopic] = useState<ModalTopic>(null);

  const navigateTo = (id: string, knowledgePath?: 'homeowners' | 'architects') => {
    if (knowledgePath) {
      onSelectKnowledgePath(knowledgePath);
    }
    const target = document.querySelector(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Editorial About Block */}
      <section
        id="about"
        className="bg-[#FFFFFF] py-20 md:py-24 border-b border-[#E3E5E1]"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="micro-label text-[#737A73] mb-3">ABOUT OPENHAUS</p>
            <h2 className="font-serif font-normal text-[#252A26] text-[clamp(1.85rem,3vw,2.65rem)] leading-[1.16] tracking-[-0.02em]">
              An independent bridge between architectural intent and fenestration clarity.
            </h2>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8 text-[15px] leading-[1.65] text-[#737A73]">
            <p>
              Openhaus was conceived to demystify residential window and glazing specification. Rather than promoting a single extrusion brand or sales catalogue, we organise typologies, coatings, acoustic glass, and RAL finishes into a calm reference library.
            </p>
            <p>
              Homeowners gain plain-language clarity before meeting fabricators, while architects and interior designers access structured elevation logic, benchmark glazing metrics, and clean tender preparation tools.
            </p>
          </div>
        </div>
      </section>

      {/* Minimal Editorial Four-Column Footer on Warm Limestone */}
      <footer className="bg-[#F5F5F2] text-[#252A26] py-16 md:py-20">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[#E3E5E1]">
            {/* Column 1: Brand Mark & Tagline */}
            <div className="lg:col-span-4 space-y-4">
              <p className="text-[19px] font-medium tracking-[0.22em] text-[#252A26]">
                OPENHAUS
              </p>
              <p className="font-serif italic text-[20px] text-[#252A26]/90">
                DESIGN YOUR VIEW for better living.
              </p>
              <p className="text-[13.5px] leading-[1.6] text-[#737A73] max-w-[34ch]">
                Independent residential window discovery, glazing education, and architectural specification guidance.
              </p>
            </div>

            {/* Column 2: Explore */}
            <div className="lg:col-span-3 space-y-3">
              <p className="micro-label text-[#737A73] mb-4">EXPLORE</p>
              <ul className="space-y-2.5 text-[14px]">
                <li>
                  <a
                    href="#discover"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('#discover');
                    }}
                    className="hover:text-[#9B2028] transition-colors"
                  >
                    Discover
                  </a>
                </li>
                <li>
                  <a
                    href="#window-types"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('#window-types');
                    }}
                    className="hover:text-[#9B2028] transition-colors"
                  >
                    Window Types
                  </a>
                </li>
                <li>
                  <a
                    href="#materials"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('#materials');
                    }}
                    className="hover:text-[#9B2028] transition-colors"
                  >
                    Glass and Materials
                  </a>
                </li>
                <li>
                  <a
                    href="#window-finder"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('#window-finder');
                    }}
                    className="hover:text-[#9B2028] transition-colors"
                  >
                    Window Finder
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Knowledge & Projects */}
            <div className="lg:col-span-3 space-y-3">
              <p className="micro-label text-[#737A73] mb-4">KNOWLEDGE &amp; BRIEF</p>
              <ul className="space-y-2.5 text-[14px]">
                <li>
                  <a
                    href="#knowledge-hub"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('#knowledge-hub', 'homeowners');
                    }}
                    className="hover:text-[#9B2028] transition-colors"
                  >
                    Homeowner Knowledge
                  </a>
                </li>
                <li>
                  <a
                    href="#knowledge-hub"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('#knowledge-hub', 'architects');
                    }}
                    className="hover:text-[#9B2028] transition-colors"
                  >
                    Professional Hub
                  </a>
                </li>
                <li>
                  <a
                    href="#project-enquiry"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('#project-enquiry');
                    }}
                    className="hover:text-[#9B2028] transition-colors"
                  >
                    Share Your Project
                  </a>
                </li>
                <li>
                  <a
                    href="#about"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('#about');
                    }}
                    className="hover:text-[#9B2028] transition-colors"
                  >
                    About
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 4: Legal & Connect */}
            <div className="lg:col-span-2 space-y-3">
              <p className="micro-label text-[#737A73] mb-4">STUDIO &amp; LEGAL</p>
              <ul className="space-y-2.5 text-[14px]">
                <li>
                  <button
                    type="button"
                    onClick={() => setModalTopic('contact')}
                    className="hover:text-[#9B2028] transition-colors cursor-pointer text-left"
                  >
                    Contact
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setModalTopic('privacy')}
                    className="hover:text-[#9B2028] transition-colors cursor-pointer text-left"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setModalTopic('terms')}
                    className="hover:text-[#9B2028] transition-colors cursor-pointer text-left"
                  >
                    Terms and Conditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenSupplierConsole}
                    className="hover:text-[#9B2028] transition-colors cursor-pointer text-left"
                  >
                    Supplier Routing
                  </button>
                </li>
              </ul>

              <div className="pt-4 flex items-center gap-4 text-[12.5px] text-[#737A73]">
                <a
                  href="#discover"
                  onClick={(e) => {
                    e.preventDefault();
                    setModalTopic('contact');
                  }}
                  className="hover:text-[#252A26] transition-colors"
                >
                  Instagram
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href="#discover"
                  onClick={(e) => {
                    e.preventDefault();
                    setModalTopic('contact');
                  }}
                  className="hover:text-[#252A26] transition-colors"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12.5px] text-[#737A73]">
            <p>© {new Date().getFullYear()} OPENHAUS. Architectural Fenestration Discovery Platform.</p>
            <p>Educational guidance only · Physical samples recommended for final finish approval.</p>
          </div>
        </div>
      </footer>

      {/* Clean Architectural Reader Modal for Contact / Privacy / Terms */}
      {modalTopic && (
        <div
          className="fixed inset-0 z-50 bg-[#252A26]/35 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Information dialog"
          onClick={() => setModalTopic(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E3E5E1] rounded-[3px] max-w-lg w-full p-7 sm:p-9"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E3E5E1]">
              <div>
                <p className="micro-label text-[#9B2028] mb-1">OPENHAUS STUDIO</p>
                <h3 className="font-serif font-normal text-[26px] text-[#252A26]">
                  {modalTopic === 'contact'
                    ? 'Contact & Enquiries'
                    : modalTopic === 'privacy'
                    ? 'Privacy Policy'
                    : 'Terms and Conditions'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalTopic(null)}
                aria-label="Close modal"
                className="p-2 text-[#737A73] hover:text-[#252A26] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="mt-5 text-[14.5px] leading-[1.65] text-[#252A26]/85 space-y-4">
              {modalTopic === 'contact' && (
                <>
                  <p>
                    For residential discovery questions, architectural schedule assistance, or platform feedback, please submit a brief through the Project Enquiry section above.
                  </p>
                  <p className="text-[13px] text-[#737A73]">
                    Studio desk hours: Monday – Friday, 09:30 – 18:00. Social channels are curated architectural journals (@openhaus.arch).
                  </p>
                </>
              )}

              {modalTopic === 'privacy' && (
                <>
                  <p>
                    Openhaus collects only the contact details, project notes, and architectural documents voluntarily submitted through the Project Enquiry form.
                  </p>
                  <p>
                    Submitted briefs and attached architectural documents are used solely to review your window specification needs and, with your explicit consent, are forwarded directly to selected fenestration suppliers as a sales lead.
                  </p>
                </>
              )}

              {modalTopic === 'terms' && (
                <>
                  <p>
                    All window typology diagrams, RAL colour previews, and glazing performance figures (U-value, SHGC, VLT, Rw) presented on Openhaus are educational reference guides.
                  </p>
                  <p>
                    They do not replace project-specific structural engineering, wind-load analysis, physical powder-coating sample inspection, or certified shop drawings.
                  </p>
                </>
              )}
            </div>

            <div className="mt-7 pt-4 border-t border-[#E3E5E1] flex justify-end">
              <button
                type="button"
                onClick={() => setModalTopic(null)}
                className="px-5 py-2 text-[13px] font-medium text-white bg-[#252A26] hover:bg-[#3A403B] rounded-[2px] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
