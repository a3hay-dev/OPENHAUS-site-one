export interface WindowTypology {
  id: string;
  name: string;
  shortLabel: string;
  categorySummary: string;
  openingMechanism: string;
  typicalApplication: string;
  sightlineRange: string;
  airWaterNote: string;
  supportsHanding: boolean;
  variants?: string[];
}

export const WINDOW_TYPOLOGIES: WindowTypology[] = [
  {
    id: 'sliding',
    name: 'Sliding Windows',
    shortLabel: 'Sliding',
    categorySummary: 'Horizontal gliding sashes on multi-track aluminium rails without encroaching on interior or exterior floor area.',
    openingMechanism: 'Sashes glide smoothly on recessed stainless-steel tandem rollers along 2-track, 3-track, or sliding-plus-fixed aluminium sills.',
    typicalApplication: 'Living rooms, balconies, coastal decks, and wide wall apertures where clear floor circulation is desired.',
    sightlineRange: '20 mm – 38 mm interlock',
    airWaterNote: 'Brush & EPDM dual weather-stripping with stepped drainage chambers.',
    supportsHanding: true,
    variants: ['2-Track', '3-Track', 'Sliding + Fixed'],
  },
  {
    id: 'casement',
    name: 'Casement & Openable Windows',
    shortLabel: 'Casement',
    categorySummary: 'Side-hung hinged sashes offering full-aperture ventilation and tight compression perimeter sealing.',
    openingMechanism: 'Single sash pivots outward or inward on heavy-duty friction stays or butt hinges, controlled by a multi-point espagnolette handle.',
    typicalApplication: 'Bedrooms, study rooms, kitchens, and architectural facades requiring directional breeze capture.',
    sightlineRange: '48 mm – 65 mm frame+sash',
    airWaterNote: 'Triple EPDM compression gaskets for superior acoustic and thermal closure.',
    supportsHanding: true,
    variants: ['Outward Opening', 'Inward Opening'],
  },
  {
    id: 'french',
    name: 'French Windows',
    shortLabel: 'French',
    categorySummary: 'Twin side-hung shutters meeting at a floating central mullion for unobstructed panoramic openings.',
    openingMechanism: 'Primary master shutter opens first; secondary slave shutter releases via shootbolt to swing open in the opposite direction.',
    typicalApplication: 'Garden terraces, Juliet balconies, heritage-inspired residences, and dining pavilions.',
    sightlineRange: '72 mm – 94 mm central meeting stile',
    airWaterNote: 'Multi-point perimeter locking with central overlap gasket seal.',
    supportsHanding: true,
    variants: ['Master Left', 'Master Right'],
  },
  {
    id: 'fixed',
    name: 'Fixed Glazing',
    shortLabel: 'Fixed',
    categorySummary: 'Stationary picture windows engineered purely to frame landscape views and maximise daylight ingress.',
    openingMechanism: 'Non-operable glass unit structurally glazed or beaded directly into a slim perimeter aluminium outer frame.',
    typicalApplication: 'Double-height stairwells, corner picture windows, clerestory bands, and view-framing focal walls.',
    sightlineRange: '18 mm – 32 mm perimeter frame',
    airWaterNote: 'Continuous sealed perimeter glazing with zero moving hardware gaps.',
    supportsHanding: false,
  },
  {
    id: 'top-hung',
    name: 'Top-Hung Windows',
    shortLabel: 'Top-Hung',
    categorySummary: 'Top-pivoting awning sashes projecting outward at the bottom to shed rain while maintaining airflow.',
    openingMechanism: 'Concealed top friction stays allow the sash base to project outward up to 30°–45°, held securely against wind gusts.',
    typicalApplication: 'Bathrooms, stair landings, monsoon-exposed elevations, and high-level ventilation bands.',
    sightlineRange: '48 mm – 62 mm perimeter',
    airWaterNote: 'Outward awning geometry deflects light rain during continuous ventilation.',
    supportsHanding: false,
  },
  {
    id: 'bottom-hung',
    name: 'Bottom-Hung Windows',
    shortLabel: 'Bottom-Hung',
    categorySummary: 'Inward-tilting hopper sashes hinged along the sill for controlled, draft-free upper-level ventilation.',
    openingMechanism: 'Sill-mounted hinges paired with top stay arms tilt the upper rail inward into the room for gentle convective cooling.',
    typicalApplication: 'Basements, corridors, utility spaces, and upper clerestory vents above fixed picture panels.',
    sightlineRange: '48 mm – 60 mm perimeter',
    airWaterNote: 'Compression perimeter seal with restrictor arms for safe inward tilt.',
    supportsHanding: false,
  },
  {
    id: 'tilt-and-turn',
    name: 'Tilt-and-Turn Windows',
    shortLabel: 'Tilt & Turn',
    categorySummary: 'Dual-action European engineering combining secure inward top-tilt ventilation with full inward side-hung cleaning access.',
    openingMechanism: '90° handle turn enables inward side-hung opening; 180° turn engages concealed scissor stays for draft-free inward tilt.',
    typicalApplication: 'High-rise apartments, bedrooms, and thermally demanding residences needing effortless interior glass cleaning.',
    sightlineRange: '62 mm – 78 mm thermal-break frame',
    airWaterNote: 'Continuous dual-plane compression seals rated for high wind-load zones.',
    supportsHanding: true,
    variants: ['Tilt Mode', 'Turn Mode'],
  },
  {
    id: 'slide-and-fold',
    name: 'Slide-and-Fold Windows',
    shortLabel: 'Slide & Fold',
    categorySummary: 'Concertina bi-fold leaves that stack neatly to one or both sides, dissolving the boundary between inside and outside.',
    openingMechanism: 'Interconnected sashes pivot on intermediate carrier hinges and glide along a heavy-duty overhead or sill track.',
    typicalApplication: 'Open-plan kitchens, indoor-outdoor pavilions, courtyard verandas, and pool terraces.',
    sightlineRange: '52 mm – 68 mm leaf junction',
    airWaterNote: 'Weathered threshold or flush recessed floor track options with finger-safe gaskets.',
    supportsHanding: true,
    variants: ['Stack Left', 'Stack Right'],
  },
  {
    id: 'lift-and-slide',
    name: 'Lift-and-Slide Windows',
    shortLabel: 'Lift & Slide',
    categorySummary: 'Heavy-duty panoramic sliding doors capable of carrying tall acoustic or triple-glazed panels up to 400 kg per sash.',
    openingMechanism: 'Rotating the lever handle 180° lifts the entire sash clear of its perimeter compression gaskets onto heavy bogie rollers.',
    typicalApplication: 'Luxury villas, sea-facing penthouses, and monumental floor-to-ceiling terrace spans.',
    sightlineRange: '22 mm – 44 mm reinforced interlock',
    airWaterNote: 'Lowering the sash locks it directly onto perimeter gaskets for casement-grade sealing.',
    supportsHanding: true,
    variants: ['Left Active', 'Right Active'],
  },
  {
    id: 'combination',
    name: 'Combination Windows',
    shortLabel: 'Combination',
    categorySummary: 'Custom modular assemblies uniting fixed panoramic panes with operable casement, awning, or sliding sections.',
    openingMechanism: 'Coupled structural mullions and transoms integrate distinct operable sashes alongside fixed acoustic glazing in one frame.',
    typicalApplication: 'Architectural feature facades, corner-window compositions, and multi-storey residential bays.',
    sightlineRange: '36 mm – 55 mm structural mullion',
    airWaterNote: 'Factory-engineered thermal couplers preserve continuous drainage across modules.',
    supportsHanding: true,
    variants: ['Fixed + Casement', 'Fixed + Top-Hung'],
  },
];

