import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  const scrollToSection = (id: string) => {
    const el = document.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#FFFFFF] to-[#F5F5F2] pt-28 pb-20 md:pt-36 md:pb-28 lg:pt-40 lg:pb-32 border-b border-[#E3E5E1]"
    >
      <div className="relative max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Editorial Column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 xl:col-span-5 z-10"
          >
            <p className="micro-label text-[#737A73] mb-5">
              ARCHITECTURAL FENESTRATION PLATFORM
            </p>

            <h1 className="font-serif font-normal text-[#252A26] text-[clamp(3rem,6vw,5.5rem)] leading-[1.05] tracking-[-0.02em] mb-6">
              DESIGN YOUR VIEW.
            </h1>

            <p className="font-serif italic text-[#252A26]/90 text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.25] mb-6">
              Better windows. Better spaces. Better living.
            </p>

            <p className="text-[17px] md:text-[18px] leading-[1.65] text-[#737A73] max-w-[48ch] mb-10">
              Discover window styles, explore glazing solutions, and find the right
              fit for your space. A smarter way to understand and choose windows.
            </p>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => scrollToSection('#window-types')}
                className="inline-flex items-center justify-center px-7 py-3.5 text-[14px] font-medium text-white bg-[#9B2028] hover:bg-[#821920] transition-colors rounded-[2px] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B2028]"
              >
                Explore Window Solutions
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('#window-finder')}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#252A26] hover:text-[#9B2028] transition-colors py-2 border-b border-[#252A26]/30 hover:border-[#9B2028] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Find Your Window</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </motion.div>

          {/* Right Architectural Reveal Frame (Image 3 unobstructed, spec strip placed cleanly below) */}
          <div className="lg:col-span-7 xl:col-span-7">
            <motion.div
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, clipPath: 'inset(6% 0% 6% 0%)' }
              }
              animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
              className="bg-[#EEECE5] border border-[#E3E5E1] rounded-[3px] overflow-hidden aspect-[4/3] lg:aspect-[16/11]"
            >
              <img
                src="/assets/aistudio/3_a040b40d.png"
                alt="Floor-to-ceiling minimalist triple-panel aluminium glazing overlooking mountain horizon"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </motion.div>

            {/* Architectural Spec Metadata Row Below Image */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
              className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <div className="bg-white border border-[#E3E5E1] rounded-[3px] px-4 py-3">
                <p className="micro-label text-[#737A73] mb-0.5">PROFILE GEOMETRY</p>
                <p className="text-[13.5px] font-medium text-[#252A26] tabular-nums">
                  Sightline 21 mm · Thermal Break
                </p>
              </div>

              <div className="bg-white border border-[#E3E5E1] rounded-[3px] px-4 py-3">
                <p className="micro-label text-[#9B2028] mb-0.5">ACOUSTIC &amp; THERMAL</p>
                <p className="text-[13.5px] font-medium text-[#252A26] tabular-nums">
                  Triple Low-E Glazing · U-Value 0.8 W/m²K
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
