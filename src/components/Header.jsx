import { CloudLightning } from '@phosphor-icons/react';
import { ago } from '../lib/format.js';

export default function Header({ state, now }) {
  const last = state?.updatedAt;
  const stale = last && now - Date.parse(last) > 30000;
  const p = state?.pipeline ?? {};
  return (
    <header className="sticky top-0 z-[1100] bg-white shadow-[0_2px_12px_rgba(17,24,39,.06)]">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-ink"><CloudLightning size={24} weight="fill" /></div>
          <div>
            <h1 className="text-xl font-black leading-tight tracking-tight text-ink">Cold-Chain Weather Guard</h1>
            <p className="text-xs text-gray-500">Weather × telemetry × cargo risk · powered by Condense</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {p.version && (
            <span className="rounded-xl bg-gray-100 px-3 py-1.5 text-gray-700">
              Transform <b>v{p.version}</b> · Rules <b>v{p.ruleSet}</b>
            </span>
          )}
          <span className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 font-medium ${!last ? 'bg-gray-100 text-gray-500' : stale ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700'}`}>
            <span className={`h-2 w-2 rounded-full ${!last ? 'bg-gray-400' : stale ? 'bg-amber-500' : 'animate-pulse bg-green-500'}`} />
            {!last ? 'Waiting for pipeline' : stale ? `Stale · ${ago(last, now)}` : `Live · ${ago(last, now)}`}
          </span>
        </div>
      </div>
    </header>
  );
}