export interface RalColor {
  code: string;
  name: string;
  hex: string;
  rgb: [number, number, number];
  family: 'Neutrals & Whites' | 'Greys & Charcoals' | 'Earth & Botanical';
  notes: string;
}

export const RAL_CLASSIC_COLORS: RalColor[] = [
  {
    code: 'RAL 9005',
    name: 'Jet Black',
    hex: '#0E0E10',
    rgb: [14, 14, 16],
    family: 'Greys & Charcoals',
    notes: 'Crisp contemporary framing that recedes visually against dark foliage and interior timber.',
  },
  {
    code: 'RAL 7016',
    name: 'Anthracite Grey',
    hex: '#383E42',
    rgb: [56, 62, 66],
    family: 'Greys & Charcoals',
    notes: 'Architectural favourite balancing cool mineral slate depth with understated exterior contrast.',
  },
  {
    code: 'RAL 7021',
    name: 'Black Grey',
    hex: '#2E3234',
    rgb: [46, 50, 52],
    family: 'Greys & Charcoals',
    notes: 'Softer than pure black; pairs naturally with exposed board-formed concrete and zinc cladding.',
  },
  {
    code: 'RAL 9016',
    name: 'Traffic White',
    hex: '#F1F0EA',
    rgb: [241, 240, 234],
    family: 'Neutrals & Whites',
    notes: 'Clean daylight white suited to minimalist plaster walls and Scandinavian interior palettes.',
  },
  {
    code: 'RAL 1019',
    name: 'Grey Beige',
    hex: '#9E978E',
    rgb: [158, 151, 142],
    family: 'Earth & Botanical',
    notes: 'Warm greige limestone tone that harmonises effortlessly with travertine, oak, and linen.',
  },
  {
    code: 'RAL 6005',
    name: 'Moss Green',
    hex: '#114232',
    rgb: [17, 66, 50],
    family: 'Earth & Botanical',
    notes: 'Deep botanical heritage green ideal for garden pavilions, brick cottages, and timber estates.',
  },
  {
    code: 'RAL 8019',
    name: 'Grey Brown',
    hex: '#3D3635',
    rgb: [61, 54, 53],
    family: 'Earth & Botanical',
    notes: 'Rich umber-bronze undertone echoing patinated architectural bronze and dark walnut.',
  },
  {
    code: 'RAL 9006',
    name: 'White Aluminium',
    hex: '#A1A1A0',
    rgb: [161, 161, 160],
    family: 'Neutrals & Whites',
    notes: 'Refined silver-metallic finish referencing precision-milled raw aluminium extrusions.',
  },
  {
    code: 'RAL 9007',
    name: 'Grey Aluminium',
    hex: '#878581',
    rgb: [135, 133, 129],
    family: 'Greys & Charcoals',
    notes: 'Medium pewter metallic sheen suited to coastal architecture and modernist villas.',
  },
  {
    code: 'RAL 7039',
    name: 'Quartz Grey',
    hex: '#6B6862',
    rgb: [107, 104, 98],
    family: 'Greys & Charcoals',
    notes: 'Warm stony mid-grey that bridges limestone masonry and contemporary glass curtain walls.',
  },
  {
    code: 'RAL 7044',
    name: 'Silk Grey',
    hex: '#B7B3AA',
    rgb: [183, 179, 170],
    family: 'Neutrals & Whites',
    notes: 'Muted putty grey softening interior window mullions against warm neutral plaster.',
  },
  {
    code: 'RAL 7035',
    name: 'Light Grey',
    hex: '#C5C7C4',
    rgb: [197, 199, 196],
    family: 'Neutrals & Whites',
    notes: 'Calm diffused silver-grey reducing glare on sun-drenched facades.',
  },
  {
    code: 'RAL 8014',
    name: 'Sepia Brown',
    hex: '#4A3728',
    rgb: [74, 55, 40],
    family: 'Earth & Botanical',
    notes: 'Deep earthy timber-matched tone for residences with cedar soffits and terracotta roofs.',
  },
  {
    code: 'RAL 5008',
    name: 'Grey Blue',
    hex: '#2B3A44',
    rgb: [43, 58, 68],
    family: 'Greys & Charcoals',
    notes: 'Restrained maritime slate blue suited to coastal retreats and Nordic exteriors.',
  },
  {
    code: 'RAL 3005',
    name: 'Wine Red',
    hex: '#5E2028',
    rgb: [94, 32, 40],
    family: 'Earth & Botanical',
    notes: 'Distinctive oxblood accent tone used selectively in heritage renovations and courtyard steel-look frames.',
  },
  {
    code: 'RAL 9010',
    name: 'Pure White',
    hex: '#F7F5EE',
    rgb: [247, 245, 238],
    family: 'Neutrals & Whites',
    notes: 'Soft ivory-tinted white that avoids harsh clinical reflection in bright daylight interiors.',
  },
];

