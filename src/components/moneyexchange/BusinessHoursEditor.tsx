import React from 'react';
import { Clock, Copy } from 'lucide-react';
import { DayBusinessHours } from '../../types';
import { getExchangeOpenStatus } from '../../utils/exchangeRates';

interface BusinessHoursEditorProps {
  value: DayBusinessHours[];
  onChange: (next: DayBusinessHours[]) => void;
  title?: string;
  compact?: boolean;
}

export const BusinessHoursEditor: React.FC<BusinessHoursEditorProps> = ({
  value,
  onChange,
  title = 'Business Hours (Full Week)',
  compact = false,
}) => {
  const openStatus = getExchangeOpenStatus(value);

  const handleUpdateDay = (index: number, patch: Partial<DayBusinessHours>) => {
    const next = value.map((item, idx) => (idx === index ? { ...item, ...patch } : item));
    onChange(next);
  };

  const handleApplyMondayToAll = () => {
    const monday = value[0];
    if (!monday) return;
    onChange(
      value.map(item => ({
        ...item,
        open: monday.open,
        close: monday.close,
        closed: monday.closed,
      }))
    );
  };

  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-slate-50/80 ${
        compact ? 'p-3 space-y-2.5' : 'p-3.5 sm:p-4 space-y-3'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-[#0E2566] text-white shrink-0">
            <Clock className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="text-xs font-extrabold text-[#0E2566] leading-tight">{title}</p>
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase border ${
                  openStatus.isOpen
                    ? 'bg-[#1FA36B]/15 text-[#1FA36B] border-[#1FA36B]/30'
                    : 'bg-rose-50 text-rose-600 border-rose-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    openStatus.isOpen ? 'bg-[#1FA36B]' : 'bg-rose-500'
                  }`}
                />
                {openStatus.label}
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
              During working hours shows <strong>Open</strong>, otherwise <strong>Closed</strong> ({openStatus.detail})
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleApplyMondayToAll}
          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-blue-50 border border-slate-200 hover:border-[#1B3FA0]/40 text-[11px] font-bold text-[#1B3FA0] inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
          title="Copy Monday opening and closing hours to all 7 days"
        >
          <Copy className="w-3 h-3" />
          Copy Mon to All
        </button>
      </div>

      <div className="space-y-1.5">
        {value.map((row, idx) => (
          <div
            key={row.day}
            className={`rounded-xl border px-2.5 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors ${
              row.closed
                ? 'bg-slate-100/80 border-slate-200/80'
                : 'bg-white border-slate-200/90'
            }`}
          >
            <div className="flex items-center justify-between sm:justify-start gap-2.5 sm:w-44 shrink-0">
              <span
                className={`text-xs font-bold w-24 ${
                  row.closed ? 'text-slate-400' : 'text-slate-800'
                }`}
              >
                {row.day}
              </span>
              <button
                type="button"
                onClick={() => handleUpdateDay(idx, { closed: !row.closed })}
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border cursor-pointer transition-colors ${
                  row.closed
                    ? 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100'
                    : 'bg-[#1FA36B]/12 text-[#1FA36B] border-[#1FA36B]/30 hover:bg-[#1FA36B]/20'
                }`}
              >
                {row.closed ? 'Closed' : 'Open'}
              </button>
            </div>

            {row.closed ? (
              <p className="text-[11px] font-semibold text-slate-400 sm:text-right flex-1">
                Closed all day
              </p>
            ) : (
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:flex-1 sm:max-w-[260px] sm:ml-auto">
                <input
                  type="time"
                  aria-label={`${row.day} opening time`}
                  value={row.open}
                  onChange={e => handleUpdateDay(idx, { open: e.target.value })}
                  className="w-full min-w-0 px-2 py-1.5 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0]"
                />
                <span className="text-[10px] font-bold text-slate-400 uppercase px-0.5">to</span>
                <input
                  type="time"
                  aria-label={`${row.day} closing time`}
                  value={row.close}
                  onChange={e => handleUpdateDay(idx, { close: e.target.value })}
                  className="w-full min-w-0 px-2 py-1.5 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0]"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
