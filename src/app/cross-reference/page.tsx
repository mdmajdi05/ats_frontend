import { Suspense } from 'react';
import CrossReferenceClient from './CrossReferenceClient';

export const metadata = {
  title: 'Cross-Reference Search',
  description:
    'Search interchangeable turbine and industrial spare parts by part number, NSN or CAGE code across 55,020 listed references.',
};

export default function CrossReferencePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-sm text-slate-500">Loading cross-reference search…</p>
        </div>
      }
    >
      <CrossReferenceClient />
    </Suspense>
  );
}