export type SurfaceFinish = 'Matt' | 'Satin' | 'Gloss' | 'Textured';

export const SURFACE_FINISHES: {
  id: SurfaceFinish;
  glossLevel: string;
  description: string;
}[] = [
  {
    id: 'Matt',
    glossLevel: '15–25 GU',
    description: 'Low-reflection architectural finish that hides minor surface marks and emphasises clean shadow lines.',
  },
  {
    id: 'Satin',
    glossLevel: '35–50 GU',
    description: 'Balanced semi-sheen surface offering smooth wipe-down maintenance with subtle natural light bounce.',
  },
  {
    id: 'Gloss',
    glossLevel: '75–85 GU',
    description: 'Crisp specular polish often selected for classic heritage frames and high-contrast monochrome facades.',
  },
  {
    id: 'Textured',
    glossLevel: 'Fine Sand / 5–12 GU',
    description: 'Tactile micro-grain powder coat engineered for superior scratch resistance and coastal durability.',
  },
];

export interface MaterialPillar {
  id: 'aluminium' | 'glass' | 'hardware';
  title: string;
  subtitle: string;
  summary: string;
  hotspotPos: { top: string; left: string };
  hotspotTag: string;
  items: {
    name: string;
    detail: string;
  }[];
}

export const MATERIAL_PILLARS: MaterialPillar[] = [
  {
    id: 'aluminium',
    title: 'Aluminium',
    subtitle: 'Structural framing & thermal barrier engineering',
    summary: 'Extruded architectural aluminium allows slender sightlines capable of carrying expansive glazing spans without warping or swelling.',
    hotspotPos: { top: '48%', left: '62%' },
    hotspotTag: '21mm Slim Mullion · Thermal Break',
    items: [
      {
        name: 'Profiles, Frame & Sash',
        detail: 'Multi-chamber hollow extrusions separating the fixed outer perimeter frame from the operable moving sash.',
      },
      {
        name: 'Thermal-Break Systems',
        detail: 'Polyamide PA66 GF25 insulating strips crimped between inner and outer aluminium shells to halt heat conduction.',
      },
      {
        name: 'Powder Coating & Anodising',
        detail: 'Electrostatic Qualicoat thermoset polyester coatings or electrochemical oxide anodising for coastal corrosion resilience.',
      },
      {
        name: 'Profile Depth, Gaskets & Drainage',
        detail: '45 mm to 160 mm frame depths fitted with EPDM compression seals and concealed stepped weep slots to evacuate wind-driven rain.',
      },
    ],
  },
  {
    id: 'glass',
    title: 'Glass',
    subtitle: 'Daylight modulation, safety & acoustic control',
    summary: 'Glass accounts for over 80% of a window’s surface area—governing thermal comfort, UV protection, privacy, and acoustic calm.',
    hotspotPos: { top: '34%', left: '43%' },
    hotspotTag: 'Triple Low-E · Uw 0.8 W/m²K',
    items: [
      {
        name: 'Clear Float, Toughened & Laminated Glass',
        detail: 'Base architectural float glass heat-treated for 4× impact safety (toughened) or bonded with PVB acoustic interlayers (laminated).',
      },
      {
        name: 'Double-Glazed (DGU) & Triple-Glazed Units (TGU)',
        detail: 'Hermetically sealed air or argon-filled cavities separated by warm-edge spacer bars to sharply reduce conductive heat transfer.',
      },
      {
        name: 'Low-E & Solar-Control Coatings',
        detail: 'Microscopically thin metallic layers reflecting infrared solar heat outward while preserving high visible light transmission (VLT).',
      },
      {
        name: 'Acoustic & Frosted Privacy Glass',
        detail: 'Asymmetric glass thicknesses with acoustic PVB interlayers damp urban traffic noise; acid-etched or fluted finishes diffuse sightlines.',
      },
    ],
  },
  {
    id: 'hardware',
    title: 'Hardware',
    subtitle: 'Tactile mechanics, security & effortless glide',
    summary: 'Precision-engineered European hardware transforms heavy architectural glass panels into quiet, single-finger daily interactions.',
    hotspotPos: { top: '76%', left: '51%' },
    hotspotTag: 'Concealed Track & Multi-Point Lock',
    items: [
      {
        name: 'Architectural Handles',
        detail: 'Minimalist concealed-rosette levers and pull handles colour-matched or finished in brushed stainless steel and matte bronze.',
      },
      {
        name: 'Tandem Rollers & Sliding Tracks',
        detail: 'Self-lubricating stainless-steel bogie carriages gliding quietly over replaceable anodised tracks rated for 150–400 kg sashes.',
      },
      {
        name: 'Hinges & Friction Stays',
        detail: 'Concealed 3D-adjustable barrel hinges and 304/316 austenitic stainless-steel friction stays maintaining balanced sash alignment.',
      },
      {
        name: 'Multi-Point Locking Systems',
        detail: 'Perimeter mushroom-cam rods engaging multiple strike plates along the frame simultaneously for uniform compression sealing and security.',
      },
    ],
  },
];

