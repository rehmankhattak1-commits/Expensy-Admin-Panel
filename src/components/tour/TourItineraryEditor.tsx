import React, { useState } from 'react';
import { TourItinerary, TourItineraryStop } from '../../types';
import {
  Route,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';

interface TourItineraryEditorProps {
  value: TourItinerary;
  onChange: (next: TourItinerary) => void;
  fallbackTitle?: string;
  fallbackDuration?: string;
}

export const createEmptyItinerary = (): TourItinerary => ({
  tour_title: '',
  total_duration: '',
  starting_point: '',
  itinerary_stops: [],
  return_point: '',
  included: [],
  not_included: [],
});

export const normalizeItineraryForSave = (
  itinerary: TourItinerary,
  fallbackTitle: string,
  fallbackDuration: string
): TourItinerary | undefined => {
  const cleanedStops: TourItineraryStop[] = itinerary.itinerary_stops
    .filter(
      s =>
        (s.location_name || '').trim() ||
        (s.duration || '').trim() ||
        (s.description || '').trim() ||
        (s.admission || '').trim() ||
        (s.meal || '').trim() ||
        (s.type || '').trim()
    )
    .map((s, idx) => {
      const stop: TourItineraryStop = {
        stop_number: idx + 1,
        location_name: (s.location_name || '').trim(),
        duration: (s.duration || '').trim(),
        description: (s.description || '').trim(),
      };
      if (s.admission?.trim()) stop.admission = s.admission.trim();
      if (s.meal?.trim()) stop.meal = s.meal.trim();
      if (s.type?.trim()) stop.type = s.type.trim();
      return stop;
    });

  const included = itinerary.included.map(i => i.trim()).filter(Boolean);
  const not_included = itinerary.not_included.map(i => i.trim()).filter(Boolean);
  const starting_point = (itinerary.starting_point || '').trim();
  const return_point = (itinerary.return_point || '').trim();
  const tour_title = (itinerary.tour_title || '').trim();
  const total_duration = (itinerary.total_duration || '').trim();

  const hasContent =
    cleanedStops.length > 0 ||
    included.length > 0 ||
    not_included.length > 0 ||
    !!starting_point ||
    !!return_point ||
    !!tour_title ||
    !!total_duration;

  if (!hasContent) return undefined;

  return {
    tour_title: tour_title || fallbackTitle,
    total_duration: total_duration || fallbackDuration,
    starting_point,
    itinerary_stops: cleanedStops,
    return_point,
    included,
    not_included,
  };
};

export const TourItineraryEditor: React.FC<TourItineraryEditorProps> = ({
  value,
  onChange,
  fallbackTitle,
  fallbackDuration,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [includedDraft, setIncludedDraft] = useState('');
  const [notIncludedDraft, setNotIncludedDraft] = useState('');

  const updateStop = (index: number, patch: Partial<TourItineraryStop>) => {
    const nextStops = value.itinerary_stops.map((stop, idx) =>
      idx === index ? { ...stop, ...patch } : stop
    );
    onChange({ ...value, itinerary_stops: nextStops });
  };

  const addStop = () => {
    const nextStop: TourItineraryStop = {
      stop_number: value.itinerary_stops.length + 1,
      location_name: '',
      duration: '',
      description: '',
      admission: '',
      meal: '',
      type: 'Stop',
    };
    onChange({ ...value, itinerary_stops: [...value.itinerary_stops, nextStop] });
  };

  const removeStop = (index: number) => {
    const nextStops = value.itinerary_stops
      .filter((_, idx) => idx !== index)
      .map((s, idx) => ({ ...s, stop_number: idx + 1 }));
    onChange({ ...value, itinerary_stops: nextStops });
  };

  const moveStop = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= value.itinerary_stops.length) return;
    const copy = [...value.itinerary_stops];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onChange({
      ...value,
      itinerary_stops: copy.map((s, idx) => ({ ...s, stop_number: idx + 1 })),
    });
  };

  const addIncludedItem = () => {
    const trimmed = includedDraft.trim();
    if (!trimmed) return;
    if (!value.included.includes(trimmed)) {
      onChange({ ...value, included: [...value.included, trimmed] });
    }
    setIncludedDraft('');
  };

  const removeIncludedItem = (idx: number) => {
    onChange({ ...value, included: value.included.filter((_, i) => i !== idx) });
  };

  const addNotIncludedItem = () => {
    const trimmed = notIncludedDraft.trim();
    if (!trimmed) return;
    if (!value.not_included.includes(trimmed)) {
      onChange({ ...value, not_included: [...value.not_included, trimmed] });
    }
    setNotIncludedDraft('');
  };

  const removeNotIncludedItem = (idx: number) => {
    onChange({ ...value, not_included: value.not_included.filter((_, i) => i !== idx) });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/60 overflow-hidden">
      <button
        type="button"
        id="btn-toggle-tour-itinerary"
        onClick={() => setIsExpanded(prev => !prev)}
        className="w-full px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2 bg-white border-b border-slate-200/80 text-left cursor-pointer hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 shrink-0">
            <Route className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
              Tour Itinerary &amp; Inclusions
            </h4>
            <p className="text-[11px] text-slate-500 truncate">
              {value.itinerary_stops.length} stop{value.itinerary_stops.length === 1 ? '' : 's'}
              {value.included.length > 0 ? ` • ${value.included.length} included` : ''}
              {value.not_included.length > 0 ? ` • ${value.not_included.length} excluded` : ''}
            </p>
          </div>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
        )}
      </button>

      {isExpanded && (
        <div className="p-3.5 sm:p-4 space-y-4">
          {/* Overview fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Itinerary Tour Title
              </label>
              <input
                id="input-itinerary-title"
                type="text"
                value={value.tour_title || ''}
                onChange={e => onChange({ ...value, tour_title: e.target.value })}
                placeholder={fallbackTitle || 'e.g. Doha City Highlights Tour'}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Total Duration
              </label>
              <input
                id="input-itinerary-total-duration"
                type="text"
                value={value.total_duration || ''}
                onChange={e => onChange({ ...value, total_duration: e.target.value })}
                placeholder={fallbackDuration || 'e.g. 5 Hours'}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Starting Point / Pickup Address
              </label>
              <input
                id="input-itinerary-starting-point"
                type="text"
                value={value.starting_point || ''}
                onChange={e => onChange({ ...value, starting_point: e.target.value })}
                placeholder="Pickup from Hotel / Meeting Point Address"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Return Point / Drop-off
              </label>
              <input
                id="input-itinerary-return-point"
                type="text"
                value={value.return_point || ''}
                onChange={e => onChange({ ...value, return_point: e.target.value })}
                placeholder="Drop-off at original pickup point"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Itinerary Stops */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                Itinerary Stops ({value.itinerary_stops.length})
              </span>
              <button
                id="btn-add-itinerary-stop"
                type="button"
                onClick={addStop}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Stop
              </button>
            </div>

            {value.itinerary_stops.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-5 text-center space-y-2">
                <p className="text-xs text-slate-500">
                  No stops added yet. Tap <strong>Add Stop</strong> to build the step-by-step tour timeline.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {value.itinerary_stops.map((stop, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-200 bg-white p-3 sm:p-3.5 space-y-2.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-bold">
                        Stop {index + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveStop(index, -1)}
                          disabled={index === 0}
                          title="Move up"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStop(index, 1)}
                          disabled={index === value.itinerary_stops.length - 1}
                          title="Move down"
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeStop(index)}
                          title="Remove stop"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          Location Name
                        </label>
                        <input
                          type="text"
                          value={stop.location_name || ''}
                          onChange={e => updateStop(index, { location_name: e.target.value })}
                          placeholder="e.g. Souq Waqif / Lunch Spot"
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/60 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          Duration
                        </label>
                        <input
                          type="text"
                          value={stop.duration || ''}
                          onChange={e => updateStop(index, { duration: e.target.value })}
                          placeholder="e.g. 45 min / 1 hour 30 min"
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/60 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Description
                      </label>
                      <textarea
                        rows={2}
                        value={stop.description || ''}
                        onChange={e => updateStop(index, { description: e.target.value })}
                        placeholder="What guests will see or do at this stop..."
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/60 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Admission
                        </label>
                        <input
                          type="text"
                          value={stop.admission || ''}
                          onChange={e => updateStop(index, { admission: e.target.value })}
                          placeholder="Included / Free"
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/60 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Meal
                        </label>
                        <input
                          type="text"
                          value={stop.meal || ''}
                          onChange={e => updateStop(index, { meal: e.target.value })}
                          placeholder="Included / Not included"
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/60 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Stop Type
                        </label>
                        <select
                          value={stop.type || 'Stop'}
                          onChange={e => updateStop(index, { type: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50/60 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500"
                        >
                          <option value="Stop">Stop</option>
                          <option value="Pass by">Pass by</option>
                          <option value="Break / Meal">Break / Meal</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Included Items */}
          <div className="space-y-2 pt-2 border-t border-slate-200/80">
            <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Included
            </label>
            <div className="flex gap-2">
              <input
                id="input-itinerary-included"
                type="text"
                value={includedDraft}
                onChange={e => setIncludedDraft(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addIncludedItem();
                  }
                }}
                placeholder="e.g. Air-conditioned transport"
                className="flex-1 min-w-0 px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={addIncludedItem}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                Add
              </button>
            </div>
            {value.included.length > 0 && (
              <ul className="space-y-1.5">
                {value.included.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-xs font-medium text-emerald-900"
                  >
                    <span className="truncate">{item}</span>
                    <button
                      type="button"
                      onClick={() => removeIncludedItem(idx)}
                      className="text-emerald-700 hover:text-emerald-950 p-0.5 cursor-pointer shrink-0"
                      aria-label={`Remove ${item}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Not Included Items */}
          <div className="space-y-2 pt-2 border-t border-slate-200/80">
            <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <XCircle className="w-3.5 h-3.5 text-rose-600" />
              Not Included
            </label>
            <div className="flex gap-2">
              <input
                id="input-itinerary-not-included"
                type="text"
                value={notIncludedDraft}
                onChange={e => setNotIncludedDraft(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addNotIncludedItem();
                  }
                }}
                placeholder="e.g. Personal expenses & tips"
                className="flex-1 min-w-0 px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/25 focus:border-rose-500"
              />
              <button
                type="button"
                onClick={addNotIncludedItem}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                Add
              </button>
            </div>
            {value.not_included.length > 0 && (
              <ul className="space-y-1.5">
                {value.not_included.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200/80 text-xs font-medium text-rose-900"
                  >
                    <span className="truncate">{item}</span>
                    <button
                      type="button"
                      onClick={() => removeNotIncludedItem(idx)}
                      className="text-rose-700 hover:text-rose-950 p-0.5 cursor-pointer shrink-0"
                      aria-label={`Remove ${item}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
