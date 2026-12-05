/**
 * Server-safe constants for category groups.
 *
 * These live outside the 'use client' explorer on purpose: exports from a client
 * module are only references on the server, so plain constants imported from there
 * would not work in a Server Component.
 */

export const GROUP_ORDER: string[] = [
  'Aero-Derivative Gas Turbines',
  'Heavy-Duty Gas Turbines',
  'Turbine Hot Gas Path',
  'Control & Monitoring',
  'Rotating & Support Components',
  'Power Generation & Auxiliary',
  'Procurement Services',
  'Aviation Test Equipment',
  'Turbine Spare Parts',
];

export const GROUP_DESCRIPTIONS: Record<string, string> = {
  'Aero-Derivative Gas Turbines':
    'LM2500, LM6000, LM9000, LMS100 and other aero-derivative platform components',
  'Heavy-Duty Gas Turbines': 'GE Frame, Siemens, and heavy-duty industrial turbine hardware',
  'Turbine Hot Gas Path': 'Blades, nozzles, combustion liners, and hot-section components',
  'Control & Monitoring':
    'Mark VIe, PLC systems, sensors, actuators, and control hardware',
  'Rotating & Support Components':
    'Bearings, seals, shafts, couplings, and rotating element assemblies',
  'Power Generation & Auxiliary':
    'Generators, transformers, lube oil systems, and balance-of-plant',
  'Procurement Services': 'Sourcing, kitting, AOG support, and global logistics solutions',
  'Aviation Test Equipment':
    'Test stands, calibration tools, and aviation maintenance equipment',
  'Turbine Spare Parts':
    'Turbine, compressor, valve, instrumentation, motor, bearing, seal and fitting spares for turbine plants',
};

/** Known groups first (in display order), then any new group alphabetically. */
export function orderGroups(present: string[]): string[] {
  const unique = [...new Set(present)];
  const known = GROUP_ORDER.filter((g) => unique.includes(g));
  const extra = unique.filter((g) => !GROUP_ORDER.includes(g)).sort();
  return [...known, ...extra];
}

export function groupSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