export interface GuideTopic {
  id: string;
  title: string;
  summary: string;
  keyTakeaway: string;
}

export const HOMEOWNER_TOPICS: GuideTopic[] = [
  {
    id: 'window-types',
    title: '01. Understanding Window Types',
    summary: 'Sliding saves floor space in tight rooms, casement seals tightest against rain and wind, and fixed glazing frames views at lower cost.',
    keyTakeaway: 'Match opening geometry to furniture clearance and cleaning reach.',
  },
  {
    id: 'alu-vs-upvc',
    title: '02. Aluminium vs. uPVC',
    summary: 'Aluminium delivers far slimmer sightlines, greater structural stiffness for tall spans, and recyclable longevity, whereas uPVC offers thicker frames at lower initial cost.',
    keyTakeaway: 'Choose thermally broken aluminium for spans above 2.1 m or dark exterior finishes.',
  },
  {
    id: 'glass-selection',
    title: '03. Glass Selection Essentials',
    summary: 'Single glass conducts heat rapidly; double-glazed units (DGU) with a 12–16 mm air/argon cavity markedly improve year-round indoor comfort.',
    keyTakeaway: 'Glass specification influences comfort more than frame thickness alone.',
  },
  {
    id: 'heat-reduction',
    title: '04. Heat & Glare Reduction',
    summary: 'South- and west-facing facades absorb intense afternoon solar heat. Solar-control Low-E coatings cut heat gain without turning rooms cave-dark.',
    keyTakeaway: 'Prioritise low SHGC glass on west and south elevations.',
  },
  {
    id: 'noise-reduction',
    title: '05. Noise Reduction Strategy',
    summary: 'Traffic and street noise travel through air gaps first, then through glass vibration. Compression seals plus laminated acoustic glass work together.',
    keyTakeaway: 'Casement or tilt-and-turn frames outperform standard sliders acoustically.',
  },
  {
    id: 'privacy',
    title: '06. Privacy & Daylight Balance',
    summary: 'Acid-etched, fluted, or tinted glazing preserves natural daylight inside bathrooms and street-facing rooms without heavy daytime curtains.',
    keyTakeaway: 'Pair frosted lower panes with clear upper clerestory glazing.',
  },
  {
    id: 'ventilation',
    title: '07. Natural Ventilation Planning',
    summary: 'Cross-ventilation works best when high-level exhaust openings (top-hung or tilt) pair with lower intake openings on opposite walls.',
    keyTakeaway: 'Include at least one rain-safe top-hung or tilt vent in living zones.',
  },
  {
    id: 'colours-finishes',
    title: '08. Choosing Colours & Finishes',
    summary: 'Matt and textured powder coats resist fingerprint smudges and blend with stone and timber; dual-colour profiles let interior frames differ from exterior facades.',
    keyTakeaway: 'Always review physical powder-coated swatches outdoors before ordering.',
  },
  {
    id: 'hardware-basics',
    title: '09. Hardware Basics & Safety',
    summary: 'Quality rollers, stainless-steel hinges, and multi-point locks determine how smoothly a window operates ten years after installation.',
    keyTakeaway: 'Verify stainless-steel grade 304/316 hardware in coastal or humid climates.',
  },
  {
    id: 'maintenance',
    title: '10. Everyday Care & Maintenance',
    summary: 'Vacuum sliding tracks every quarter, wipe EPDM gaskets with mild soapy water, and avoid abrasive cleaners on Low-E coated surfaces.',
    keyTakeaway: 'Never paint over drainage weep holes or rubber gaskets.',
  },
  {
    id: 'budget-planning',
    title: '11. Smart Budget Allocation',
    summary: 'Invest in operable hardware and high-performance glass on sunny or noisy facades; use fixed picture glazing strategically to economise large spans.',
    keyTakeaway: 'Combining fixed panels with single operable vents optimises cost.',
  },
  {
    id: 'supplier-questions',
    title: '12. Questions to Ask a Supplier',
    summary: 'Ask about profile wall thickness, polyamide thermal break presence, glass thickness and spacer type, hardware brand warranty, and installation sealing method.',
    keyTakeaway: 'Request a full written specification sheet rather than per-square-foot pricing alone.',
  },
];

