import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';

interface NavbarProps {
  onSelectKnowledgePath: (path: 'homeowners' | 'architects') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onSelectKnowledgePath }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (href: string, knowledgePath?: 'homeowners' | 'architects') => {
    setMobileOpen(false);
    if (knowledgePath) {
      onSelectKnowledgePath(knowledgePath);
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
          scrolled
            ? 'bg-white/96 backdrop-blur-md border-b border-[#D5D8D2] py-3.5 shadow-[0_1px_12px_rgba(37,42,38,0.04)]'
            : 'bg-white/92 backdrop-blur-sm border-b border-[#E3E5E1] py-4'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14 flex items-center justify-between gap-8">
          {/* Zone 1: Crisp Architectural Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9B2028]"
          >
            {/* Crisp architectural aperture frame mark */}
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="2"
                y="2"
                width="20"
                height="20"
                stroke="#181C19"
                strokeWidth="2"
              />
              <line
                x1="12"
                y1="2"
                x2="12"
                y2="22"
                stroke="#181C19"
                strokeWidth="1.5"
              />
              <line
                x1="12"
                y1="12"
                x2="22"
                y2="12"
                stroke="#9B2028"
                strokeWidth="2"
              />
            </svg>
            <span className="text-[20px] font-semibold tracking-[0.22em] text-[#181C19] group-hover:text-[#9B2028] transition-colors">
              OPENHAUS
            </span>
          </a>

          {/* Zone 2: High-Contrast Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-[#252A26]"
          >
            <a
              href="#discover"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#discover');
              }}
              className="hover:text-[#9B2028] transition-colors relative py-1.5 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#9B2028] hover:after:w-full after:transition-all after:duration-200 whitespace-nowrap shrink-0"
            >
              Discover
            </a>
            <a
              href="#window-types"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#window-types');
              }}
              className="hover:text-[#9B2028] transition-colors relative py-1.5 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#9B2028] hover:after:w-full after:transition-all after:duration-200 whitespace-nowrap shrink-0"
            >
              Window Types
            </a>
            <a
              href="#finishes"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#finishes');
              }}
              className="hover:text-[#9B2028] transition-colors relative py-1.5 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#9B2028] hover:after:w-full after:transition-all after:duration-200 whitespace-nowrap shrink-0"
            >
              Finishes and Glass
            </a>
            <a
              href="#knowledge-hub"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#knowledge-hub', 'homeowners');
              }}
              className="hover:text-[#9B2028] transition-colors relative py-1.5 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#9B2028] hover:after:w-full after:transition-all after:duration-200 whitespace-nowrap shrink-0"
            >
              For Homeowners
            </a>
            <a
              href="#knowledge-hub"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#knowledge-hub', 'architects');
              }}
              className="hover:text-[#9B2028] transition-colors relative py-1.5 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#9B2028] hover:after:w-full after:transition-all after:duration-200 whitespace-nowrap shrink-0"
            >
              For Architects
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#about');
              }}
              className="hover:text-[#9B2028] transition-colors relative py-1.5 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#9B2028] hover:after:w-full after:transition-all after:duration-200 whitespace-nowrap shrink-0"
            >
              About
            </a>
          </nav>

          {/* Zone 3: Inviting Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#project-enquiry"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#project-enquiry');
              }}
              className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[13.5px] font-semibold text-white bg-[#9B2028] hover:bg-[#7D171E] transition-colors rounded-[2px] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B2028]"
            >
              <span>Share Your Project</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#181C19] border border-[#D5D8D2] bg-white rounded-[2px] hover:bg-[#F5F5F2] transition-colors"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Menu */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-[#252A26]/35 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="w-full max-w-sm bg-white h-full border-l border-[#E3E5E1] flex flex-col justify-between p-8">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-[#E3E5E1]">
                <span className="inline-flex items-center gap-2.5 text-[18px] font-semibold tracking-[0.22em] text-[#181C19]">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect x="2" y="2" width="20" height="20" stroke="#181C19" strokeWidth="2" />
                    <line x1="12" y1="2" x2="12" y2="22" stroke="#181C19" strokeWidth="1.5" />
                    <line x1="12" y1="12" x2="22" y2="12" stroke="#9B2028" strokeWidth="2" />
                  </svg>
                  OPENHAUS
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 inline-flex items-center justify-center text-[#252A26] hover:bg-[#F5F5F2] rounded-[2px]"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <nav className="mt-8 flex flex-col gap-5 text-[16px] font-medium text-[#252A26]">
                <a
                  href="#discover"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('#discover');
                  }}
                  className="py-1 border-b border-[#E3E5E1]/60 pb-3"
                >
                  Discover
                </a>
                <a
                  href="#window-types"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('#window-types');
                  }}
                  className="py-1 border-b border-[#E3E5E1]/60 pb-3"
                >
                  Window Types
                </a>
                <a
                  href="#finishes"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('#finishes');
                  }}
                  className="py-1 border-b border-[#E3E5E1]/60 pb-3"
                >
                  Finishes and Glass
                </a>
                <a
                  href="#knowledge-hub"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('#knowledge-hub', 'homeowners');
                  }}
                  className="py-1 border-b border-[#E3E5E1]/60 pb-3"
                >
                  For Homeowners
                </a>
                <a
                  href="#knowledge-hub"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('#knowledge-hub', 'architects');
                  }}
                  className="py-1 border-b border-[#E3E5E1]/60 pb-3"
                >
                  For Architects
                </a>
                <a
                  href="#about"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('#about');
                  }}
                  className="py-1 border-b border-[#E3E5E1]/60 pb-3"
                >
                  About
                </a>
              </nav>
            </div>

            <div className="pt-6 border-t border-[#E3E5E1]">
              <a
                href="#project-enquiry"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('#project-enquiry');
                }}
                className="w-full inline-flex items-center justify-center px-6 py-3.5 text-[14px] font-medium text-white bg-[#9B2028] hover:bg-[#821920] transition-colors rounded-[2px]"
              >
                Share Your Project
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
