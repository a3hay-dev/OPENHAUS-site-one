import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Play, RotateCcw, ArrowLeftRight } from 'lucide-react';
import { WINDOW_TYPOLOGIES, WindowTypology } from '../data/openhausData';

interface DiagramProps {
  typologyId: string;
  isOpen: boolean;
  handing: 'left' | 'right';
  variantIndex: number;
}

const ArchitecturalElevationSvg: React.FC<DiagramProps> = ({
  typologyId,
  isOpen,
  handing,
  variantIndex,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const transition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.75, ease: [0.16, 1, 0.3, 1] as const };

  const frameStroke = '#252A26';
  const frameFill = '#D7D9D4';
  const glassFill = '#DCE3DB';
  const glassHighlight = '#EDF2ED';
  const dashedStroke = '#4B524C';
  const accentRed = '#9B2028';

  const renderDiagramContent = () => {
    switch (typologyId) {
      case 'sliding': {
        // 0: 2-Track, 1: 3-Track, 2: Sliding + Fixed
        if (variantIndex === 1) {
          // 3-Track: 3 sashes
          const shift = isOpen ? (handing === 'left' ? -78 : 78) : 0;
          const shift2 = isOpen ? (handing === 'left' ? -156 : 156) : 0;
          return (
            <g>
              {/* Fixed/base sash */}
              <g transform={handing === 'left' ? 'translate(36, 36)' : 'translate(204, 36)'}>
                <rect width="84" height="168" fill={glassFill} stroke={frameStroke} strokeWidth="2.5" />
                <line x1="42" y1="74" x2="42" y2="94" stroke={frameStroke} strokeWidth="1.5" />
                <line x1="32" y1="84" x2="52" y2="84" stroke={frameStroke} strokeWidth="1.5" />
              </g>
              {/* Mid gliding sash */}
              <motion.g
                initial={false}
                animate={{ x: handing === 'left' ? 120 + shift : 120 + shift }}
                transition={transition}
              >
                <rect y="36" width="84" height="168" fill={glassHighlight} fillOpacity="0.88" stroke={frameStroke} strokeWidth="2.5" />
                <path
                  d={handing === 'left' ? 'M 54 120 L 28 120 M 35 113 L 28 120 L 35 127' : 'M 30 120 L 56 120 M 49 113 L 56 120 L 49 127'}
                  fill="none"
                  stroke={accentRed}
                  strokeWidth="2"
                />
              </motion.g>
              {/* Outer gliding sash */}
              <motion.g
                initial={false}
                animate={{ x: handing === 'left' ? 204 + shift2 : 36 + shift2 }}
                transition={transition}
              >
                <rect y="36" width="84" height="168" fill={glassFill} fillOpacity="0.85" stroke={frameStroke} strokeWidth="2.5" />
                <path
                  d={handing === 'left' ? 'M 54 120 L 28 120 M 35 113 L 28 120 L 35 127' : 'M 30 120 L 56 120 M 49 113 L 56 120 L 49 127'}
                  fill="none"
                  stroke={accentRed}
                  strokeWidth="2"
                />
              </motion.g>
            </g>
          );
        }

        if (variantIndex === 2) {
          // Sliding + Fixed (3 bays: Fixed - Sliding - Fixed or Fixed + Active Slider)
          const activeShift = isOpen ? (handing === 'left' ? -110 : 110) : 0;
          return (
            <g>
              {/* Left Fixed */}
              <rect x="36" y="36" width="124" height="168" fill={glassFill} stroke={frameStroke} strokeWidth="2.5" />
              <line x1="98" y1="108" x2="98" y2="132" stroke={frameStroke} strokeWidth="1.5" />
              <line x1="86" y1="120" x2="110" y2="120" stroke={frameStroke} strokeWidth="1.5" />
              {/* Sliding Sash */}
              <motion.g
                initial={false}
                animate={{ x: (handing === 'left' ? 160 : 48) + activeShift }}
                transition={transition}
              >
                <rect y="36" width="124" height="168" fill={glassHighlight} fillOpacity="0.9" stroke={frameStroke} strokeWidth="2.5" />
                <path
                  d={handing === 'left' ? 'M 80 120 L 44 120 M 52 113 L 44 120 L 52 127' : 'M 44 120 L 80 120 M 72 113 L 80 120 L 72 127'}
                  fill="none"
                  stroke={accentRed}
                  strokeWidth="2"
                />
                <rect x={handing === 'left' ? 10 : 108} y="106" width="5" height="28" fill={frameStroke} />
              </motion.g>
            </g>
          );
        }

        // Default 2-Track Sliding
        const slideOffset = isOpen ? (handing === 'left' ? 112 : -112) : 0;
        return (
          <g>
            {/* Track 1 Sash (Stationary / Background) */}
            <rect
              x={handing === 'left' ? 162 : 36}
              y="36"
              width="126"
              height="168"
              fill={glassFill}
              stroke={frameStroke}
              strokeWidth="2.5"
            />
            <line
              x1={handing === 'left' ? 225 : 99}
              y1="108"
              x2={handing === 'left' ? 225 : 99}
              y2="132"
              stroke={frameStroke}
              strokeWidth="1.4"
            />
            <line
              x1={handing === 'left' ? 213 : 87}
              y1="120"
              x2={handing === 'left' ? 237 : 111}
              y2="120"
              stroke={frameStroke}
              strokeWidth="1.4"
            />

            {/* Track 2 Sash (Active Sliding) */}
            <motion.g
              initial={false}
              animate={{ x: (handing === 'left' ? 36 : 162) + slideOffset }}
              transition={transition}
            >
              <rect y="36" width="126" height="168" fill={glassHighlight} fillOpacity="0.88" stroke={frameStroke} strokeWidth="2.5" />
              <line x1="16" y1="54" x2="48" y2="36" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.7" />
              <path
                d={handing === 'left' ? 'M 42 120 L 84 120 M 76 113 L 84 120 L 76 127' : 'M 84 120 L 42 120 M 50 113 L 42 120 L 50 127'}
                fill="none"
                stroke={accentRed}
                strokeWidth="2"
              />
              <rect x={handing === 'left' ? 10 : 110} y="106" width="5" height="28" fill={frameStroke} />
            </motion.g>
          </g>
        );
      }

      case 'casement': {
        // Side-hung sash with DIN dashed triangle lines
        const isLeftHinge = handing === 'left';
        const originX = isLeftHinge ? 84 : 236;
        return (
          <g>
            {/* Opening interior cavity */}
            <rect x="84" y="36" width="152" height="168" fill="#F5F5F2" stroke={frameStroke} strokeWidth="1.5" />
            {/* Animated Sash pivoting on hinge */}
            <motion.g
              style={{ transformOrigin: `${originX}px 120px` }}
              initial={false}
              animate={{
                scaleX: isOpen ? 0.62 : 1,
                skewY: isOpen ? (isLeftHinge ? -7 : 7) : 0,
              }}
              transition={transition}
            >
              <rect x="84" y="36" width="152" height="168" fill={glassFill} stroke={frameStroke} strokeWidth="3" />
              <rect x="92" y="44" width="136" height="152" fill={glassHighlight} stroke={frameStroke} strokeWidth="1" />
              {/* DIN Hinge Triangle Dashed Lines */}
              {isLeftHinge ? (
                <path
                  d="M 84 36 L 236 120 L 84 204"
                  fill="none"
                  stroke={dashedStroke}
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
              ) : (
                <path
                  d="M 236 36 L 84 120 L 236 204"
                  fill="none"
                  stroke={dashedStroke}
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
              )}
              {/* Handle */}
              <rect
                x={isLeftHinge ? 226 : 89}
                y="108"
                width="5"
                height="24"
                fill={accentRed}
              />
            </motion.g>
            {/* Hinge markers */}
            <rect x={originX - 3} y="54" width="6" height="12" fill={frameStroke} />
            <rect x={originX - 3} y="174" width="6" height="12" fill={frameStroke} />
          </g>
        );
      }

      case 'french': {
        // Twin shutters opening in opposite directions
        return (
          <g>
            <rect x="44" y="36" width="232" height="168" fill="#F5F5F2" stroke={frameStroke} strokeWidth="1.5" />
            {/* Left Shutter */}
            <motion.g
              style={{ transformOrigin: '44px 120px' }}
              initial={false}
              animate={{
                scaleX: isOpen ? 0.56 : 1,
                skewY: isOpen ? -8 : 0,
              }}
              transition={transition}
            >
              <rect x="44" y="36" width="116" height="168" fill={glassFill} stroke={frameStroke} strokeWidth="2.5" />
              <path d="M 44 36 L 160 120 L 44 204" fill="none" stroke={dashedStroke} strokeWidth="1.5" strokeDasharray="5 4" />
              <rect x="150" y="108" width="4" height="24" fill={handing === 'left' ? accentRed : frameStroke} />
            </motion.g>
            {/* Right Shutter */}
            <motion.g
              style={{ transformOrigin: '276px 120px' }}
              initial={false}
              animate={{
                scaleX: isOpen ? 0.56 : 1,
                skewY: isOpen ? 8 : 0,
              }}
              transition={transition}
            >
              <rect x="160" y="36" width="116" height="168" fill={glassFill} stroke={frameStroke} strokeWidth="2.5" />
              <path d="M 276 36 L 160 120 L 276 204" fill="none" stroke={dashedStroke} strokeWidth="1.5" strokeDasharray="5 4" />
              <rect x="166" y="108" width="4" height="24" fill={handing === 'right' ? accentRed : frameStroke} />
            </motion.g>
          </g>
        );
      }

      case 'fixed': {
        return (
          <g>
            <rect x="44" y="36" width="232" height="168" fill={glassFill} stroke={frameStroke} strokeWidth="3" />
            <rect x="52" y="44" width="216" height="152" fill={glassHighlight} stroke={frameStroke} strokeWidth="1" />
            {/* Fixed Glazing Crosshair from Image 4 */}
            <line x1="160" y1="96" x2="160" y2="144" stroke={frameStroke} strokeWidth="2" />
            <line x1="136" y1="120" x2="184" y2="120" stroke={frameStroke} strokeWidth="2" />
            {/* Diagonal glass reflection */}
            <motion.line
              initial={false}
              animate={{ opacity: isOpen ? 0.95 : 0.45, x1: isOpen ? 76 : 64 }}
              transition={transition}
              x1="64"
              y1="90"
              x2="124"
              y2="54"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
          </g>
        );
      }

      case 'top-hung': {
        // Awning pivoting from top rail outward
        return (
          <g>
            <rect x="74" y="42" width="172" height="156" fill="#F5F5F2" stroke={frameStroke} strokeWidth="1.5" />
            <motion.g
              style={{ transformOrigin: '160px 42px' }}
              initial={false}
              animate={{
                scaleY: isOpen ? 0.82 : 1,
                y: isOpen ? -2 : 0,
              }}
              transition={transition}
            >
              <rect x="74" y="42" width="172" height="156" fill={glassFill} stroke={frameStroke} strokeWidth="3" />
              {/* Awning triangle apex at top */}
              <path d="M 74 198 L 160 42 L 246 198" fill="none" stroke={frameStroke} strokeWidth="1.5" />
              <rect x="148" y="188" width="24" height="5" fill={accentRed} />
            </motion.g>
            {isOpen && (
              <motion.path
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                d="M 160 198 L 160 218 M 153 211 L 160 218 L 167 211"
                fill="none"
                stroke={accentRed}
                strokeWidth="2"
              />
            )}
          </g>
        );
      }

      case 'bottom-hung': {
        // Hopper pivoting inward at top from sill hinges
        return (
          <g>
            <rect x="74" y="42" width="172" height="156" fill="#F5F5F2" stroke={frameStroke} strokeWidth="1.5" />
            <motion.g
              style={{ transformOrigin: '160px 198px' }}
              initial={false}
              animate={{
                scaleY: isOpen ? 0.84 : 1,
              }}
              transition={transition}
            >
              <rect x="74" y="42" width="172" height="156" fill={glassFill} stroke={frameStroke} strokeWidth="3" />
              {/* Hopper dashed V pointing to bottom sill */}
              <path d="M 74 42 L 160 198 L 246 42" fill="none" stroke={dashedStroke} strokeWidth="1.5" strokeDasharray="5 4" />
              <rect x="148" y="47" width="24" height="5" fill={accentRed} />
            </motion.g>
          </g>
        );
      }

      case 'tilt-and-turn': {
        const isTiltMode = variantIndex === 0;
        const isLeftHinge = handing === 'left';
        const originX = isLeftHinge ? 84 : 236;
        return (
          <g>
            <rect x="84" y="36" width="152" height="168" fill="#F5F5F2" stroke={frameStroke} strokeWidth="1.5" />
            <motion.g
              style={{ transformOrigin: isTiltMode ? '160px 204px' : `${originX}px 120px` }}
              initial={false}
              animate={
                isOpen
                  ? isTiltMode
                    ? { scaleY: 0.85, scaleX: 1, skewY: 0 }
                    : { scaleX: 0.62, scaleY: 1, skewY: isLeftHinge ? -7 : 7 }
                  : { scaleX: 1, scaleY: 1, skewY: 0 }
              }
              transition={transition}
            >
              <rect x="84" y="36" width="152" height="168" fill={glassFill} stroke={frameStroke} strokeWidth="3" />
              {/* Combined Tilt + Turn architectural dashed lines (TBT style from Image 4) */}
              <path d="M 84 36 L 160 204 L 236 36" fill="none" stroke={dashedStroke} strokeWidth="1.3" strokeDasharray="5 4" />
              {isLeftHinge ? (
                <path d="M 84 36 L 236 120 L 84 204" fill="none" stroke={accentRed} strokeWidth="1.5" strokeDasharray="5 4" />
              ) : (
                <path d="M 236 36 L 84 120 L 236 204" fill="none" stroke={accentRed} strokeWidth="1.5" strokeDasharray="5 4" />
              )}
              <rect x={isLeftHinge ? 226 : 89} y="108" width="5" height="24" fill={accentRed} />
            </motion.g>
          </g>
        );
      }

      case 'slide-and-fold': {
        // 4-panel bi-fold concertina stacking left or right
        const stackLeft = handing === 'left';
        return (
          <g>
            <rect x="30" y="36" width="260" height="168" fill="#F5F5F2" stroke={frameStroke} strokeWidth="1.5" />
            {[0, 1, 2, 3].map((idx) => {
              const baseW = 65;
              const baseX = 30 + idx * baseW;
              const foldedX = stackLeft ? 30 + idx * 14 : 234 + idx * 14;
              return (
                <motion.g
                  key={idx}
                  initial={false}
                  animate={{
                    x: isOpen ? foldedX - baseX : 0,
                    scaleX: isOpen ? 0.28 : 1,
                    skewY: isOpen ? (idx % 2 === 0 ? -6 : 6) : 0,
                  }}
                  style={{ transformOrigin: `${baseX}px 120px` }}
                  transition={transition}
                >
                  <rect
                    x={baseX}
                    y="36"
                    width={baseW}
                    height="168"
                    fill={idx % 2 === 0 ? glassFill : glassHighlight}
                    stroke={frameStroke}
                    strokeWidth="2.2"
                  />
                  <path
                    d={`M ${baseX} 36 L ${baseX + baseW / 2} 120 L ${baseX} 204`}
                    fill="none"
                    stroke={dashedStroke}
                    strokeWidth="1.1"
                    strokeDasharray="4 4"
                  />
                </motion.g>
              );
            })}
            <path
              d={stackLeft ? 'M 250 120 L 140 120 M 148 113 L 140 120 L 148 127' : 'M 70 120 L 180 120 M 172 113 L 180 120 L 172 127'}
              fill="none"
              stroke={accentRed}
              strokeWidth="2"
            />
          </g>
        );
      }

      case 'lift-and-slide': {
        // Heavy panoramic 2-panel lift & slide
        const isLeftActive = handing === 'left';
        const slideDist = isOpen ? (isLeftActive ? 116 : -116) : 0;
        return (
          <g>
            {/* Fixed Heavy Panel */}
            <rect
              x={isLeftActive ? 162 : 34}
              y="32"
              width="126"
              height="174"
              fill={glassFill}
              stroke={frameStroke}
              strokeWidth="3"
            />
            <line
              x1={isLeftActive ? 225 : 97}
              y1="106"
              x2={isLeftActive ? 225 : 97}
              y2="132"
              stroke={frameStroke}
              strokeWidth="1.6"
            />
            <line
              x1={isLeftActive ? 212 : 84}
              y1="119"
              x2={isLeftActive ? 238 : 110}
              y2="119"
              stroke={frameStroke}
              strokeWidth="1.6"
            />

            {/* Lift-and-Slide Active Panel */}
            <motion.g
              initial={false}
              animate={{
                x: (isLeftActive ? 34 : 162) + slideDist,
                y: isOpen ? -4 : 0,
              }}
              transition={transition}
            >
              <rect y="32" width="126" height="174" fill={glassHighlight} fillOpacity="0.92" stroke={frameStroke} strokeWidth="3.2" />
              <path
                d={isLeftActive ? 'M 38 119 L 88 119 M 80 112 L 88 119 L 80 126' : 'M 88 119 L 38 119 M 46 112 L 38 119 L 46 126'}
                fill="none"
                stroke={accentRed}
                strokeWidth="2.2"
              />
              {/* Lever Handle */}
              <rect x={isLeftActive ? 12 : 108} y="96" width="6" height="36" fill={accentRed} />
            </motion.g>
          </g>
        );
      }

      case 'combination':
      default: {
        // Fixed central or side panoramic bay + operable casement or top-hung module
        const isCasementComb = variantIndex === 0;
        const operableOnRight = handing === 'right';
        return (
          <g>
            {/* Fixed Section */}
            <rect
              x={operableOnRight ? 36 : 124}
              y="36"
              width="160"
              height="168"
              fill={glassFill}
              stroke={frameStroke}
              strokeWidth="2.5"
            />
            <line
              x1={operableOnRight ? 116 : 204}
              y1="108"
              x2={operableOnRight ? 116 : 204}
              y2="132"
              stroke={frameStroke}
              strokeWidth="1.5"
            />
            <line
              x1={operableOnRight ? 104 : 192}
              y1="120"
              x2={operableOnRight ? 128 : 216}
              y2="120"
              stroke={frameStroke}
              strokeWidth="1.5"
            />

            {/* Operable Section */}
            <g transform={operableOnRight ? 'translate(196, 36)' : 'translate(36, 36)'}>
              <rect width="88" height="168" fill="#F5F5F2" stroke={frameStroke} strokeWidth="2.5" />
              <motion.g
                style={{
                  transformOrigin: isCasementComb
                    ? operableOnRight
                      ? '88px 84px'
                      : '0px 84px'
                    : '44px 0px',
                }}
                initial={false}
                animate={
                  isOpen
                    ? isCasementComb
                      ? { scaleX: 0.6, skewY: operableOnRight ? 7 : -7 }
                      : { scaleY: 0.82 }
                    : { scaleX: 1, scaleY: 1, skewY: 0 }
                }
                transition={transition}
              >
                <rect width="88" height="168" fill={glassHighlight} stroke={frameStroke} strokeWidth="2.5" />
                {isCasementComb ? (
                  <path
                    d={operableOnRight ? 'M 88 0 L 0 84 L 88 168' : 'M 0 0 L 88 84 L 0 168'}
                    fill="none"
                    stroke={dashedStroke}
                    strokeWidth="1.4"
                    strokeDasharray="5 4"
                  />
                ) : (
                  <path d="M 0 168 L 44 0 L 88 168" fill="none" stroke={frameStroke} strokeWidth="1.4" />
                )}
                <rect
                  x={isCasementComb ? (operableOnRight ? 6 : 77) : 34}
                  y={isCasementComb ? 72 : 158}
                  width={isCasementComb ? 5 : 20}
                  height={isCasementComb ? 24 : 5}
                  fill={accentRed}
                />
              </motion.g>
            </g>
          </g>
        );
      }
    }
  };

  return (
    <svg
      viewBox="0 0 320 240"
      className="w-full h-auto max-w-[440px] mx-auto select-none"
      role="img"
      aria-label={`${typologyId} architectural elevation diagram`}
    >
      {/* Subtle Architectural CAD Grid Backdrop */}
      <defs>
        <pattern id="cad-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E3E5E1" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="320" height="240" fill="#FFFFFF" />
      <rect width="320" height="240" fill="url(#cad-grid)" opacity="0.6" />

      {/* Outer Masonry / Structural Sill Line */}
      <rect x="24" y="24" width="272" height="192" fill={frameFill} fillOpacity="0.28" stroke="#737A73" strokeWidth="1" />

      {renderDiagramContent()}

      {/* Architectural Dimension Callouts */}
      <g className="text-[9px] font-mono fill-[#737A73]">
        <line x1="34" y1="224" x2="286" y2="224" stroke="#737A73" strokeWidth="0.75" />
        <line x1="34" y1="220" x2="34" y2="228" stroke="#737A73" strokeWidth="0.75" />
        <line x1="286" y1="220" x2="286" y2="228" stroke="#737A73" strokeWidth="0.75" />
        <text x="160" y="235" textAnchor="middle">
          ELEVATION · OUTSIDE VIEW
        </text>
      </g>
    </svg>
  );
};

