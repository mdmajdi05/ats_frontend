import type { Product } from '@/types';
import { brandSlugValue } from './slugs';

/**
 * Deterministic, per-product copy generation.
 *
 * The source products contains real but short records: a component label, an
 * OEM one-liner, or a dense technical string with dimensions, materials and
 * reference numbers. This module preserves those facts, extracts whatever
 * attributes are genuinely present, and combines them with category context
 * and a large set of phrasing variants.
 *
 * Nothing here invents specifications, prices, fitment or availability. When a
 * record has no technical data, the copy says so instead of pretending.
 */

interface CategoryContext {
  intro: string;
  applications: string[];
  inspection: string[];
}

const CATEGORY_CONTEXT: Record<string, CategoryContext> = {
  'turbine-parts': {
    intro:
      'Turbine parts operate in the hot gas path and rotating section, where thermal cycling, oxidation and tip-clearance loss drive most replacement decisions.',
    applications: [
      'Combustion inspections, hot gas path overhauls and turbine module repairs',
      'Blade, nozzle, shroud and transition piece replacement programmes',
      'Performance recovery, clearance restoration and outage spares planning',
      'Rotor, casing and stationary component refurbishment',
      'Outage kitting and long-lead spares provisioning',
    ],
    inspection: [
      'Dimensional and visual checks against the drawing, sample or OEM reference',
      'Material, coating and hardness verification where the specification requires it',
      'Photographic condition record and documentation review before dispatch',
      'Serial and batch traceability review against the purchase record',
      'Packaging and preservation checks for long-distance shipment',
    ],
  },
  'compressor-parts': {
    intro:
      'Compressor and pump components set the pressure and flow available to the rest of the plant, so wear, fouling and seal leakage quickly show up as lost efficiency.',
    applications: [
      'Compressor overhauls, rotor and impeller replacement and casing repairs',
      'Pump refurbishment, seal replacement and flow restoration',
      'Efficiency recovery and reliability programmes on rotating equipment',
      'Air inlet, filtration and intercooler maintenance',
      'Lube oil and sealing system upgrades',
    ],
    inspection: [
      'Dimensional checks on fits, clearances and mounting interfaces',
      'Runout, balance and surface condition assessment where applicable',
      'Documentation and traceability review before shipment',
      'Impeller, diffuser and volute condition assessment',
      'Bearing, seal and coupling interface verification',
    ],
  },
  'valves-actuators': {
    intro:
      'Valves and actuators control fuel, air, steam and process flow, so seat tightness, travel and actuation response are the parameters that matter most.',
    applications: [
      'Fuel gas, air, steam and process isolation and control duties',
      'Actuator, positioner and solenoid replacement on existing valve bodies',
      'Shutdown, turnaround and flow-control upgrade projects',
      'Pressure-reducing and safety-relief station maintenance',
      'Control loop refurbishment and obsolescence replacement',
    ],
    inspection: [
      'Pressure and leak testing where the specification requires it',
      'Travel, stroke and actuation checks against the datasheet',
      'Seat, trim and body condition assessment before dispatch',
      'Spring range, diaphragm and packing condition review',
      'Mounting, flange and connection dimension verification',
    ],
  },
  'automation-controls': {
    intro:
      'Automation and control hardware carries the trip, protection and sequencing logic for the plant, so revision compatibility and firmware context matter as much as the part number.',
    applications: [
      'Control system upgrades, card replacement and obsolescence programmes',
      'Turbine control, protection and sequencing retrofits',
      'Legacy PLC, relay and drive replacement where the original is discontinued',
      'I/O, communication and historian integration projects',
      'Cyber-hardening and lifecycle extension programmes',
    ],
    inspection: [
      'Configuration and revision checks against the existing system',
      'Functional and communication checks where test equipment is available',
      'Documentation review and firmware/configuration notes before dispatch',
      'Module, rack and terminal compatibility verification',
      'Packing, ESD protection and shipping documentation review',
    ],
  },
  instrumentation: {
    intro:
      'Instrumentation provides the measurements that protect the machine and prove its performance, so range, signal type and calibration context must match the installation.',
    applications: [
      'Condition monitoring, vibration and proximity measurement systems',
      'Pressure, temperature, flow and gas analysis measurement points',
      'Control loop upgrades and obsolescence replacement projects',
      'Protection system testing and sensor replacement',
      'Calibration, verification and traceability programmes',
    ],
    inspection: [
      'Range, signal and interface checks against the datasheet',
      'Calibration or functional verification where the specification requires it',
      'Accessory and documentation review before shipment',
      'Probe, cable and connector condition assessment',
      'Certification and calibration record review',
    ],
  },
  'electrical-motors': {
    intro:
      'Electrical motors and power components keep auxiliaries, pumps and compressors running, so frame size, mounting, enclosure and electrical characteristics all need to match.',
    applications: [
      'Auxiliary pump, fan and compressor drive replacement',
      'Motor refurbishment, rewind and bearing replacement programmes',
      'Breaker, contactor and protection upgrade projects',
      'Variable-speed drive and starter replacement',
      'Switchgear, relay and power distribution maintenance',
    ],
    inspection: [
      'Frame, mounting and shaft dimension checks against the datasheet',
      'Insulation and winding checks where test facilities are available',
      'Nameplate, rating and documentation review before dispatch',
      'Terminal box, cooling and enclosure condition assessment',
      'Electrical test records and traceability review',
    ],
  },
  'mechanical-transmission-bearings': {
    intro:
      'Mechanical transmission and bearing components carry load and control alignment, so fits, clearances and lubrication condition determine service life.',
    applications: [
      'Gearbox, coupling and bearing replacement during overhauls',
      'Alignment correction and vibration-reduction programmes',
      'Load-path and transmission reliability improvements',
      'Shaft, hub and coupling refurbishment',
      'Preventive maintenance and spares stocking',
    ],
    inspection: [
      'Bore, shaft and mounting dimension checks',
      'Surface, clearance and fit assessment against the drawing',
      'Traceability and documentation review before shipment',
      'Lubrication and sealing arrangement verification',
      'Runout and balance checks where applicable',
    ],
  },
  'seals-filters': {
    intro:
      'Seals, gaskets and filter elements protect the machine from leakage and contamination, making material compatibility and dimensional fit the critical checks.',
    applications: [
      'Routine maintenance, filter changes and leak repairs',
      'Seal replacement during overhauls and shutdowns',
      'Contamination control and lubrication system upgrades',
      'Air intake, fuel and lube oil filtration',
      'Gasket, packing and O-ring replacement programmes',
    ],
    inspection: [
      'Dimensional and material checks against the sample or drawing',
      'Temperature, pressure and media compatibility review',
      'Batch, certificate and packaging verification before dispatch',
      'Sealing surface and lip condition assessment',
      'Filter rating and media construction verification',
    ],
  },
  'piping-fittings': {
    intro:
      'Piping and fittings must match the tube, thread and pressure class of the existing system, so material grade and connection geometry are the primary checks.',
    applications: [
      'Instrument air, fuel gas, lube oil and utility piping work',
      'Tube, union and fitting replacement during maintenance',
      'Small-bore piping upgrades and leak repairs',
      'Sampling, purge and analysis line construction',
      'High-pressure and high-temperature piping maintenance',
    ],
    inspection: [
      'Thread, tube and connection dimension checks',
      'Material grade and pressure-class verification',
      'Documentation and packaging review before shipment',
      'Surface finish and thread condition assessment',
      'Heat-number and certificate review where available',
    ],
  },
};

