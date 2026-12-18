import React, { useState } from 'react';
import { MATERIAL_PILLARS, MaterialPillar } from '../data/openhausData';

export const MaterialAnatomy: React.FC = () => {
  const [activePillar, setActivePillar] = useState<MaterialPillar['id']>('aluminium');

  const selectedPillar =
    MATERIAL_PILLARS.find((p) => p.id === activePillar) || MATERIAL_PILLARS[0];

  return (
    <section
      id="materials"
      className="bg-[#F5F5F2] py-24 md:py-32 border-b border-[#E3E5E1]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 lg:px-14">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="micro-label text-[#737A73] mb-3">
              MATERIAL &amp; COMPONENT ANATOMY
            </p>
            <h2 className="font-serif font-normal text-[#252A26] text-[clamp(2.1rem,3.8vw,3.25rem)] leading-[1.12] tracking-[-0.02em]">
              The details behind better windows.
            </h2>
          </div>
          <p className="text-[15px] text-[#737A73] max-w-[46ch]">
            Explore the three interdependent layers—extruded aluminium, engineered glazing, and tactile hardware—that govern comfort and longevity.
          </p>
        </div>

        {/* Annotated Interior Window Reference (Clean image, interactive callout bar below) */}
        <div className="bg-white border border-[#E3E5E1] rounded-[3px] p-4 sm:p-6 mb-12">
          <div className="overflow-hidden rounded-[2px] aspect-[16/9] max-h-[500px] bg-[#EEECE5]">
            <img
              src="/assets/aistudio/3_a040b40d.png"
              alt="Architectural glazing installation illustrating slim mullions, triple glazing, and recessed floor tracks"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Interactive Material Callout Selector Bar Below Image */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            {MATERIAL_PILLARS.map((pillar) => {
              const isCurrent = pillar.id === activePillar;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillar(pillar.id)}
                  className={`px-4 py-3 rounded-[2px] border transition-colors cursor-pointer text-left ${
                    isCurrent
                      ? 'bg-[#9B2028] text-white border-[#9B2028]'
                      : 'bg-[#F5F5F2] text-[#252A26] border-[#E3E5E1] hover:border-[#737A73]'
                  }`}
                >
                  <span className="block micro-label opacity-80">{pillar.title}</span>
                  <span className="block text-[13px] font-medium mt-0.5">{pillar.hotspotTag}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#737A73]">
            <span>
              Select any callout layer above or inspect the three technical pillars below.
            </span>
            <span className="font-medium text-[#252A26]">
              Active layer: {selectedPillar.title}
            </span>
          </div>
        </div>

        {/* Three-Pillar Editorial Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {MATERIAL_PILLARS.map((pillar, index) => {
            const isSelected = pillar.id === activePillar;
            return (
              <div
                key={pillar.id}
                onClick={() => setActivePillar(pillar.id)}
                className={`bg-white border rounded-[3px] p-7 sm:p-8 transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#252A26] bg-white'
                    : 'border-[#E3E5E1] hover:border-[#737A73]'
                }`}
              >
                <div className="flex items-baseline justify-between mb-3">
                  <span className="micro-label text-[#9B2028]">
                    0{index + 1} · PILLAR
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePillar(pillar.id);
                    }}
                    className={`text-[12px] font-medium cursor-pointer ${
                      isSelected ? 'text-[#9B2028] underline underline-offset-4' : 'text-[#737A73]'
                    }`}
                  >
                    {isSelected ? 'Highlighted' : 'Inspect layer'}
                  </button>
                </div>

                <h3 className="font-serif font-normal text-[#252A26] text-[clamp(1.5rem,2.1vw,1.9rem)] leading-[1.2] mb-2">
                  {pillar.title}
                </h3>
                <p className="text-[13.5px] font-medium text-[#737A73] mb-4">
                  {pillar.subtitle}
                </p>
                <p className="text-[14.5px] leading-[1.6] text-[#252A26]/85 pb-6 border-b border-[#E3E5E1]">
                  {pillar.summary}
                </p>

                <dl className="mt-6 space-y-5">
                  {pillar.items.map((item) => (
                    <div key={item.name}>
                      <dt className="text-[13.5px] font-medium text-[#252A26] mb-1">
                        {item.name}
                      </dt>
                      <dd className="text-[13.5px] leading-[1.6] text-[#737A73]">
                        {item.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
