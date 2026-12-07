import { DeviceMobile, WarningCircle, CheckCircle } from '@phosphor-icons/react';
import { Section, RiskBadge } from './ui.jsx';
import { time, maskPhone } from '../lib/format.js';

// Styled like a review list: name + score chip, meta line, then ± bullet lines.
export default function AlertFeed({ alerts }) {
  return (
    <Section title="Driver alerts sent" right={<span className="text-sm text-gray-400">{alerts.length} recent</span>}>
      {alerts.length === 0 ? (
        <div className="card p-8 text-center text-sm text-gray-400">No alerts yet. Drivers are notified when risk reaches High.</div>
      ) : (
        <ul className="space-y-3">
          {alerts.slice(0, 8).map((a) => (
            <li key={a.alertId} className="card p-4">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-ink">{a.driverName ?? a.vehicleId}</span>
                <RiskBadge level={a.level} score={a.score} />
              </div>
              <p className="flex flex-wrap items-center text-xs text-gray-400">{a.vehicleId} · {time(a.ts)} ·<span className="inline-flex items-center gap-1 pl-1"><DeviceMobile size={13} />{a.channel.toUpperCase()} {maskPhone(a.driverPhone)}</span></p>
              <p className="mt-2 flex items-start gap-2 text-[15px] text-gray-800"><WarningCircle size={18} weight="fill" className="mt-0.5 shrink-0 text-red-600" />{a.title}</p>
              {a.actions.slice(0, 3).map((x, i) => <p key={i} className="mt-1 flex items-start gap-2 text-[15px] text-gray-800"><CheckCircle size={18} weight="fill" className="mt-0.5 shrink-0 text-green-600" />{x}</p>)}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