const GENERIC_CONTEXT: CategoryContext = {
  intro:
    'The part is used in gas turbine and industrial plant systems where dimensional fit, material condition and documented traceability determine reliable service.',
  applications: [
    'Routine maintenance, overhauls and breakdown replacement',
    'Obsolescence and legacy part replacement programmes',
    'Reliability and performance improvement projects',
    'Outage planning and spares provisioning',
    'Like-for-like replacement of discontinued references',
  ],
  inspection: [
    'Dimensional and visual checks against the drawing or sample',
    'Condition and material assessment where the specification requires it',
    'Documentation review before dispatch',
    'Packaging and preservation checks',
    'Traceability review against the purchase record',
  ],
};

/**
 * Category-specific reasoning. These notes are deliberately different from the
 * generic keyword lists: they describe how a part in this family is actually
 * selected, checked and sourced.
 */
interface CategoryDetail {
  fitment: string[];
  lifecycle: string[];
  sourcing: string[];
  vocabulary: string;
}

const CATEGORY_DETAILS: Record<string, CategoryDetail> = {
  'turbine-parts': {
    fitment: [
      'Match the engine model, turbine stage and module before comparing hot-gas-path components.',
      'Cooling-hole geometry, tip clearance and coating condition can distinguish references that look identical in a photograph.',
      'Supersession history matters here because original blades, nozzles and shrouds are often replaced by revised assemblies.',
    ],
    lifecycle: [
      'Thermal cycling drives oxidation, creep and coating loss, so condition is judged against the remaining inspection interval.',
      'A serviceable part is only a like-for-like option when its logged hours, starts and repairs are available.',
      'Outage planning typically fixes the required date before the supply route is chosen.',
    ],
    sourcing: [
      'Long-lead turbine components may need coating, machining or repair capacity reserved ahead of the outage window.',
      'Where a direct replacement is not published, the original serial number and removal record narrow the search considerably.',
    ],
    vocabulary: 'hot gas path, turbine module and stage',
  },
  'compressor-parts': {
    fitment: [
      'Compressor parts are selected by stage, rotor slot, hub geometry and the sealing arrangement around the stage.',
      'Balance grade and runout are as important as outside diameter on rotating compressor components.',
      'Fouling and erosion history should be reviewed before deciding between replacement and refurbishment.',
    ],
    lifecycle: [
      'Loss of compressor efficiency usually appears as a pressure-ratio or flow deviation before a visual failure is obvious.',
      'Refurbished impellers and rotors need dimensional and balance records to be useful for an outage decision.',
      'Seal and bearing interfaces are commonly renewed with the main component rather than separately.',
    ],
    sourcing: [
      'Rotating parts may require balance certification or a dimensional report before they are accepted into stock.',
      'Sending the compressor stage and casing position with the part number avoids look-alike replacements.',
    ],
    vocabulary: 'compressor stage, rotor and diffuser',
  },
  'valves-actuators': {
    fitment: [
      'Confirm pressure class, seat and trim arrangement, actuation signal and fail position before accepting a valve reference.',
      'An actuator can fit the mechanical interface yet still be wrong for the control signal or stroke time.',
      'Flange standards and connection orientation are frequent reasons a replacement cannot be installed.',
    ],
    lifecycle: [
      'Seat leakage, stem packing and slow travel are the usual signs that a valve needs attention.',
      'Pressure-test results and stroke records turn a replacement part into a documented maintenance action.',
      'Control valves may be repaired as a complete assembly when trim availability is limited.',
    ],
    sourcing: [
      'Quote requests should include the medium, design pressure and required test certificate so the offer is comparable.',
      'For actuators, include voltage, signal type and the required fail action alongside the valve part number.',
    ],
    vocabulary: 'valve body, trim and actuator',
  },
  'automation-controls': {
    fitment: [
      'Control hardware must match the rack, backplane, firmware and configuration revision already installed.',
      'A replacement module with the same external label can still be incompatible with the plant logic or licence state.',
      'I/O type, communication protocol and terminal assignment need to be checked before a shutdown window.',
    ],
    lifecycle: [
      'Obsolescence is a common reason a control reference is sourced outside the original maintenance channel.',
      'A configuration backup and documented baseline make a replacement much easier to commission.',
      'ESD handling and transport protection matter even when the part has never been powered.',
    ],
    sourcing: [
      'Include the installed firmware and the last known-good configuration when asking for a replacement card.',
      'Functional test capability and revision traceability are part of the offer, not optional extras.',
    ],
    vocabulary: 'control rack, I/O module and firmware revision',
  },
  instrumentation: {
    fitment: [
      'Instrumentation is selected by measurement range, output signal, connector and the process connection already installed.',
      'Probe length and cable type matter as much as the sensor body on vibration and proximity systems.',
      'Calibration context should match the loop, not just the nominal part description.',
    ],
    lifecycle: [
      'Drift, noisy signal and failed loop checks are typical reasons a sensor is replaced.',
      'A calibration certificate is only useful when it can be tied to the instrument serial number.',
      'Protection systems often require matched channels rather than a single replacement device.',
    ],
    sourcing: [
      'Send the loop number, range and connector photo with the part number to avoid a look-alike substitute.',
      'Ask for calibration and traceability requirements in the enquiry so the offer includes the right paperwork.',
    ],
    vocabulary: 'sensor range, signal and calibration',
  },
  'electrical-motors': {
    fitment: [
      'Motor replacements are checked against frame, mounting, shaft size, enclosure, voltage and duty rating.',
      'A correct horsepower figure alone is not enough when the base, feet or terminal box differ.',
      'Starter and protection settings must suit the replacement motor and its driven equipment.',
    ],
    lifecycle: [
      'Insulation resistance, bearing noise and vibration trend usually indicate whether a motor needs repair or replacement.',
      'Rewind options can be economical when the frame and mounting remain serviceable.',
      'Nameplate condition and cable termination details are needed before an offer is committed.',
    ],
    sourcing: [
      'Include the nameplate, frame and required duty cycle in the enquiry so equivalent options can be compared.',
      'Electrical test records should be requested before a refurbished unit is accepted.',
    ],
    vocabulary: 'motor frame, mounting and electrical rating',
  },
  'mechanical-transmission-bearings': {
    fitment: [
      'Bearing and transmission references are selected by bore, outer diameter, width, fit class and lubrication arrangement.',
      'Preload and housing fit can change the correct part even when the nominal dimensions are the same.',
      'Shaft alignment and coupling condition should be reviewed before blaming a single bearing.',
    ],
    lifecycle: [
      'Temperature rise, vibration signature and lubricant condition often point to the failing interface before seizure.',
      'Runout and balance records matter on rotating transmission components.',
      'A replacement without traceable bearing details gives little confidence for an outage decision.',
    ],
    sourcing: [
      'Send the shaft and housing dimensions with the part number when the original bearing marking is no longer readable.',
      'Ask for lubricant, seal and clearance information as part of the quote rather than after installation.',
    ],
    vocabulary: 'bearing fit, coupling and lubrication',
  },
  'seals-filters': {
    fitment: [
      'Seal and filter selection depends on media compatibility, temperature, pressure and the exact groove or housing size.',
      'A filter that fits the housing may still have the wrong micron rating or collapse pressure.',
      'Seal lip direction and backup arrangement should be confirmed against the removed part.',
    ],
    lifecycle: [
      'Hardening, extrusion and leakage are normal end-of-life indicators for seals in turbine service.',
      'Differential pressure trends are a better filter-change trigger than elapsed time alone.',
      'Batch records are useful when a maintenance procedure requires documented material compatibility.',
    ],
    sourcing: [
      'Include the fluid, operating temperature and pressure in the request so material compatibility can be checked.',
      'For filters, add the housing reference and required rating alongside the published part number.',
    ],
    vocabulary: 'seal material, filter rating and housing',
  },
  'piping-fittings': {
    fitment: [
      'Piping and fittings must match tube outside diameter, thread form,pressure class and material grade.',
      'Small-bore instrumentation lines can use visually similar fittings with completely different pressure ratings.',
      'Thread condition and sealing method should be checked against the existing tube and union.',
    ],
    lifecycle: [
      'Vibration and thermal movement are common causes of small-bore pipe and fitting failures.',
      'A leak in this family is often a sign of wrong material or an incorrect sealing arrangement.',
      'Heat-number traceability can be required on high-temperature or high-pressure lines.',
    ],
    sourcing: [
      'Send the tube size, thread standard and pressure class with the part number before an offer is issued.',
      'Certified material and pressure-test documents should be requested at the quote stage.',
    ],
    vocabulary: 'tube size, thread form and pressure class',
  },
};