export interface TechnicalModule {
  id: string;
  title: string;
  focus: string;
  details: string[];
}

export const ARCHITECT_TOPICS: TechnicalModule[] = [
  {
    id: 'systems-profiles',
    title: 'Aluminium Window Systems & Profile Configurations',
    focus: 'System depth selection (45 mm non-thermal to 75+ mm thermal-break casement and 120–160 mm lift-and-slide tracks).',
    details: [
      'Specify European-groove (Euro-groove) extrusion geometry to maintain open hardware compatibility.',
      'Select thermally broken polyamide strips (24 mm – 34 mm) when targeting Uw ≤ 1.4 W/m²K.',
      'Align outer frame sightlines across coupled fixed and operable bays for consistent elevation rhythms.',
    ],
  },
  {
    id: 'glass-metrics',
    title: 'Glass Build-Ups & Performance Metrics (SHGC, U-Value, VLT)',
    focus: 'Balancing visible light transmission against solar heat gain coefficient and conductive thermal loss.',
    details: [
      'U-value (Ug / Uw): Conductive thermal transmittance in W/m²K; lower values curb HVAC load.',
      'SHGC (g-value): Fraction of incident solar radiation transmitted (0.25–0.38 recommended for hot west facades).',
      'VLT: Percentage of visible spectrum passing through glass; target ≥ 55% for natural interior rendering.',
    ],
  },
  {
    id: 'wind-deflection',
    title: 'Wind-Load & Structural Deflection Considerations',
    focus: 'Mullion inertia (Ixx) sizing against building height, terrain roughness, and regional wind pressure zones.',
    details: [
      'Maintain maximum mullion deflection within L/175 (or L/240 for triple glazing) under peak wind pressure.',
      'Incorporate steel-reinforced coupling mullions on floor-to-ceiling spans exceeding 2,800 mm.',
      'Check maximum sash weight limits against concealed hinge and tandem roller load ratings.',
    ],
  },
  {
    id: 'drainage-sealing',
    title: 'Drainage, Pressure Equalisation & Weather Sealing',
    focus: 'Concealed stepped sill chambers preventing capillary water ingress under positive wind pressure.',
    details: [
      'Detail pressure-equalised outer chambers with baffled weep slots at 500–600 mm centres.',
      'Ensure continuous EPDM corner vulcanisation on casement and tilt-and-turn sash gaskets.',
      'Coordinate sill sub-flashing and drip edges with stone or plaster facade reveals.',
    ],
  },
  {
    id: 'interfaces-boq',
    title: 'Head, Sill & Jamb Interfaces, Window Schedules & BOQ',
    focus: 'Clean perimeter tolerances, thermal-bridge isolation, and unambiguous tender documentation.',
    details: [
      'Allow 8–12 mm perimeter expansion clearance filled with backer rod, expanding foam, and neutral-cure weather silicone.',
      'Document every aperture in a Window Schedule: Tag, W × H structural opening, typology, handing, RAL code, and glazing code.',
      'Structure BOQs with separated line items for sub-frames, structural couplers, acoustic glazing upgrades, and insect screens.',
    ],
  },
];

