import React, { useState, useMemo } from 'react';
import { Search, Info } from 'lucide-react';
import {
  RAL_CLASSIC_COLORS,
  SURFACE_FINISHES,
  RalColor,
  SurfaceFinish,
} from '../data/openhausData';

function getContrastText(rgb: [number, number, number]): string {
  const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  return luminance > 0.58 ? '#252A26' : '#FFFFFF';
}

function adjustShade(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r * factor)}, ${clamp(g * factor)}, ${clamp(b * factor)})`;
}

export const RalColourExplorer: React.FC = () => {
  const [selectedRal, setSelectedRal] = useState<RalColor>(RAL_CLASSIC_COLORS[1]); // RAL 7016 Anthracite Grey
  const [finish, setFinish] = useState<SurfaceFinish>('Matt');
  const [searchQuery, setSearchQuery] = useState('');
  const [familyFilter, setFamilyFilter] = useState<'All' | RalColor['family']>('All');

  const filteredColors = useMemo(() => {
    return RAL_CLASSIC_COLORS.filter((color) => {
      const matchesFamily = familyFilter === 'All' || color.family === familyFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        color.code.toLowerCase().includes(q) ||
        color.name.toLowerCase().includes(q);
      return matchesFamily && matchesQuery;
    });
  }, [searchQuery, familyFilter]);

  const activeFinishMeta =
    SURFACE_FINISHES.find((f) => f.id === finish) || SURFACE_FINISHES[0];

  const sheenOpacity =
    finish === 'Gloss' ? 0.42 : finish === 'Satin' ? 0.22 : finish === 'Matt' ? 0.08 : 0.05;

  return (
    <section
      id="finishes"
      className="bg-white py-24 md:py-32 border-b border-[#E3E5E1]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="micro-label text-[#737A73] mb-3">
              RAL CLASSIC POWDER-COATING PALETTE
            </p>
            <h2 className="font-serif font-normal text-[#252A26] text-[clamp(2.1rem,3.8vw,3.25rem)] leading-[1.12] tracking-[-0.02em]">
              A colour for every architectural expression.
            </h2>
          </div>
          <p className="text-[15px] text-[#737A73] max-w-[46ch]">
            Search verified RAL Classic profile colours and switch surface finishes to preview light reflection on an extruded aluminium corner section.
          </p>
        </div>

        {/* Explorer Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#E3E5E1] rounded-[3px] bg-[#FFFFFF]">
          {/* Left Panel: Searchable Swatch Selector (Inspired by Image 2) */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#E3E5E1] p-6 sm:p-8 flex flex-col">
            {/* Search & Family Filter */}
            <div className="space-y-4 mb-5">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#737A73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search RAL code or name (e.g. 7016, Black, Moss)"
                  aria-label="Search RAL Classic colours"
                  className="w-full pl-10 pr-4 py-2.5 text-[13.5px] text-[#252A26] placeholder:text-[#737A73]/80 bg-[#F5F5F2] border border-[#E3E5E1] rounded-[2px] focus:outline-none focus:border-[#252A26] transition-colors"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Greys & Charcoals', 'Neutrals & Whites', 'Earth & Botanical'] as const).map(
                  (fam) => (
                    <button
                      key={fam}
                      type="button"
                      onClick={() => setFamilyFilter(fam)}
                      className={`px-3 py-1.5 text-[11.5px] font-medium rounded-[2px] border transition-colors whitespace-nowrap cursor-pointer ${
                        familyFilter === fam
                          ? 'bg-[#252A26] text-white border-[#252A26]'
                          : 'bg-white text-[#737A73] border-[#E3E5E1] hover:text-[#252A26]'
                      }`}
                    >
                      {fam}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Swatch List */}
            <div
              role="listbox"
              aria-label="RAL Classic colour swatches"
              className="space-y-1.5 max-h-[410px] overflow-y-auto pr-1"
            >
              {filteredColors.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-[#E3E5E1] rounded-[2px]">
                  <p className="text-[14px] text-[#737A73]">
                    No matching RAL Classic shade found.
                  </p>
                </div>
              ) : (
                filteredColors.map((color) => {
                  const isSelected = color.code === selectedRal.code;
                  const textColor = getContrastText(color.rgb);
                  return (
                    <button
                      key={color.code}
                      role="option"
                      aria-selected={isSelected}
                      type="button"
                      onClick={() => setSelectedRal(color)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-[2px] border transition-all cursor-pointer text-left ${
                        isSelected
                          ? 'ring-2 ring-[#9B2028] ring-offset-1 border-transparent'
                          : 'border-[#E3E5E1] hover:opacity-95'
                      }`}
                      style={{
                        backgroundColor: color.hex,
                        color: textColor,
                      }}
                    >
                      <span className="font-mono text-[12.5px] font-medium tracking-wide tabular-nums">
                        {color.code}
                      </span>
                      <span className="text-[13.5px] font-medium">
                        {color.name}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* RGB & HEX Equivalent Technical Box */}
            <div className="mt-6 pt-5 border-t border-[#E3E5E1] grid grid-cols-2 gap-4">
              <div>
                <p className="micro-label text-[#737A73] mb-1">RGB EQUIVALENT</p>
                <p className="font-mono text-[13.5px] text-[#252A26] tabular-nums">
                  {selectedRal.rgb[0]}, {selectedRal.rgb[1]}, {selectedRal.rgb[2]}
                </p>
              </div>
              <div>
                <p className="micro-label text-[#737A73] mb-1">HEX REFERENCE</p>
                <p className="font-mono text-[13.5px] text-[#252A26] uppercase tabular-nums">
                  {selectedRal.hex}
                </p>
              </div>
            </div>
          </div>

          {/* Right Panel: Finish Toggles & Live Architectural Corner Profile Preview */}
          <div className="lg:col-span-7 p-6 sm:p-10 bg-[#F5F5F2]/55 flex flex-col justify-between">
            <div>
              {/* Header + Finish Selector */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E3E5E1]">
                <div>
                  <p className="micro-label text-[#9B2028] mb-1">LIVE PROFILE PREVIEW</p>
                  <h3 className="font-serif font-normal text-[#252A26] text-[clamp(1.5rem,2.2vw,2rem)] leading-[1.2]">
                    {selectedRal.code} — {selectedRal.name}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Surface finish">
                  {SURFACE_FINISHES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFinish(item.id)}
                      className={`px-3.5 py-2 text-[12.5px] font-medium rounded-[2px] border transition-colors whitespace-nowrap cursor-pointer ${
                        finish === item.id
                          ? 'bg-[#9B2028] text-white border-[#9B2028]'
                          : 'bg-white text-[#252A26] border-[#E3E5E1] hover:border-[#737A73]'
                      }`}
                    >
                      {item.id}
                    </button>
                  ))}
                </div>
              </div>

              {/* Large Architectural Corner Profile SVG Rendering */}
              <div className="my-8 bg-white border border-[#E3E5E1] rounded-[3px] p-6 sm:p-10 relative overflow-hidden">
                <div className="flex items-center justify-between mb-4 text-[11.5px] text-[#737A73]">
                  <span className="micro-label">MITRED ALUMINIUM CORNER SECTION</span>
                  <span className="font-mono tabular-nums">
                    {finish} · {activeFinishMeta.glossLevel}
                  </span>
                </div>

                <svg
                  viewBox="0 0 460 280"
                  className="w-full h-auto max-h-[290px] mx-auto select-none"
                  role="img"
                  aria-label={`Architectural corner profile finished in ${selectedRal.code} ${selectedRal.name} (${finish})`}
                >
                  <defs>
                    <linearGradient id="profile-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity={sheenOpacity} />
                      <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.02} />
                      <stop offset="100%" stopColor="#000000" stopOpacity={0.14} />
                    </linearGradient>
                    <filter id="fine-sand-grain" x="0%" y="0%" width="100%" height="100%">
                      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="noise" />
                      <feColorMatrix type="saturate" values="0" />
                      <feComponentTransfer>
                        <feFuncA type="linear" slope="0.09" />
                      </feComponentTransfer>
                      <feComposite in2="SourceGraphic" operator="in" />
                    </filter>
                    <linearGradient id="glass-tint" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#DCE3DB" stopOpacity="0.68" />
                      <stop offset="100%" stopColor="#BAC7B9" stopOpacity="0.48" />
                    </linearGradient>
                  </defs>

                  {/* Soft background architectural wall line */}
                  <rect x="20" y="20" width="420" height="240" fill="#F9F9F7" stroke="#E3E5E1" strokeWidth="1" />

                  {/* Glazing Unit (DGU) visible inside the corner frame */}
                  <polygon points="150,115 415,115 415,245 150,245" fill="url(#glass-tint)" stroke="#737A73" strokeWidth="1" />
                  {/* Diagonal daylight reflection across glass */}
                  <polygon points="185,115 245,115 170,245 150,245 150,180" fill="#FFFFFF" fillOpacity="0.35" />

                  {/* Outer Frame Corner Extrusion - Horizontal Top Bar */}
                  <polygon
                    points="60,40 415,40 415,82 102,82"
                    fill={selectedRal.hex}
                    stroke="#1D201E"
                    strokeWidth="0.9"
                  />
                  {/* Outer Frame Corner Extrusion - Vertical Left Bar */}
                  <polygon
                    points="60,40 102,82 102,245 60,245"
                    fill={adjustShade(selectedRal.hex, 0.88)}
                    stroke="#1D201E"
                    strokeWidth="0.9"
                  />

                  {/* Inner Sash Profile - Top Horizontal */}
                  <polygon
                    points="102,82 415,82 415,115 135,115"
                    fill={adjustShade(selectedRal.hex, 1.04)}
                    stroke="#1D201E"
                    strokeWidth="0.8"
                  />
                  {/* Inner Sash Profile - Left Vertical */}
                  <polygon
                    points="102,82 135,115 135,245 102,245"
                    fill={adjustShade(selectedRal.hex, 0.92)}
                    stroke="#1D201E"
                    strokeWidth="0.8"
                  />

                  {/* Black EPDM Gasket Shadow Line */}
                  <polyline
                    points="135,245 135,115 415,115"
                    fill="none"
                    stroke="#1C1E1D"
                    strokeWidth="4"
                  />

                  {/* Polyamide Thermal Break Cross-Section Reveal (Bottom Cutaway) */}
                  <rect x="60" y="245" width="75" height="8" fill="#252A26" />
                  <rect x="82" y="245" width="14" height="8" fill="#9B2028" />

                  {/* Finish Sheen Overlay */}
                  <polygon points="60,40 415,40 415,115 135,115 135,245 60,245" fill="url(#profile-sheen)" />

                  {/* Textured micro-grain overlay when Textured finish is selected */}
                  {finish === 'Textured' && (
                    <polygon
                      points="60,40 415,40 415,115 135,115 135,245 60,245"
                      fill="#000000"
                      filter="url(#fine-sand-grain)"
                      opacity="0.45"
                    />
                  )}

                  {/* Specular Highlight Line for Gloss/Satin */}
                  {(finish === 'Gloss' || finish === 'Satin') && (
                    <line
                      x1="64"
                      y1="44"
                      x2="412"
                      y2="44"
                      stroke="#FFFFFF"
                      strokeWidth={finish === 'Gloss' ? '2.2' : '1'}
                      strokeOpacity={finish === 'Gloss' ? '0.65' : '0.3'}
                    />
                  )}

                  {/* Architectural Callout Lines */}
                  <g className="font-mono text-[9.5px] fill-[#737A73]">
                    <line x1="89" y1="253" x2="89" y2="266" stroke="#9B2028" strokeWidth="1" />
                    <text x="102" y="268" fill="#252A26">
                      PA66 THERMAL BREAK + DUAL EPDM SEAL
                    </text>
                  </g>
                </svg>
              </div>

              {/* Selected Colour & Finish Editorial Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <p className="micro-label text-[#737A73] mb-1">COLOUR CHARACTER</p>
                  <p className="text-[14px] leading-[1.6] text-[#252A26]">
                    {selectedRal.notes}
                  </p>
                </div>
                <div>
                  <p className="micro-label text-[#737A73] mb-1">
                    {finish.toUpperCase()} SURFACE BEHAVIOUR
                  </p>
                  <p className="text-[14px] leading-[1.6] text-[#252A26]">
                    {activeFinishMeta.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Mandatory Disclaimer */}
            <div className="mt-8 pt-5 border-t border-[#E3E5E1] flex items-start gap-2.5 text-[12.5px] leading-[1.55] text-[#737A73]">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#737A73]" strokeWidth={1.5} />
              <p>
                Screen colours are visual guides only and vary across displays. Final colour tone and sheen depend on physical powder-coating sample plates and site daylight conditions.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