const GENERIC_DETAILS: CategoryDetail = {
  fitment: [
    'Confirm the installed reference and interface dimensions before treating two listed parts as interchangeable.',
    'The component class alone is not enough to prove fitment when revisions and supersessions exist.',
    'Compare the removed part, nameplate or drawing with the published number before committing to an outage part.',
  ],
  lifecycle: [
    'Condition, storage history and documentation are the usual deciding factors for legacy turbine references.',
    'Serviceable and refurbished options are only suitable when the maintenance plan accepts them.',
    'A traceable removal record reduces the risk of substituting a visually similar component.',
  ],
  sourcing: [
    'Send the part number with equipment model, quantity and required date so the sourcing route can be selected.',
    'Availability and paperwork are confirmed per part number rather than assumed from the category.',
  ],
  vocabulary: 'part number, interface and documentation',
};

/** Legacy ATS categories map onto the closest technical family. */
const CATEGORY_ALIASES: Record<string, string> = {
  lm2500: 'turbine-parts',
  lm6000: 'turbine-parts',
  lm9000: 'turbine-parts',
  lms100: 'turbine-parts',
  lm500: 'turbine-parts',
  lm1600: 'turbine-parts',
  'lm-series': 'turbine-parts',
  'ge-frame-5-6-7-9': 'turbine-parts',
  'ge-modules': 'turbine-parts',
  siemens: 'turbine-parts',
  alstom: 'turbine-parts',
  ansaldo: 'turbine-parts',
  'solar-turbines': 'turbine-parts',
  combustion: 'turbine-parts',
  'blades-nozzles': 'turbine-parts',
  'fuel-systems': 'valves-actuators',
  'control-systems': 'automation-controls',
  'bearings-seals': 'mechanical-transmission-bearings',
  sensors: 'instrumentation',
  'hot-stock': 'turbine-parts',
  accessories: 'seals-filters',
};

interface BrandDetail {
  line: string;
  check: string;
  paperwork: string;
  vocabulary: string;
}