export const GLAZING_BENCHMARK_TABLE = [
  {
    makeup: '6 mm Single Clear Float',
    ug: '5.7',
    shgc: '0.81',
    vlt: '88%',
    rw: '31 dB',
    useCase: 'Interior partitions only',
  },
  {
    makeup: '6 / 12A / 6 Clear DGU',
    ug: '2.8',
    shgc: '0.70',
    vlt: '78%',
    rw: '34 dB',
    useCase: 'Shaded temperate elevations',
  },
  {
    makeup: '6 Low-E / 16Ar / 6 Clear DGU',
    ug: '1.1',
    shgc: '0.38',
    vlt: '66%',
    rw: '36 dB',
    useCase: 'Balanced residential thermal + solar',
  },
  {
    makeup: '8.76 Acoustic Lam / 14Ar / 6 Low-E DGU',
    ug: '1.1',
    shgc: '0.34',
    vlt: '62%',
    rw: '42 dB',
    useCase: 'Urban arteries & bedrooms',
  },
  {
    makeup: '6 Low-E / 14Ar / 6 / 14Ar / 6 Low-E TGU',
    ug: '0.6',
    shgc: '0.31',
    vlt: '56%',
    rw: '44 dB',
    useCase: 'High-altitude & passive house envelopes',
  },
];