export const WindowTypologyLibrary: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(WINDOW_TYPOLOGIES[0].id);
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [handing, setHanding] = useState<'left' | 'right'>('left');
  const [variantIndex, setVariantIndex] = useState<number>(0);

  const selectedTypology: WindowTypology =
    WINDOW_TYPOLOGIES.find((t) => t.id === selectedId) || WINDOW_TYPOLOGIES[0];

  const handleSelectTypology = (id: string) => {
    setSelectedId(id);
    setVariantIndex(0);
    setIsOpen(true);
  };

  return (
    <section
      id="window-types"
      className="bg-[#F5F5F2] py-24 md:py-32 border-b border-[#E3E5E1]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="micro-label text-[#737A73] mb-3">
              INTERACTIVE TYPOLOGY LIBRARY · 10 CONFIGURATIONS
            </p>
            <h2 className="font-serif font-normal text-[#252A26] text-[clamp(2.1rem,3.8vw,3.25rem)] leading-[1.12] tracking-[-0.02em]">
              Explore the possibilities.
            </h2>
          </div>
          <p className="text-[15px] text-[#737A73] max-w-[44ch]">
            Select any architectural opening mechanism below to inspect dashed hinge conventions, handing direction, and animated sash movement.
          </p>
        </div>

        {/* 10 Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Window typology categories"
          className="flex flex-wrap gap-2 mb-10 pb-6 border-b border-[#E3E5E1]"
        >
          {WINDOW_TYPOLOGIES.map((item, idx) => {
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleSelectTypology(item.id)}
                className={`px-4 py-2.5 text-[13px] font-medium rounded-[2px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B2028] ${
                  active
                    ? 'bg-[#252A26] text-white border-[#252A26]'
                    : 'bg-white text-[#252A26] border-[#E3E5E1] hover:border-[#737A73]'
                }`}
              >
                <span className="font-mono text-[11px] opacity-65 mr-1.5 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Expanded Interactive Elevation & Technical Detail Panel */}
        <div className="bg-white border border-[#E3E5E1] rounded-[3px] grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Interactive SVG Architectural Elevation */}
          <div className="lg:col-span-7 p-6 sm:p-10 border-b lg:border-b-0 lg:border-r border-[#E3E5E1] flex flex-col justify-between bg-[#FFFFFF]">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <p className="micro-label text-[#737A73]">ARCHITECTURAL ELEVATION</p>
                <p className="text-[14px] font-medium text-[#252A26]">
                  {selectedTypology.name}
                  {selectedTypology.variants && selectedTypology.variants[variantIndex]
                    ? ` · ${selectedTypology.variants[variantIndex]}`
                    : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-[12.5px] font-medium text-white bg-[#9B2028] hover:bg-[#821920] rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isOpen ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.6} />
                      <span>Close Sash</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" strokeWidth={1.6} />
                      <span>Animate Opening</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="py-4 flex items-center justify-center">
              <ArchitecturalElevationSvg
                typologyId={selectedTypology.id}
                isOpen={isOpen}
                handing={handing}
                variantIndex={variantIndex}
              />
            </div>

            {/* Interactive Controls Row: Handing + Variants */}
            <div className="mt-6 pt-5 border-t border-[#E3E5E1] flex flex-wrap items-center justify-between gap-4">
              {selectedTypology.supportsHanding ? (
                <div className="flex items-center gap-2">
                  <span className="micro-label text-[#737A73] mr-1">HANDING</span>
                  <button
                    type="button"
                    onClick={() => setHanding('left')}
                    className={`px-3 py-1.5 text-[12px] font-medium rounded-[2px] border transition-colors whitespace-nowrap cursor-pointer ${
                      handing === 'left'
                        ? 'bg-[#DCE3DB] text-[#252A26] border-[#252A26]/30'
                        : 'bg-white text-[#737A73] border-[#E3E5E1] hover:text-[#252A26]'
                    }`}
                  >
                    Left-Hand
                  </button>
                  <button
                    type="button"
                    onClick={() => setHanding('right')}
                    className={`px-3 py-1.5 text-[12px] font-medium rounded-[2px] border transition-colors whitespace-nowrap cursor-pointer ${
                      handing === 'right'
                        ? 'bg-[#DCE3DB] text-[#252A26] border-[#252A26]/30'
                        : 'bg-white text-[#737A73] border-[#E3E5E1] hover:text-[#252A26]'
                    }`}
                  >
                    Right-Hand
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[12px] text-[#737A73]">
                  <ArrowLeftRight className="w-3.5 h-3.5 opacity-60" strokeWidth={1.5} />
                  <span>Symmetrical non-handed geometry</span>
                </div>
              )}

              {selectedTypology.variants && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="micro-label text-[#737A73] mr-1">CONFIGURATION</span>
                  {selectedTypology.variants.map((variant, vIdx) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setVariantIndex(vIdx)}
                      className={`px-3 py-1.5 text-[12px] font-medium rounded-[2px] border transition-colors whitespace-nowrap cursor-pointer ${
                        variantIndex === vIdx
                          ? 'bg-[#252A26] text-white border-[#252A26]'
                          : 'bg-white text-[#737A73] border-[#E3E5E1] hover:text-[#252A26]'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Editorial Specification Readout */}
          <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between bg-[#FFFFFF]">
            <div>
              <p className="micro-label text-[#9B2028] mb-2">TYPOLOGY SPECIFICATION</p>
              <h3 className="font-serif font-normal text-[#252A26] text-[clamp(1.6rem,2.4vw,2.15rem)] leading-[1.2] mb-4">
                {selectedTypology.name}
              </h3>
              <p className="text-[15.5px] leading-[1.65] text-[#252A26]/85 mb-8">
                {selectedTypology.categorySummary}
              </p>

              <div className="space-y-6 border-t border-[#E3E5E1] pt-6">
                <div>
                  <p className="micro-label text-[#737A73] mb-1.5">OPENING MECHANISM</p>
                  <p className="text-[14.5px] leading-[1.6] text-[#252A26]">
                    {selectedTypology.openingMechanism}
                  </p>
                </div>

                <div className="border-t border-[#E3E5E1] pt-5">
                  <p className="micro-label text-[#737A73] mb-1.5">TYPICAL APPLICATION</p>
                  <p className="text-[14.5px] leading-[1.6] text-[#252A26]">
                    {selectedTypology.typicalApplication}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#E3E5E1] pt-5">
                  <div>
                    <p className="micro-label text-[#737A73] mb-1">TYPICAL SIGHTLINE</p>
                    <p className="text-[14px] font-medium text-[#252A26] tabular-nums">
                      {selectedTypology.sightlineRange}
                    </p>
                  </div>
                  <div>
                    <p className="micro-label text-[#737A73] mb-1">SEALING &amp; DRAINAGE</p>
                    <p className="text-[13.5px] text-[#252A26]/90">
                      {selectedTypology.airWaterNote}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E3E5E1] flex items-center justify-between text-[12px] text-[#737A73]">
              <span>Dashed lines denote hinge side</span>
              <span>Solid arrows show sash glide</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