const BRAND_DETAILS: Record<string, BrandDetail> = {
  ge: {
    line: 'GE references are usually tied to a particular frame, engine model or turbine module, so the part number is only one part of the identification.',
    check: 'Confirm the frame or engine designation and check whether the original number has a published supersession.',
    paperwork: 'For GE-sourced items, include the module, serial or removal record and any coating or material certificate required by your maintenance plan.',
    vocabulary: 'frame, module and revision',
  },
  'ge-aviation': {
    line: 'GE Aviation references are commonly linked to a specific engine model, module and configuration rather than a universal airframe part.',
    check: 'Confirm the engine model, module and index position before comparing two references with similar digits.',
    paperwork: 'Send the engine serial, module position and any airworthiness or traceability document required for acceptance.',
    vocabulary: 'engine model, module and index',
  },
  'ge-power': {
    line: 'GE Power and Frame-machine references are often distinguished by frame size, stage and the revision fitted in the unit.',
    check: 'Verify the frame designation, turbine stage and whether the part is original or a later revision.',
    paperwork: 'Include the unit identifier, stage and any repair or coating record your outage specification calls for.',
    vocabulary: 'frame size, stage and revision',
  },
  siemens: {
    line: 'Siemens turbine references are normally selected against the SGT model, module and the control or mechanical revision installed.',
    check: 'Check the SGT machine type and module before accepting a part that appears to share the same number format.',
    paperwork: 'Provide the machine type, module and required Siemens documentation or test record with the enquiry.',
    vocabulary: 'SGT machine type, module and revision',
  },
  'siemens-energy': {
    line: 'Siemens Energy parts are usually traced through the SGT platform, plant configuration and the current revision of the component.',
    check: 'Match the SGT model, plant unit and installed revision before confirming an interchangeable reference.',
    paperwork: 'Include the plant unit, machine type and any required material or functional test record in the request.',
    vocabulary: 'SGT model, plant unit and revision',
  },
  'rolls-royce': {
    line: 'Rolls-Royce references are commonly module-specific, and the same component family can differ by engine variant and index position.',
    check: 'Confirm the engine variant, module and life-limited status where applicable before quoting.',
    paperwork: 'Send the engine serial, module and any life or release documentation your maintenance procedure requires.',
    vocabulary: 'engine variant, module and index',
  },
  'pratt-whitney': {
    line: 'Pratt & Whitney turbine references are generally tied to an engine model and module configuration rather than a generic description.',
    check: 'Verify the engine model and module, then check the supersession chain for the exact part number.',
    paperwork: 'Include the engine serial, module and required release or traceability paperwork with your request.',
    vocabulary: 'engine model, module and configuration',
  },
  honeywell: {
    line: 'Honeywell control and instrumentation references are frequently configuration-dependent, especially where a legacy system has been upgraded.',
    check: 'Check the system revision, signal type and connector before treating two Honeywell references as equal.',
    paperwork: 'Provide the installed system revision and any calibration or functional test requirement at quote stage.',
    vocabulary: 'system revision, signal and calibration',
  },
  woodward: {
    line: 'Woodward control references are typically associated with a governor, actuator or control platform revision.',
    check: 'Confirm the control platform, actuator interface and calibration context for the installed unit.',
    paperwork: 'Include the controller or actuator serial and any required functional test record in the enquiry.',
    vocabulary: 'control platform, actuator and calibration',
  },
  'bently-nevada': {
    line: 'Bently Nevada monitoring parts are selected by probe, cable and rack configuration as much as by the sensor itself.',
    check: 'Check the monitoring rack, channel type, probe length and cable length before substituting a reference.',
    paperwork: 'Send the rack or loop reference and any calibration record required by your monitoring procedure.',
    vocabulary: 'rack, channel and probe configuration',
  },
  solar: {
    line: 'Solar Turbines references are often grouped by engine or compressor package, so the package configuration helps identify the correct part.',
    check: 'Confirm the Solar engine or compressor model and the installed package revision before quoting.',
    paperwork: 'Include the package and engine serial with any test or material certificate required for the part.',
    vocabulary: 'engine package and revision',
  },
  'solar-turbines': {
    line: 'Solar Turbines references are often grouped by engine or compressor package, so the package configuration helps identify the correct part.',
    check: 'Confirm the Solar engine or compressor model and the installed package revision before quoting.',
    paperwork: 'Include the package and engine serial with any test or material certificate required for the part.',
    vocabulary: 'engine package and revision',
  },
  alstom: {
    line: 'Alstom legacy turbine references can have several revision levels and supersessions, particularly on Frame and steam-turbine platforms.',
    check: 'Confirm the original machine, module and installed revision before relying on the description alone.',
    paperwork: 'Provide the unit identifier, module and drawing or removal record when the part number is incomplete.',
    vocabulary: 'machine, module and revision',
  },
  ansaldo: {
    line: 'Ansaldo turbine references are commonly linked to a specific plant unit and turbine section rather than a universal spare.',
    check: 'Verify the plant unit, turbine section and installed revision before accepting a replacement.',
    paperwork: 'Include the unit and section reference plus any drawing or material certificate required by the plant.',
    vocabulary: 'plant unit, section and revision',
  },
  abb: {
    line: 'ABB control and electrical references are often revision-dependent and may belong to a specific drive or protection platform.',
    check: 'Confirm the platform, firmware or hardware revision and the signal interface before substitution.',
    paperwork: 'Send the platform revision and any functional test or configuration record needed for acceptance.',
    vocabulary: 'platform, revision and interface',
  },
};

function brandDetail(manufacturer: string): BrandDetail {
  const key = brandSlugValue(manufacturer);
  const exact = BRAND_DETAILS[key];
  if (exact) return exact;
  return {
    line: `${manufacturer} references are identified through the published part number and the configuration of the installed equipment.`,
    check: `Confirm the ${manufacturer} reference against the nameplate, drawing or removal record before accepting a substitute.`,
    paperwork: `Include the ${manufacturer} part number, equipment identifier and any certificate required by your maintenance procedure.`,
    vocabulary: 'part number, configuration and documentation',
  };
}

/** A factual technical detail extracted from the source record. */
export interface ProductAttribute {
  label: string;
  value: string;
}

export interface ProductSection {
  id: string;
  eyebrow: string;
  title: string;
  paragraphs: string[];
  points?: string[];
  tone: 'light' | 'accent' | 'dark';
}

export interface ProductContent {
  overview: string[];
  applications: string[];
  inspection: string[];
  metaDescription: string;
  attributes: ProductAttribute[];
  /** Short component label from the original products record, if present. */
  recordLabel?: string;
  /** Longer original description, preserved verbatim (whitespace-normalised). */
  recordDescription?: string;
  /** Factual note about the shape of the part number. */
  partProfile: string;
  /** Deterministic layout variant for this exact part number. */
  variant: number;
  /** Brand- and category-specific sections in this page's own order. */
  sections: ProductSection[];
  /** One-line brand and category context used in the quote panel. */
  brandLine: string;
  categoryLine: string;
}

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickIndex(seed: string, length: number): number {
  return hash(seed) % length;
}

function rotate<T>(items: T[], seed: string, count: number): T[] {
  if (items.length === 0) return [];
  const start = pickIndex(seed, items.length);
  const result: T[] = [];
  for (let i = 0; i < Math.min(count, items.length); i += 1) {
    result.push(items[(start + i) % items.length]);
  }
  return result;
}

