import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

export const ShowcaseSection: React.FC = () => {
  const containerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const mainScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.04, 1.0, 1.03]);
  const cardLeftY = useTransform(scrollYProgress, [0, 1], [12, -6]);
  const cardRightTopY = useTransform(scrollYProgress, [0, 1], [0, 14]);
  const cardRightBottomY = useTransform(scrollYProgress, [0, 1], [16, -4]);

  return (
    <section
      id="discover"
      ref={containerRef}
      className="relative bg-white py-24 md:py-32 lg:py-36 overflow-hidden border-b border-[#E3E5E1]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14">
        {/* Section Editorial Heading */}
        <div className="max-w-3xl mb-16 md:mb-24">
          <p className="micro-label text-[#737A73] mb-4">SPATIAL DAYLIGHT &amp; ARCHITECTURE</p>
          <h2 className="font-serif font-normal text-[#252A26] text-[clamp(2.1rem,3.8vw,3.25rem)] leading-[1.12] tracking-[-0.02em]">
            Windows are more than openings. They define how we experience a space.
          </h2>
          <p className="mt-5 text-[16px] leading-[1.65] text-[#737A73] max-w-[58ch]">
            Every aperture mediates daylight, thermal equilibrium, acoustic quiet, and the choreography between interior sanctuary and the landscape beyond.
          </p>
        </div>

        {/* Architectural Showcase Composition (Zero overlay on images) */}
        <div className="space-y-8">
          {/* Centerpiece: Image 5 (Modern Luxury Villa Exterior) */}
          <figure className="bg-white border border-[#E3E5E1] rounded-[3px] p-3">
            <div className="bg-[#EEECE5] rounded-[2px] overflow-hidden aspect-[16/9]">
              <motion.img
                style={prefersReducedMotion ? undefined : { scale: mainScale }}
                src="/assets/aistudio/5_3de315a3.webp"
                alt="Modern luxury residence featuring double-height corner glazing and dark architectural aluminium mullions"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center will-change-transform"
              />
            </div>
            <figcaption className="pt-4 pb-1 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="micro-label text-[#737A73] mb-0.5">
                  CORNER CURTAIN &amp; STRUCTURAL GLAZING
                </p>
                <p className="text-[14.5px] font-medium text-[#252A26]">
                  Double-height corner aperture with concealed structural silicone joint
                </p>
              </div>
              <span className="self-start sm:self-auto bg-[#F5F5F2] text-[#252A26] border border-[#E3E5E1] rounded-[2px] px-3 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase tabular-nums shrink-0">
                RAL 9005 · Matt
              </span>
            </figcaption>
          </figure>

          {/* Staggered Detail Frames Cleanly Below Centerpiece */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {/* Detail 1 */}
            <motion.figure
              style={prefersReducedMotion ? undefined : { y: cardLeftY }}
              className="bg-white border border-[#E3E5E1] rounded-[3px] p-3"
            >
              <div className="overflow-hidden rounded-[2px] aspect-[4/3] bg-[#F5F5F2]">
                <img
                  src="/assets/aistudio/images__2__cf7df060.jpeg"
                  alt="Floor-to-ceiling sliding glass track opening onto timber pool deck"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="pt-3.5 pb-1 px-1">
                <p className="micro-label text-[#737A73] mb-1">01 · FLUSH THRESHOLD</p>
                <p className="text-[13.5px] leading-[1.55] text-[#252A26]">
                  Minimalist sliding tracks connecting warm interior oak directly onto timber pool decking.
                </p>
              </figcaption>
            </motion.figure>

            {/* Detail 2 */}
            <motion.figure
              style={prefersReducedMotion ? undefined : { y: cardRightTopY }}
              className="bg-white border border-[#E3E5E1] rounded-[3px] p-3 md:mt-6"
            >
              <div className="overflow-hidden rounded-[2px] aspect-[4/3] bg-[#F5F5F2]">
                <img
                  src="/assets/aistudio/images__1__5f254e5c.jpeg"
                  alt="Panoramic multi-track coastal villa facade at twilight"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="pt-3.5 pb-1 px-1">
                <p className="micro-label text-[#9B2028] mb-1">02 · MULTI-PANEL SPAN</p>
                <p className="text-[13.5px] leading-[1.55] text-[#252A26]">
                  Slim aluminium interlocks frame horizon panoramas without visual interruption.
                </p>
              </figcaption>
            </motion.figure>

            {/* Detail 3 */}
            <motion.figure
              style={prefersReducedMotion ? undefined : { y: cardRightBottomY }}
              className="bg-white border border-[#E3E5E1] rounded-[3px] p-3"
            >
              <div className="overflow-hidden rounded-[2px] aspect-[4/3] bg-[#F5F5F2]">
                <img
                  src="/assets/aistudio/images_dac82295.jpeg"
                  alt="Open ocean terrace view framed through oversized acoustic sliding glazing"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="pt-3.5 pb-1 px-1">
                <p className="micro-label text-[#737A73] mb-1">03 · INDOOR-OUTDOOR FLOW</p>
                <p className="text-[13.5px] leading-[1.55] text-[#252A26]">
                  Solar-control Low-E glass preserves coastal daylight while filtering harsh midday glare.
                </p>
              </figcaption>
            </motion.figure>
          </div>
        </div>
      </div>
    </section>
  );
};
