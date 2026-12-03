import { Suspense } from 'react';
import PartsCompareClient from './PartsCompareClient';

export const metadata = {
  title: 'Compare Parts',
  description:
    'Compare turbine and industrial spare parts side by side by condition, availability and documentation before requesting a quote.',
};

export default function PartsComparePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-sm text-slate-500">Loading comparison…</p>
        </div>
      }
    >
      <PartsCompareClient />
    </Suspense>
  );
}