function normalise(value: string): string {
  return value
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanValue(value: string, max = 90): string {
  const text = normalise(value)
    .replace(
      /^(?:STANDARD|SPECIFICATION|SPEC|MATERIAL|MATL|SIZE|MODEL|MOD|APPLICATION|MAKE|MANUFACTURER|MANUFACTURE|QTY|DWG|DRAWING)\s*[:#/]\s*/i,
      ''
    )
    .replace(/^[\s:;#/|,.-]+/, '')
    .replace(/[\s;|,.-]+$/, '');

  if (!text) return '';
  if (text.length <= max) return text;

  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max).trim()}…`;
}

/**
 * Taxonomy type names are mostly plural ("Filters & Elements", "Control
 * Valves"). Use a range phrase so the copy never says "a filters & elements".
 */
function typePhrase(type: string): string {
  const value = type.trim().toLowerCase();
  if (!value) return 'the product range';
  return `the ${value} range`;
}

function firstMatch(source: string, patterns: RegExp[]): string {
  for (const pattern of patterns) {
    const match = pattern.exec(source);
    if (match && match[1]) {
      const value = cleanValue(match[1]);
      if (value) return value;
    }
  }
  return '';
}

const DIMENSION_PATTERN =
  /\b\d+(?:[.,]\d+)?\s*(?:MM|CM|IN|INCH|")?\s*[X×]\s*\d+(?:[.,]\d+)?\s*(?:MM|CM|IN|INCH|")?(?:\s*[X×]\s*\d+(?:[.,]\d+)?\s*(?:MM|CM|IN|INCH|")?)?/i;

const FIELD_PATTERNS: Array<{
  label: string;
  patterns: RegExp[];
  max?: number;
}> = [
  {
    label: 'Size',
    patterns: [/\bSIZE\s*[:#]?\s*([^;|]{2,50})/i],
    max: 50,
  },
  {
    label: 'Material',
    patterns: [/\b(?:MATERIAL|MATL)\s*[:#]?\s*([^;|]{2,70})/i],
    max: 70,
  },
  {
    label: 'Model',
    patterns: [/\b(?:MODEL|MOD\.?)\s*[:#]?\s*([A-Z0-9][A-Z0-9./() -]{1,40})/i],
    max: 40,
  },
  {
    label: 'Specification',
    patterns: [
      /\b(?:STANDARD|SPECIFICATION|SPEC)\s*[:#/]?\s*([^;|]{2,80})/i,
    ],
    max: 80,
  },
  {
    label: 'Application',
    patterns: [/\bAPPLICATION\s*[:#]?\s*([^;|]{2,90})/i],
    max: 90,
  },
  {
    label: 'Make',
    patterns: [/\b(?:MAKE|MANUFACTURER|MANUFACTURE)\s*[:#/]?\s*([^;|]{2,60})/i],
    max: 60,
  },
  {
    label: 'Drawing',
    patterns: [/\b(?:DWG|DRAWING)\s*[:#]?\s*([A-Z0-9][A-Z0-9./ -]{1,40})/i],
    max: 40,
  },
  {
    label: 'Quantity',
    patterns: [/\bQTY\s*[:=#]?\s*(\d{1,6})/i],
    max: 12,
  },
  {
    label: 'Rating',
    patterns: [/\b(\d[\d.,/]*\s*(?:V(?:DC|AC)?|AMPS?|A|HP|KW|PSI|BAR|RPM|HZ|°C|°F))\b/i],
    max: 40,
  },
  {
    label: 'Weight',
    patterns: [/\b(\d+(?:\.\d+)?\s*(?:KG|LBS?|LB))\b/i],
    max: 20,
  },
];

function extractAttributes(product: Product): ProductAttribute[] {
  const source = normalise(
    `${product.displayTitle || product.shortDescription || ''} ; ${product.keywords || ''}`
  );

  const attributes: ProductAttribute[] = [];
  const seen = new Set<string>();

  const push = (label: string, value: string) => {
    const clean = cleanValue(value);
    if (!clean || clean.length < 2) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    if (key === product.partNumber.toLowerCase()) return;
    if (/spare part|request a quote|ago aviation/i.test(clean)) return;
    seen.add(key);
    attributes.push({ label, value: clean });
  };

  const dimension = DIMENSION_PATTERN.exec(source);
  if (dimension) push('Dimensions', dimension[0]);

  for (const field of FIELD_PATTERNS) {
    if (attributes.length >= 7) break;
    const value = firstMatch(source, field.patterns);
    if (!value) continue;
    if (field.label === 'Size' && dimension && value.includes(dimension[0])) continue;
    push(field.label, value);
  }

  const reference = firstMatch(source, [
    /\b(?:P\/?N|PART\s*(?:NO\.?|NUMBER)|REF(?:ERENCE)?)\s*[:#]?\s*([A-Z0-9][A-Z0-9./-]{2,})/i,
  ]);
  if (reference && reference.toUpperCase() !== product.partNumber.toUpperCase()) {
    push('Cross-reference', reference);
  }

  return attributes.slice(0, 7);
}

function partProfile(partNumber: string): string {
  const value = partNumber.trim();
  const numeric = /^\d+$/.test(value);
  const alphanumeric = /^[A-Z0-9-]+$/i.test(value);
  const groups = value.split('-').filter(Boolean).length;

  const shape = numeric
    ? 'an all-numeric reference'
    : alphanumeric
      ? 'an alphanumeric reference'
      : 'a mixed-format reference';

  const grouping =
    groups > 1 ? ` arranged in ${groups} hyphen-separated groups` : '';

  return `${value} is ${shape} of ${value.length} characters${grouping}.`;
}

const OPENERS: Array<
  (brand: string, part: string, type: string, label?: string) => string
> = [
  (brand, part, type, label) =>
    `${brand} ${part} is listed by AeroTurbineSpare under ${typePhrase(type)}${label ? `, with the component description “${label}”` : ''}.`,
  (brand, part, type, label) =>
    `AeroTurbineSpare lists the ${brand} ${part} under ${typePhrase(type)}${label ? `, recorded as “${label}”` : ''}.`,
  (brand, part, type, label) =>
    `The ${brand} ${part} appears in the AeroTurbineSpare product range under ${typePhrase(type)}${label ? `, with the source record reading “${label}”` : ''}.`,
  (brand, part, type, label) =>
    `Part number ${part} from ${brand} sits under ${typePhrase(type)}${label ? ` and is described in the source record as “${label}”` : ''}.`,
  (brand, part, type, label) =>
    `This page covers the ${brand} ${part}, listed under ${typePhrase(type)}${label ? ` with the note “${label}”` : ''}, and supplied on quotation by AeroTurbineSpare.`,
  (brand, part, type, label) =>
    `${brand} ${part} is held in the AeroTurbineSpare sourcing range under ${typePhrase(type)}${label ? ` with the component label “${label}”` : ''}.`,
  (brand, part, type, label) =>
    `AeroTurbineSpare lists ${brand} ${part} under ${typePhrase(type)}${label ? `, originally recorded as “${label}”` : ''}, for industrial and gas turbine applications.`,
  (brand, part, type, label) =>
    `The reference ${part} from ${brand} belongs to ${typePhrase(type)}${label ? ` and is listed in our records as “${label}”` : ''}.`,
  (brand, part, type, label) =>
    `${brand} ${part} is recorded under ${typePhrase(type)} in the AeroTurbineSpare product range${label ? `; the source description is “${label}”` : ''}.`,
  (brand, part, type, label) =>
    `Listed by AeroTurbineSpare, ${brand} ${part} sits under ${typePhrase(type)}${label ? ` under the label “${label}”` : ''}.`,
  (brand, part, type, label) =>
    `${brand} ${part} is part of ${typePhrase(type)}${label ? ` under the label “${label}”` : ''} and is quoted against the exact part number.`,
  (brand, part, type, label) =>
    `The ${brand} ${part} record falls under ${typePhrase(type)}${label ? ` with the note “${label}”` : ''}, available through AeroTurbineSpare on request.`,
];

const RECORD_LEADS: Array<(brand: string, part: string) => string> = [
  (brand, part) =>
    `The product record for ${part} preserves the wording supplied with the ${brand} reference rather than replacing it with generic marketing text.`,
  (brand, part) =>
    `Everything shown for ${part} is taken from the ${brand} product row; no dimensions, materials or ratings have been added by AeroTurbineSpare.`,
  (brand, part) =>
    `The source entry for ${part} is kept intact below so engineers can compare it with the drawing, nameplate or removal record.`,
  (brand, part) =>
    `This ${brand} entry is short in the source data, which is normal for legacy turbine product lists; the part number remains the primary identifier.`,
  (brand, part) =>
    `For ${part}, the original product text is the authoritative description available to us, and it is reproduced without embellishment.`,
  (brand, part) =>
    `The ${brand} record is intentionally factual: it tells you what the product record states and leaves fitment confirmation to the quotation stage.`,
];

const EMPTY_RECORD_NOTES: Array<(type: string, part: string) => string> = [
  (type, part) =>
    `No dimensional, material or rating data is held for ${part} beyond the component type, so the configuration is confirmed against the installed unit before an offer is made.`,
  (type, part) =>
    `The source row for ${part} does not include a technical specification. Our team therefore verifies the item by part number, nameplate or sample before quoting.`,
  (type, part) =>
    `${part} is recorded by part number and component type only. Where a drawing or datasheet exists, it is requested from the manufacturer or matched against your removal record.`,
  (type, part) =>
    `Because the legacy product data carries no additional data for ${part}, the enquiry is checked against the existing item rather than assumed from a similar-looking listing.`,
  (type, part) =>
    `The item is listed without a published specification for ${part}; condition, configuration and documentation are therefore confirmed case by case.`,
  (type, part) =>
    `Only the part number and component class are available for ${part}. That is enough to start a trace, but not enough to promise a fit without verification.`,
];

const CONTEXT_LEADS: Array<(type: string) => string> = [
  (type) =>
    `In service, components in ${typePhrase(type)} are selected by interface dimensions, operating environment and the documentation the plant requires, not by appearance alone.`,
  (type) =>
    `Replacement decisions in ${typePhrase(type)} usually start with the installed reference, the overhaul scope and the lead time available before the next outage.`,
  (type) =>
    `The useful comparison for a part in ${typePhrase(type)} is the original specification: mounting, connections, material and any certification called for by the plant.`,
  (type) =>
    `Because this part belongs to ${typePhrase(type)}, the quotation is built around the exact reference, the required condition and the paperwork needed for acceptance.`,
  (type) =>
    `A part in ${typePhrase(type)} that looks similar can still differ at the interface, so the part number and source record are checked before anything is offered.`,
  (type) =>
    `Legacy references in ${typePhrase(type)} often pass through several supersessions; the original number is the anchor for tracing the correct replacement.`,
];

const CLOSERS: Array<(brand: string, part: string) => string> = [
  (brand, part) =>
    `Send the ${brand} ${part} reference, quantity and destination to AeroTurbineSpare and the team will confirm availability, condition options and lead time.`,
  (brand, part) =>
    `For a quotation on ${brand} ${part}, include the quantity, required condition and any documentation or certification your plant needs.`,
  (brand, part) =>
    `Quote ${part} in your enquiry so the ${brand} configuration, condition and paperwork can be checked before pricing is confirmed.`,
  (brand, part) =>
    `AeroTurbineSpare can cross-reference superseded ${brand} numbers where records allow; start with ${part} and the application details.`,
  (brand, part) =>
    `Availability for ${part} is confirmed on request, together with new, refurbished or as-removed options where those are suitable.`,
  (brand, part) =>
    `To progress ${brand} ${part}, send the part number, quantity, destination and any drawing or nameplate photo you already hold.`,
  (brand, part) =>
    `The next step is a part-number check: send ${part} with the installed configuration and our sourcing team will respond with options.`,
  (brand, part) =>
    `Enquiries for ${brand} ${part} are handled individually, so the offer reflects the unit and the documentation you require.`,
  (brand, part) =>
    `If ${part} has been superseded, include the old and new references and we will trace the ${brand} record as far as the available data allows.`,
  (brand, part) =>
    `Request a quote for ${brand} ${part} with your required delivery window, and the team will confirm what can be committed.`,
  (brand, part) =>
    `Use the enquiry form or email the ${part} reference directly; no online price is shown because condition and documentation change the offer.`,
  (brand, part) =>
    `AeroTurbineSpare supplies worldwide against confirmed part numbers, so include ${part}, the quantity and the destination port or site.`,
];

const META_TEMPLATES: Array<
  (brand: string, part: string, type: string, category: string, detail: string) => string
> = [
  (brand, part, type, category, detail) =>
    `${brand} ${part}: ${type.toLowerCase()} in the ${category} range.${detail} Request a verified quote from AeroTurbineSpare.`,
  (brand, part, type, category, detail) =>
    `Part ${part} from ${brand}, ${type.toLowerCase()}.${detail} AeroTurbineSpare confirms condition, configuration and documentation on quotation.`,
  (brand, part, type, category, detail) =>
    `Looking for ${brand} ${part}?${detail} ${type} listed under ${category}; send your quantity and destination for a quote.`,
  (brand, part, type, category, detail) =>
    `${brand} ${part} ${type.toLowerCase()} record.${detail} Enquire with AeroTurbineSpare for availability, condition options and lead time.`,
  (brand, part, type, category, detail) =>
    `${part} (${brand}) is listed as ${type.toLowerCase()}.${detail} Request pricing and documentation from AeroTurbineSpare.`,
  (brand, part, type, category, detail) =>
    `AeroTurbineSpare supplies ${brand} ${part}, ${type.toLowerCase()} for ${category}.${detail} Quote against the exact part number.`,
  (brand, part, type, category, detail) =>
    `${brand} ${part}: ${type.toLowerCase()} reference with source description.${detail} Ask AeroTurbineSpare for availability and condition.`,
  (brand, part, type, category, detail) =>
    `Enquire about ${brand} ${part} (${type.toLowerCase()}).${detail} AeroTurbineSpare handles verification, condition and worldwide delivery.`,
];

function truncateMeta(value: string): string {
  const text = normalise(value);
  if (text.length <= 158) return text;
  const cut = text.slice(0, 155);
  const space = cut.lastIndexOf(' ');
  return `${cut.slice(0, space > 100 ? space : 155).trim()}…`;
}

/**
 * There are eight distinct section shapes. Each part number selects a different
 * subset and order from its own hash, so neighbouring rows in the same brand /
 * category do not repeat the same page structure or wording.
 */
const SECTION_ORDERS: string[][] = [
  ['source', 'identity', 'fitment', 'service', 'inspection', 'sourcing', 'nearest'],
  ['source', 'brand', 'fitment', 'nearest', 'service', 'documents', 'sourcing'],
  ['identity', 'source', 'service', 'brand', 'inspection', 'nearest', 'sourcing'],
  ['source', 'fitment', 'documents', 'nearest', 'brand', 'service', 'inspection'],
  ['brand', 'source', 'identity', 'inspection', 'nearest', 'fitment', 'sourcing'],
  ['source', 'service', 'nearest', 'documents', 'fitment', 'inspection', 'brand'],
  ['identity', 'fitment', 'source', 'sourcing', 'brand', 'nearest', 'inspection'],
  ['source', 'nearest', 'inspection', 'brand', 'service', 'documents', 'fitment'],
];

function sectionTitle(
  id: string,
  brand: string,
  part: string,
  type: string,
  variant: number,
): { eyebrow: string; title: string } {
  const titles: Record<string, string[]> = {
    source: [
      `${brand} ${part} source record`,
      `What the ${part} record actually says`,
      `Original listing for ${brand} ${part}`,
    ],
    identity: [
      `How ${part} is identified`,
      `Reference profile for ${brand} ${part}`,
      `Reading the ${part} part number`,
    ],
    fitment: [
      `Fitment notes for ${part}`,
      `Before you match ${brand} ${part}`,
      `Interface checks on ${part}`,
    ],
    brand: [
      `${brand} reference context`,
      `How ${brand} identifies ${part}`,
      `${brand} configuration notes for ${part}`,
    ],
    service: [
      `Where ${part} is used`,
      `Service context for ${part}`,
      `${type} duties for ${brand} ${part}`,
    ],
    inspection: [
      `Checks before ${part} is dispatched`,
      `Condition checks on ${part}`,
      `Verifying ${brand} ${part} before shipment`,
    ],
    sourcing: [
      `Sourcing ${part} for an outage`,
      `How ${brand} ${part} is quoted`,
      `Lead-time factors for ${part}`,
    ],
    documents: [
      `Paperwork to quote with ${part}`,
      `Documentation for ${brand} ${part}`,
      `What to send with your ${part} enquiry`,
    ],
    nearest: [
      `Nearest listed references to ${part}`,
      `Related ${brand} part numbers`,
      `Parts beside ${part} in the range`,
    ],
  };
  const options = titles[id] || ['Product details'];
  const index = (variant + hash(id)) % options.length;
  const eyebrows: Record<string, string> = {
    source: 'Source record',
    identity: 'Reference identity',
    fitment: 'Fitment',
    brand: `${brand} context`,
    service: 'Service use',
    inspection: 'Verification',
    sourcing: 'Sourcing',
    documents: 'Documentation',
    nearest: 'Related references',
  };
  return { eyebrow: eyebrows[id] || 'Details', title: options[index] };
}

export function buildProductContent(product: Product, related: Product[] = []): ProductContent {
  const categorySlug = product.categorySlug || product.category || 'turbine-parts';
  const type = product.type || 'Gas Turbine Parts';
  const typeSlug = product.typeSlug || 'general';
  const detailSlug = CATEGORY_ALIASES[categorySlug] || categorySlug;
  const context = CATEGORY_CONTEXT[detailSlug] || GENERIC_CONTEXT;
  const categoryDetail = CATEGORY_DETAILS[detailSlug] || GENERIC_DETAILS;
  const brandContext = brandDetail(product.manufacturer);
  const seed = `${product.partNumber}|${product.manufacturer}|${categorySlug}|${typeSlug}`;
  const variant = hash(`${seed}|layout`) % SECTION_ORDERS.length;
  const brand = product.manufacturer;
  const part = product.partNumber;

  const source = normalise(product.description || '');
  const recordDescription =
    source.length >= 20 ? cleanValue(source, 640) : undefined;
  const firstClause = source.split(/[.;|]/)[0]?.trim() || '';
  const recordLabel =
    firstClause.length >= 3 && firstClause.length <= 90
      ? firstClause
      : source.length >= 3 && source.length <= 90
        ? source
        : undefined;

  const attributes = extractAttributes(product);

  const opener = OPENERS[pickIndex(`${seed}|open`, OPENERS.length)](
    product.manufacturer,
    product.partNumber,
    type,
    recordLabel
  );

  const recordLead =
    RECORD_LEADS[pickIndex(`${seed}|lead`, RECORD_LEADS.length)](
      product.manufacturer,
      product.partNumber
    );

  const attributeParagraph =
    attributes.length > 0
      ? `${recordLead} Recorded details: ${attributes
          .map((item) => `${item.label.toLowerCase()} ${item.value}`)
          .join('; ')}.`
      : `${recordLead} ${
          EMPTY_RECORD_NOTES[
            pickIndex(`${seed}|empty`, EMPTY_RECORD_NOTES.length)
          ](type, product.partNumber)
        }`;

  const contextParagraph = `${context.intro} ${
    CONTEXT_LEADS[pickIndex(`${seed}|context`, CONTEXT_LEADS.length)](
      type
    )
  }`;

  const closer = CLOSERS[pickIndex(`${seed}|close`, CLOSERS.length)](
    product.manufacturer,
    product.partNumber
  );

  const overview = [opener, attributeParagraph, contextParagraph, closer];

  const applications = [
    ...rotate(context.applications, `${seed}|apps`, 3),
    `Existing ${product.manufacturer} installations that reference part number ${product.partNumber}`,
  ];

  const inspection = [
    ...rotate(context.inspection, `${seed}|inspect`, 3),
    `Final part-number and quantity check on ${product.partNumber} before dispatch`,
  ];

  const detail =
    attributes.length > 0
      ? ` Recorded ${attributes[0].label.toLowerCase()}: ${attributes[0].value}.`
      : recordLabel
        ? ` Source record: ${recordLabel}.`
        : '';

  const metaDescription = truncateMeta(
    META_TEMPLATES[pickIndex(`${seed}|meta`, META_TEMPLATES.length)](
      product.manufacturer,
      product.partNumber,
      type,
      product.category,
      detail
    )
  );

  const relatedParts = [
    ...new Set(related.map((item) => item.partNumber).filter((value) => value !== part)),
  ].slice(0, 6);
  const profile = partProfile(part);
  const titleContext = (id: string) => sectionTitle(id, brand, part, type, variant);

  const sectionsById = new Map<string, ProductSection>();
  const addSection = (
    id: string,
    paragraphs: string[],
    points: string[] = [],
    tone: ProductSection['tone'] = 'light',
  ) => {
    const { eyebrow, title } = titleContext(id);
    sectionsById.set(id, { id, eyebrow, title, paragraphs, points, tone });
  };

  addSection(
    'source',
    [
      opener,
      recordDescription
        ? `The longer source wording for ${part} is: “${recordDescription}”`
        : attributeParagraph,
    ],
    attributes.length
      ? attributes.map((item) => `${item.label}: ${item.value}`)
      : [profile, `Classified as ${type} under ${categorySlug}`],
    'accent',
  );
  addSection(
    'identity',
    [
      profile,
      `${brand} ${part} is listed at /products/${product.slug || product.id} under ${type}; that path is the stable reference for this exact record.`,
      `The component label held with the record is ${recordLabel ? `“${recordLabel}”` : 'not separately published'}, so the part number remains the primary identifier.`,
    ],
    [`Brand: ${brand}`, `Category: ${categorySlug}`, `Type: ${type}`],
  );
  addSection(
    'fitment',
    [
      `${categoryDetail.fitment[0]} For ${brand} ${part}, that check starts with the part number printed on the removed component or its paperwork.`,
      `${categoryDetail.fitment[1]} ${categoryDetail.fitment[2]}`,
      `If your installed reference differs from ${part}, send both numbers: the supersession path is checked before any equivalent is offered.`,
    ],
    [...rotate(categoryDetail.fitment, `${seed}|fit`, 3), `Confirm the ${brand} ${part} interface before ordering`],
  );
  addSection(
    'brand',
    [
      `${brandContext.line} The listing here is ${brand} ${part}, classified in the ${categoryDetail.vocabulary} group.`,
      `${brandContext.check} That is the difference between a part that merely looks right and the correct ${part}.`,
      brandContext.paperwork,
    ],
    [`${brand} vocabulary: ${brandContext.vocabulary}`, `Reference: ${part}`],
    'dark',
  );
  addSection(
    'service',
    [
      `${context.intro} For ${brand} ${part}, the practical question is where the installed unit sits in its maintenance cycle.`,
      contextParagraph,
    ],
    [
      ...rotate(context.applications, `${seed}|apps`, 3),
      `Existing ${brand} installations that reference ${part}`,
    ],
  );
  addSection(
    'inspection',
    [
      `${categoryDetail.lifecycle[pickIndex(`${seed}|life`, categoryDetail.lifecycle.length)]} This is applied to ${part} before an offer is made.`,
      `${categoryDetail.lifecycle[(pickIndex(`${seed}|life2`, categoryDetail.lifecycle.length) + 1) % categoryDetail.lifecycle.length]}`,
    ],
    [
      ...rotate(context.inspection, `${seed}|inspect`, 3),
      `Final part-number and quantity check on ${part} before dispatch`,
    ],
  );
  addSection(
    'sourcing',
    [
      `${categoryDetail.sourcing[0]} For ${brand} ${part}, availability, condition and paperwork are confirmed together rather than priced as a generic line item.`,
      closer,
    ],
    [
      categoryDetail.sourcing[1],
      `State the quantity and needed-by date with ${part}`,
    ],
    'accent',
  );
  addSection(
    'documents',
    [
      `${brandContext.paperwork} Quote request ${part} with the equipment identifier so the response covers the correct configuration.`,
      `Include the required condition and any certificate name from your maintenance plan; the ${type} record for ${part} is checked against those documents before dispatch.`,
    ],
    [
      `Part number ${part}`,
      `Brand ${brand}`,
      'Equipment model and serial',
      'Quantity, condition and destination',
    ],
  );
  addSection(
    'nearest',
    [
      relatedParts.length
        ? `${part} sits beside ${relatedParts.join(', ')} in the published range. Those references share the ${categoryDetail.vocabulary} context, but each is still checked on its own part number.`
        : `${part} has no close sibling in the current range, so the exact reference is checked directly against your removal record.`,
      `Use the ${brand} ${part} number as the anchor when comparing these listings; similar-looking entries in ${type} are not assumed to be interchangeable.`,
    ],
    relatedParts,
  );

  // One accidental typo in a context string must never break the whole page.
  const sections = SECTION_ORDERS[variant]
    .slice(0, 6 + (variant % 2))
    .map((id) => sectionsById.get(id))
    .filter((section): section is ProductSection => Boolean(section));

  return {
    overview,
    applications,
    inspection,
    metaDescription,
    attributes,
    recordLabel,
    recordDescription,
    partProfile: profile,
    variant,
    sections,
    brandLine: `${brandContext.vocabulary} is the context used to check ${brand} ${part}.`,
    categoryLine: `${categoryDetail.vocabulary} is the practical context for ${type}.`,
  };
}
