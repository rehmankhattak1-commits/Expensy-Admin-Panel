import React from 'react';
import { MapPin, ExternalLink, X } from 'lucide-react';

/**
 * Normalizes a pasted Google Maps link or raw "lat, lng" coordinates into a safe http(s) URL.
 */
export const getSafeMapUrl = (raw?: string): string | null => {
  const value = (raw || '').trim();
  if (!value) return null;

  // Match raw coordinates such as "25.2854, 51.5310"
  const coordMatch = value.match(/^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (coordMatch) {
    const lat = Number(coordMatch[1]);
    const lng = Number(coordMatch[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return `https://www.google.com/maps?q=${lat},${lng}`;
    }
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
};

interface StoreLocationFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  className?: string;
  helperText?: string;
}

export const StoreLocationField: React.FC<StoreLocationFieldProps> = ({
  id = 'input-store-location',
  value,
  onChange,
  label = 'Store Location (Google Maps Link)',
  required = false,
  className = '',
  helperText = 'Paste a Google Maps link so app users can navigate directly to your store.'
}) => {
  const safeHref = getSafeMapUrl(value);

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={id} className="block text-xs font-bold text-slate-700">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>

      <div className="relative">
        <MapPin className="w-4 h-4 text-[#1E62EC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          id={id}
          type="text"
          required={required}
          value={value ?? ''}
          onChange={e => onChange(e.target.value)}
          placeholder="Paste Google Maps link (e.g. https://maps.app.goo.gl/...)"
          className="w-full pl-10 pr-9 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC]/25 focus:border-[#1E62EC] focus:outline-none font-medium text-slate-800 placeholder:text-slate-400 bg-white"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear location"
            title="Clear location"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {safeHref ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition-colors whitespace-nowrap"
          >
            <MapPin className="w-3 h-3" />
            Open Location on Map
            <ExternalLink className="w-3 h-3" />
          </a>
          <span className="text-[10px] text-slate-400 font-medium">
            Customers tap this in the app to navigate
          </span>
        </div>
      ) : (
        <p className="text-[11px] text-slate-500 font-medium">{helperText}</p>
      )}
    </div>
  );
};
