import React, { useMemo, useState } from 'react';
import { Inbox, Mail, Phone, Building2, Search, CheckCircle2, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';

// Contact Us Inbox: requests submitted from the Xamate app
// (Account > Help and Support) arrive here as concern reports
// with category "Contact Us".
export const ContactUsInbox: React.FC = () => {
  const { concernReports, updateConcernReportStatus } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all');

  const isContactRequest = (r: any) =>
    r.category === 'Contact Us' || String(r.id).startsWith('contact_');

  const requests = useMemo(
    () =>
      (concernReports || [])
        .filter(isContactRequest)
        .filter((r: any) => {
          if (filter === 'open') return r.status !== 'Resolved' && r.status !== 'Closed';
          if (filter === 'done') return r.status === 'Resolved' || r.status === 'Closed';
          return true;
        })
        .filter((r: any) => {
          const q = search.trim().toLowerCase();
          if (!q) return true;
          return [r.title, r.merchantName, r.description]
            .join(' ')
            .toLowerCase()
            .includes(q);
        }),
    [concernReports, search, filter]
  );

  const openCount = (concernReports || []).filter(
    (r: any) =>
      isContactRequest(r) &&
      r.status !== 'Resolved' &&
      r.status !== 'Closed'
  ).length;

  const field = (description: string, label: string) => {
    const line = String(description || '')
      .split('\n')
      .find((l) => l.startsWith(`${label}:`));
    return line ? line.slice(label.length + 1).trim() : '';
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Inbox className="w-6 h-6 text-[#0D4F8B]" /> Contact Us Inbox
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Requests from the app: Account → Help and Support. {openCount} open.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {(['all', 'open', 'done'] as const).map((f) => (
            <button
              key={f}
              type="button"
              id={`btn-contact-filter-${f}`}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm font-bold capitalize cursor-pointer transition-colors ${
                filter === f
                  ? 'bg-[#0D4F8B] text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          id="input-contact-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company, name, phone, email or reason..."
          className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-3 text-sm outline-none focus:border-[#0D4F8B]"
        />
      </div>

      {requests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Inbox className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="mt-4 font-bold text-slate-600">No Contact Us requests yet</p>
          <p className="text-sm text-slate-400 mt-1">
            When a user submits the Contact Us form in the app, it will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {requests.map((r: any) => {
            const name = field(r.description, 'Name');
            const phone = field(r.description, 'Phone');
            const email = field(r.description, 'Email');
            const message = field(r.description, 'Message');
            const done = r.status === 'Resolved' || r.status === 'Closed';

            return (
              <div
                key={r.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs space-y-4 transition-all ${
                  done ? 'border-emerald-200/90 bg-emerald-50/15' : 'border-slate-200 hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <Building2 className="w-3.5 h-3.5 text-[#0D4F8B] shrink-0" />
                      <span className="truncate font-bold text-slate-800">
                        {r.merchantName || name || 'App User'}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                      {r.title || 'Contact Request'}
                    </h3>
                    {r.reportedDate && (
                      <p className="text-[11px] text-slate-400 font-medium">{r.reportedDate}</p>
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border whitespace-nowrap shrink-0 ${
                      done
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    {done ? 'Resolved' : r.status || 'Open'}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-700 bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  {name && (
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-500 w-14 shrink-0">Name:</span>
                      <span className="font-semibold text-slate-900 truncate">{name}</span>
                    </div>
                  )}
                  {phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <a
                        href={`tel:${phone}`}
                        className="font-semibold text-[#0D4F8B] hover:underline truncate"
                      >
                        {phone}
                      </a>
                    </div>
                  )}
                  {email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <a
                        href={`mailto:${email}`}
                        className="font-semibold text-[#0D4F8B] hover:underline truncate"
                      >
                        {email}
                      </a>
                    </div>
                  )}
                  <div className="pt-2 mt-1 border-t border-slate-200/80">
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                      {message || r.description || 'No message provided.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  {done ? (
                    <button
                      type="button"
                      id={`btn-reopen-contact-${r.id}`}
                      onClick={() => updateConcernReportStatus(r.id, 'Open')}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Clock className="w-3.5 h-3.5" />
                      Reopen
                    </button>
                  ) : (
                    <button
                      type="button"
                      id={`btn-resolve-contact-${r.id}`}
                      onClick={() => updateConcernReportStatus(r.id, 'Resolved')}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark as Resolved
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
