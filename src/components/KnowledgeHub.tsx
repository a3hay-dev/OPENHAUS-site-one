import React, { useState } from 'react';
import { Info, ChevronDown, ChevronUp } from 'lucide-react';
import {
  HOMEOWNER_TOPICS,
  ARCHITECT_TOPICS,
  GLAZING_BENCHMARK_TABLE,
} from '../data/openhausData';

interface KnowledgeHubProps {
  activePath: 'homeowners' | 'architects';
  onChangePath: (path: 'homeowners' | 'architects') => void;
}

export const KnowledgeHub: React.FC<KnowledgeHubProps> = ({
  activePath,
  onChangePath,
}) => {
  const [expandedHomeownerId, setExpandedHomeownerId] = useState<string>('window-types');

  return (
    <section
      id="knowledge-hub"
      className="bg-white py-24 md:py-32 border-b border-[#E3E5E1]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14">
        {/* Top Pathway Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b border-[#E3E5E1]">
          <div>
            <p className="micro-label text-[#737A73] mb-3">
              DUAL KNOWLEDGE EXPERIENCES
            </p>
            <h2 className="font-serif font-normal text-[#252A26] text-[clamp(2.1rem,3.8vw,3.25rem)] leading-[1.12] tracking-[-0.02em]">
              {activePath === 'homeowners'
                ? "Choosing windows shouldn't be complicated."
                : 'Designed for professionals. Built on technical understanding.'}
            </h2>
          </div>

          {/* Pathway Segmented Control */}
          <div
            role="tablist"
            aria-label="Knowledge pathways"
            className="inline-flex p-1 bg-[#F5F5F2] border border-[#E3E5E1] rounded-[3px] shrink-0 self-start md:self-auto"
          >
            <button
              role="tab"
              aria-selected={activePath === 'homeowners'}
              type="button"
              onClick={() => onChangePath('homeowners')}
              className={`px-5 py-2.5 text-[13px] font-medium rounded-[2px] transition-colors whitespace-nowrap cursor-pointer ${
                activePath === 'homeowners'
                  ? 'bg-[#252A26] text-white'
                  : 'text-[#737A73] hover:text-[#252A26]'
              }`}
            >
              For Homeowners
            </button>
            <button
              role="tab"
              aria-selected={activePath === 'architects'}
              type="button"
              onClick={() => onChangePath('architects')}
              className={`px-5 py-2.5 text-[13px] font-medium rounded-[2px] transition-colors whitespace-nowrap cursor-pointer ${
                activePath === 'architects'
                  ? 'bg-[#252A26] text-white'
                  : 'text-[#737A73] hover:text-[#252A26]'
              }`}
            >
              For Architects &amp; Designers
            </button>
          </div>
        </div>

        {/* PATH A: FOR HOMEOWNERS */}
        {activePath === 'homeowners' ? (
          <div id="homeowners" className="pt-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Calm Homeowner Intro Column */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-[#DCE3DB]/45 border border-[#E3E5E1] rounded-[3px] p-7">
                  <p className="micro-label text-[#252A26] mb-3">HOMEOWNER GUIDE</p>
                  <p className="font-serif text-[24px] leading-[1.28] text-[#252A26] mb-4">
                    Clear, jargon-free guidance for planning your home’s daylight, airflow, and quiet.
                  </p>
                  <p className="text-[14.5px] leading-[1.65] text-[#252A26]/80">
                    Whether replacing older frames or building from scratch, understanding twelve essentials will help you compare quotes with clarity and avoid costly compromises.
                  </p>
                </div>

                <div className="bg-[#F5F5F2] border border-[#E3E5E1] rounded-[3px] p-7">
                  <p className="micro-label text-[#737A73] mb-2">QUICK DECISION RULE</p>
                  <p className="text-[14px] leading-[1.65] text-[#252A26]">
                    Invest first in the facades facing direct afternoon sun or street traffic, then streamline sheltered rooms with simpler fixed-and-operable layouts.
                  </p>
                </div>
              </div>

              {/* 12 Approachable Topics Grid / Expandable Editorial Cards */}
              <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                {HOMEOWNER_TOPICS.map((topic) => {
                  const isExpanded = expandedHomeownerId === topic.id;
                  return (
                    <div
                      key={topic.id}
                      className={`border rounded-[3px] transition-colors ${
                        isExpanded
                          ? 'bg-[#F5F5F2]/80 border-[#252A26]'
                          : 'bg-white border-[#E3E5E1] hover:border-[#737A73]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedHomeownerId(isExpanded ? '' : topic.id)
                        }
                        aria-expanded={isExpanded}
                        className="w-full p-5 text-left flex items-start justify-between gap-4 cursor-pointer"
                      >
                        <div>
                          <h3 className="font-serif font-normal text-[20px] leading-[1.25] text-[#252A26]">
                            {topic.title}
                          </h3>
                          {!isExpanded && (
                            <p className="mt-1.5 text-[13px] text-[#737A73] line-clamp-2">
                              {topic.keyTakeaway}
                            </p>
                          )}
                        </div>
                        <span className="mt-1 text-[#737A73] shrink-0">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" strokeWidth={1.5} />
                          ) : (
                            <ChevronDown className="w-4 h-4" strokeWidth={1.5} />
                          )}
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="px-5 pb-5 pt-1 border-t border-[#E3E5E1]/70">
                          <p className="text-[14px] leading-[1.65] text-[#252A26]/90 mb-3">
                            {topic.summary}
                          </p>
                          <p className="text-[12.5px] font-medium text-[#9B2028]">
                            Key takeaway: {topic.keyTakeaway}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* PATH B: FOR ARCHITECTS & INTERIOR DESIGNERS */
          <div id="architects" className="pt-12 space-y-12">
            {/* Top CAD Elevation Preview Card (Image 1) + System Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 bg-[#F5F5F2] border border-[#E3E5E1] rounded-[3px] p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-3">
                  <span className="micro-label text-[#737A73]">
                    CAD ELEVATION &amp; SCHEDULE REFERENCE
                  </span>
                  <span className="font-mono text-[11px] text-[#252A26]">SCALE NTS</span>
                </div>
                <div className="bg-white border border-[#E3E5E1] rounded-[2px] p-4 aspect-[4/3] flex items-center justify-center">
                  <svg
                    viewBox="0 0 360 250"
                    className="w-full h-full select-none"
                    role="img"
                    aria-label="Architectural CAD elevation schematic illustrating modular window bays, head height, and sill datum levels"
                  >
                    <defs>
                      <pattern id="arch-cad-grid" width="18" height="18" patternUnits="userSpaceOnUse">
                        <path d="M 18 0 L 0 0 0 18" fill="none" stroke="#E3E5E1" strokeWidth="0.6" />
                      </pattern>
                    </defs>
                    <rect width="360" height="250" fill="#FFFFFF" />
                    <rect width="360" height="250" fill="url(#arch-cad-grid)" opacity="0.65" />

                    {/* Datum & Dimension Lines */}
                    <line x1="28" y1="34" x2="332" y2="34" stroke="#737A73" strokeWidth="0.8" strokeDasharray="4 3" />
                    <line x1="28" y1="204" x2="332" y2="204" stroke="#252A26" strokeWidth="1.2" />
                    <text x="30" y="28" className="font-mono text-[8.5px] fill-[#737A73]">
                      HEAD DATUM +2700 MM
                    </text>
                    <text x="30" y="218" className="font-mono text-[8.5px] fill-[#252A26]">
                      FINISHED FLOOR LEVEL (FFL) ±0.00
                    </text>

                    {/* Modular 3-Bay Facade Assembly */}
                    <rect x="44" y="46" width="272" height="158" fill="#DCE3DB" fillOpacity="0.45" stroke="#252A26" strokeWidth="2.4" />
                    {/* Left Fixed Bay */}
                    <rect x="44" y="46" width="90" height="158" fill="none" stroke="#252A26" strokeWidth="1.8" />
                    <line x1="89" y1="115" x2="89" y2="135" stroke="#252A26" strokeWidth="1.2" />
                    <line x1="79" y1="125" x2="99" y2="125" stroke="#252A26" strokeWidth="1.2" />

                    {/* Center Sliding Bay */}
                    <rect x="134" y="46" width="92" height="158" fill="#EDF2ED" fillOpacity="0.7" stroke="#252A26" strokeWidth="1.8" />
                    <path d="M 162 125 L 198 125 M 191 119 L 198 125 L 191 131" fill="none" stroke="#9B2028" strokeWidth="1.8" />

                    {/* Right Casement Bay */}
                    <rect x="226" y="46" width="90" height="158" fill="none" stroke="#252A26" strokeWidth="1.8" />
                    <path d="M 316 46 L 226 125 L 316 204" fill="none" stroke="#4B524C" strokeWidth="1.2" strokeDasharray="4 3" />

                    {/* Bay Tags */}
                    <text x="89" y="64" textAnchor="middle" className="font-mono text-[8px] fill-[#252A26]">
                      W-01 · FIX
                    </text>
                    <text x="180" y="64" textAnchor="middle" className="font-mono text-[8px] fill-[#9B2028]">
                      W-02 · SLD
                    </text>
                    <text x="271" y="64" textAnchor="middle" className="font-mono text-[8px] fill-[#252A26]">
                      W-03 · CAS
                    </text>

                    {/* Structural Span Dimension */}
                    <line x1="44" y1="234" x2="316" y2="234" stroke="#737A73" strokeWidth="0.8" />
                    <line x1="44" y1="229" x2="44" y2="239" stroke="#737A73" strokeWidth="0.8" />
                    <line x1="316" y1="229" x2="316" y2="239" stroke="#737A73" strokeWidth="0.8" />
                    <text x="180" y="246" textAnchor="middle" className="font-mono text-[8.5px] fill-[#737A73]">
                      MODULAR BAY GRID · 3600 MM
                    </text>
                  </svg>
                </div>
                <p className="mt-3 text-[13px] leading-[1.55] text-[#737A73]">
                  Coordinating finished floor datum levels, structural opening tolerances, and modular bay sightlines prior to tender BOQ issue.
                </p>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {ARCHITECT_TOPICS.map((mod) => (
                  <div
                    key={mod.id}
                    className="bg-white border border-[#E3E5E1] rounded-[3px] p-6 flex flex-col justify-between"
                  >
                    <div>
                      <h3 className="font-serif font-normal text-[20px] leading-[1.22] text-[#252A26] mb-2">
                        {mod.title}
                      </h3>
                      <p className="text-[13px] font-medium text-[#737A73] mb-4">
                        {mod.focus}
                      </p>
                      <ul className="space-y-2 text-[13px] leading-[1.55] text-[#252A26]/85 border-t border-[#E3E5E1] pt-3">
                        {mod.details.map((detail) => (
                          <li key={detail} className="flex items-start gap-2">
                            <span className="text-[#9B2028] mt-1 text-[10px]">■</span>
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Technical Glazing Performance Benchmark Table */}
            <div className="border border-[#E3E5E1] rounded-[3px] overflow-hidden bg-white">
              <div className="px-6 py-5 bg-[#F5F5F2] border-b border-[#E3E5E1] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="micro-label text-[#737A73] mb-1">
                    CENTRE-OF-GLASS REFERENCE METRICS
                  </p>
                  <h3 className="font-serif font-normal text-[22px] text-[#252A26]">
                    Glazing Build-Up Comparison (U-Value, SHGC, VLT &amp; Acoustic Rw)
                  </h3>
                </div>
                <span className="text-[12px] text-[#737A73]">
                  Indicative values per EN 673 / ISO 9050
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E3E5E1] text-[11px] uppercase tracking-[0.1em] text-[#737A73] bg-white">
                      <th className="py-3.5 px-6 font-medium">Glass Build-Up</th>
                      <th className="py-3.5 px-4 font-medium tabular-nums">Ug (W/m²K)</th>
                      <th className="py-3.5 px-4 font-medium tabular-nums">SHGC (g)</th>
                      <th className="py-3.5 px-4 font-medium tabular-nums">VLT</th>
                      <th className="py-3.5 px-4 font-medium tabular-nums">Acoustic Rw</th>
                      <th className="py-3.5 px-6 font-medium">Typical Specification Context</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E5E1] text-[13.5px]">
                    {GLAZING_BENCHMARK_TABLE.map((row) => (
                      <tr key={row.makeup} className="hover:bg-[#F5F5F2]/50">
                        <td className="py-3.5 px-6 font-medium text-[#252A26] whitespace-nowrap">
                          {row.makeup}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-[#252A26]">
                          {row.ug}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-[#252A26]">
                          {row.shgc}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-[#252A26]">
                          {row.vlt}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-[#252A26]">
                          {row.rw}
                        </td>
                        <td className="py-3.5 px-6 text-[#737A73]">{row.useCase}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mandatory Technical Engineering Disclaimer */}
            <div className="bg-[#EEECE5]/60 border border-[#E3E5E1] rounded-[3px] p-5 flex items-start gap-3 text-[13px] leading-[1.6] text-[#252A26]/85">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#9B2028]" strokeWidth={1.5} />
              <p>
                <strong>Technical Guidance Notice:</strong> Educational content and indicative glazing metrics provided in the Openhaus Professional Hub are for architectural specification guidance only and do not replace project-specific structural engineering calculations, facade wind-load testing, or local building authority approval.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
