import React, { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Smartphone,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Send,
  Image as ImageIcon,
  Link as LinkIcon,
  Users,
  AlertTriangle,
  Clock,
  Info,
  ExternalLink,
  Loader2,
  History,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';

type PushAudience = 'all' | 'admins' | 'roommates';
type BroadcastStatus = 'draft' | 'sending' | 'sent' | 'failed';

interface PushBroadcastRow {
  id: string | number;
  title: string;
  body: string;
  image_url?: string | null;
  link?: string | null;
  audience: PushAudience | string;
  status: BroadcastStatus | string;
  created_by?: string | null;
  created_at?: string | null;
  sent_at?: string | null;
  total_phones?: number | null;
  total_count?: number | null;
  total?: number | null;
  sent_count?: number | null;
  sent?: number | null;
  failed_count?: number | null;
  failed?: number | null;
  error_message?: string | null;
}

interface SendResult {
  broadcastId: string | number;
  audienceLabel: string;
  title: string;
  totalPhones: number;
  sentCount: number;
  failedCount: number;
}

const AUDIENCE_OPTIONS: { value: PushAudience; label: string }[] = [
  { value: 'all', label: 'All Users' },
  { value: 'admins', label: 'Admins Only' },
  { value: 'roommates', label: 'Roommates Only' },
];

const getAudienceLabel = (value?: string | null): string => {
  const found = AUDIENCE_OPTIONS.find(opt => opt.value === value);
  return found ? found.label : value || 'All Users';
};

const isSafeHttpUrl = (raw?: string | null): boolean => {
  if (!raw) return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const isSafeLink = (raw?: string | null): boolean => {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (trimmed.startsWith('/')) return true;
  return isSafeHttpUrl(trimmed);
};

const formatDateTime = (raw?: string | null): string => {
  if (!raw) return '—';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return String(raw);
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getStatusBadgeClasses = (status?: string | null): string => {
  switch ((status || '').toLowerCase()) {
    case 'sent':
      return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
    case 'sending':
      return 'bg-blue-100 text-blue-700 border border-blue-200';
    case 'failed':
      return 'bg-rose-100 text-rose-700 border border-rose-200';
    case 'draft':
    default:
      return 'bg-amber-100 text-amber-800 border border-amber-200';
  }
};

const readNumericField = (row: PushBroadcastRow, keys: Array<keyof PushBroadcastRow>): number => {
  for (const k of keys) {
    const val = row[k];
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val === 'string' && val.trim() !== '' && Number.isFinite(Number(val))) {
      return Number(val);
    }
  }
  return 0;
};

export const PushNotificationsManager: React.FC = () => {
  const { addToast } = useApp();

  // Registered phones (push_tokens) state
  const [totalPhones, setTotalPhones] = useState<number>(0);
  const [activePhones, setActivePhones] = useState<number | null>(null);
  const [activeColumnMissing, setActiveColumnMissing] = useState(false);
  const [loadingTokens, setLoadingTokens] = useState(false);
  const [tokensError, setTokensError] = useState<string | null>(null);

  // Compose form state
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const [link, setLink] = useState('');
  const [audience, setAudience] = useState<PushAudience>('all');

  // Confirmation modal & send state
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendResult, setSendResult] = useState<SendResult | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  // Broadcast history (push_broadcasts) state
  const [history, setHistory] = useState<PushBroadcastRow[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const fetchTokenCounts = useCallback(async () => {
    setLoadingTokens(true);
    setTokensError(null);
    setActiveColumnMissing(false);
    try {
      const totalRes = await supabase
        .from('push_tokens')
        .select('*', { count: 'exact', head: true });

      if (totalRes.error) {
        setTokensError(totalRes.error.message);
        setTotalPhones(0);
        setActivePhones(null);
        return;
      }

      const nextTotal = totalRes.count ?? 0;
      setTotalPhones(nextTotal);

      const activeRes = await supabase
        .from('push_tokens')
        .select('*', { count: 'exact', head: true })
        .eq('active', true);

      if (activeRes.error) {
        if (
          activeRes.error.code === '42703' ||
          /column .*active.* does not exist/i.test(activeRes.error.message)
        ) {
          setActiveColumnMissing(true);
          setActivePhones(null);
        } else {
          setTokensError(activeRes.error.message);
          setActivePhones(null);
        }
      } else {
        setActivePhones(activeRes.count ?? 0);
      }
    } catch (err) {
      setTokensError(err instanceof Error ? err.message : 'Failed to load push_tokens count.');
      setTotalPhones(0);
      setActivePhones(null);
    } finally {
      setLoadingTokens(false);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true);
    setHistoryError(null);
    try {
      const res = await supabase
        .from('push_broadcasts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (res.error) {
        setHistoryError(res.error.message);
        return;
      }
      setHistory(Array.isArray(res.data) ? (res.data as PushBroadcastRow[]) : []);
    } catch (err) {
      setHistoryError(err instanceof Error ? err.message : 'Failed to load broadcast history.');
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void fetchTokenCounts();
    void fetchHistory();
  }, [fetchTokenCounts, fetchHistory]);

  useEffect(() => {
    setImagePreviewError(false);
  }, [imageUrl]);

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTitle = title.trim();
    const cleanedBody = body.trim();
    const cleanedImage = imageUrl.trim();
    const cleanedLink = link.trim();

    if (!cleanedTitle || !cleanedBody) {
      addToast('error', 'Please enter both a notification Title and Message body.');
      return;
    }
    if (cleanedImage && !isSafeHttpUrl(cleanedImage)) {
      addToast('error', 'Image URL must start with http:// or https://.');
      return;
    }
    if (cleanedLink && !isSafeLink(cleanedLink)) {
      addToast('error', 'Link must start with http://, https://, or /.');
      return;
    }

    setSendError(null);
    setSendResult(null);
    setIsConfirmOpen(true);
  };

  const handleConfirmSend = async () => {
    const cleanedTitle = title.trim();
    const cleanedBody = body.trim();
    const cleanedImage = imageUrl.trim() || null;
    const cleanedLink = link.trim() || null;
    const targetAudienceLabel = getAudienceLabel(audience);

    setIsConfirmOpen(false);
    setIsSending(true);
    setSendError(null);
    setSendResult(null);

    try {
      // 1. Insert draft row into push_broadcasts and get its id back
      const insertRes = await supabase
        .from('push_broadcasts')
        .insert({
          title: cleanedTitle,
          body: cleanedBody,
          image_url: cleanedImage,
          link: cleanedLink,
          audience,
          status: 'draft',
          created_by: 'Super Admin',
        })
        .select('id, title, audience, status, created_at')
        .single();

      if (insertRes.error || !insertRes.data?.id) {
        const msg =
          insertRes.error?.message ||
          'Failed to save draft row to push_broadcasts (no id returned).';
        setSendError(`Database save failed: ${msg}`);
        addToast('error', msg);
        await fetchHistory();
        return;
      }

      const broadcastId = insertRes.data.id;

      // Keep history fresh even before edge function finishes
      await fetchHistory();

      // 2. Invoke Supabase Edge Function push-broadcast with { broadcast_id: id }
      const { data: fnData, error: fnError } = await supabase.functions.invoke(
        'push-broadcast',
        {
          body: { broadcast_id: broadcastId },
        }
      );

      if (fnError) {
        let detailedMsg = fnError.message || 'Edge Function invocation failed.';
        const maybeContext = (fnError as { context?: Response }).context;
        if (maybeContext && typeof maybeContext.json === 'function') {
          try {
            const payload = await maybeContext.json();
            if (payload?.message) detailedMsg = payload.message;
            else if (payload?.error) detailedMsg = String(payload.error);
          } catch {
            // Keep default message if context body is not JSON
          }
        }
        setSendError(
          `Broadcast #${broadcastId} was saved to push_broadcasts, but invoking push-broadcast failed: ${detailedMsg}`
        );
        addToast('error', `Edge Function error: ${detailedMsg}`);
        await fetchHistory();
        return;
      }

      const payload = (fnData && typeof fnData === 'object' ? fnData : {}) as Record<
        string,
        unknown
      >;

      const toCount = (keys: string[]): number => {
        for (const k of keys) {
          const val = payload[k];
          if (typeof val === 'number' && Number.isFinite(val)) return val;
          if (typeof val === 'string' && val.trim() !== '' && Number.isFinite(Number(val))) {
            return Number(val);
          }
        }
        return 0;
      };

      const total = toCount(['total_phones', 'totalPhones', 'total_tokens', 'totalTokens', 'total']);
      const sent = toCount(['sent_count', 'sentCount', 'sent', 'delivered']);
      const failed = toCount(['failed_count', 'failedCount', 'failed']);

      setSendResult({
        broadcastId,
        audienceLabel: targetAudienceLabel,
        title: cleanedTitle,
        totalPhones: total,
        sentCount: sent,
        failedCount: failed,
      });

      addToast(
        'success',
        `Push broadcast sent to ${targetAudienceLabel} (${sent} sent, ${failed} failed).`
      );

      // Clear compose form after successful dispatch
      setTitle('');
      setBody('');
      setImageUrl('');
      setLink('');

      // 3. Refresh broadcast history after send
      await fetchHistory();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected error while sending push broadcast.';
      setSendError(msg);
      addToast('error', msg);
      await fetchHistory();
    } finally {
      setIsSending(false);
    }
  };

  const trimmedImagePreview = imageUrl.trim();
  const canPreviewImage = isSafeHttpUrl(trimmedImagePreview);

  return (
    <div className="max-w-6xl mx-auto space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      {/* Page Header Banner */}
      <div className="bg-gradient-to-r from-[#0F52BA] to-[#1E62EC] p-5 sm:p-6 rounded-2xl text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="p-2.5 sm:p-3 bg-white/15 rounded-xl border border-white/20 shadow-2xs shrink-0">
            <Bell className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
              Push Notifications
            </h1>
            <p className="text-xs text-blue-100/90 mt-1 max-w-2xl font-medium">
              View registered phones from <span className="font-mono font-bold">push_tokens</span>, send targeted broadcasts via <span className="font-mono font-bold">push-broadcast</span>, and review delivery history stored in Supabase.
            </p>
          </div>
        </div>
        <button
          id="btn-refresh-push-tokens"
          type="button"
          onClick={() => {
            void fetchTokenCounts();
            void fetchHistory();
          }}
          disabled={loadingTokens || loadingHistory}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shrink-0 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw
            className={`w-4 h-4 ${loadingTokens || loadingHistory ? 'animate-spin' : ''}`}
          />
          Refresh Counts
        </button>
      </div>

      {/* 1. Registered Phones Count Section */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Total Registered Phones */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">Total Registered Phones</p>
              <p
                id="push-total-phones-count"
                className="text-2xl sm:text-3xl font-black text-slate-900 mt-1 tabular-nums"
              >
                {loadingTokens ? '…' : totalPhones}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5 font-mono truncate">
                table: push_tokens
              </p>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 text-[#2563EB] border border-blue-100 shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
          </div>

          {/* Active Phones */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">Active Phones</p>
              <p
                id="push-active-phones-count"
                className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1 tabular-nums"
              >
                {loadingTokens ? '…' : activeColumnMissing ? '—' : activePhones ?? 0}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5 font-mono truncate">
                {activeColumnMissing ? 'column active missing' : 'active = true'}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          {/* Target Audience Status */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex items-center justify-between gap-3 sm:col-span-2 lg:col-span-1">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">Saved Broadcasts</p>
              <p
                id="push-broadcasts-count"
                className="text-2xl sm:text-3xl font-black text-purple-700 mt-1 tabular-nums"
              >
                {loadingHistory ? '…' : history.length}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5 font-mono truncate">
                table: push_broadcasts
              </p>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 shrink-0">
              <History className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Zero phones helper note */}
        {!loadingTokens && !tokensError && totalPhones === 0 && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm font-semibold text-amber-900 leading-relaxed">
              No phones registered yet. Users must install the latest app build and allow notifications.
            </p>
          </div>
        )}

        {/* Active column missing info */}
        {!loadingTokens && activeColumnMissing && (
          <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-xs text-blue-900">
            <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>
              The <code className="font-mono font-bold">push_tokens</code> table is connected, but it does not have an <code className="font-mono font-bold">active</code> boolean column yet. Once added in Supabase, active phones (<code className="font-mono">active = true</code>) will display here automatically.
            </span>
          </div>
        )}

        {/* Tokens error banner */}
        {tokensError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="font-bold">Could not read push_tokens: </span>
              <span>{tokensError}</span>
            </div>
          </div>
        )}
      </div>

      {/* 2. Compose Push Notification Form */}
      <form
        onSubmit={handleOpenConfirm}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-50 text-[#2563EB] rounded-xl border border-blue-100">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Compose Push Broadcast
              </h2>
              <p className="text-[11px] text-slate-500">
                Saves as a draft row in Supabase and triggers the <span className="font-mono">push-broadcast</span> Edge Function
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* Title */}
          <div>
            <label
              htmlFor="input-push-title"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="input-push-title"
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Weekend Flash Deals Are Live!"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] font-medium text-slate-800 placeholder:text-slate-400"
            />
          </div>

          {/* Audience */}
          <div>
            <label
              htmlFor="select-push-audience"
              className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5 text-slate-400" />
              Audience <span className="text-rose-500">*</span>
            </label>
            <select
              id="select-push-audience"
              value={audience}
              onChange={e => setAudience(e.target.value as PushAudience)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] font-semibold text-slate-800"
            >
              {AUDIENCE_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Message Body */}
          <div className="md:col-span-2">
            <label
              htmlFor="input-push-body"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              Message Body <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="input-push-body"
              required
              rows={3}
              value={body}
              onChange={e => setBody(e.target.value)}
              placeholder="Write the message users will see in their phone notification..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] font-medium text-slate-800 placeholder:text-slate-400 resize-y"
            />
          </div>

          {/* Image URL */}
          <div>
            <label
              htmlFor="input-push-image-url"
              className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5"
            >
              <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
              Image URL (Optional)
            </label>
            <input
              id="input-push-image-url"
              type="url"
              value={imageUrl}
              onChange={e => setImageUrl(e.target.value)}
              placeholder="https://example.com/banner.jpg"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] font-medium text-slate-800 placeholder:text-slate-400"
            />
            {trimmedImagePreview && (
              <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                {canPreviewImage && !imagePreviewError ? (
                  <img
                    src={trimmedImagePreview}
                    alt="Notification preview"
                    onError={() => setImagePreviewError(true)}
                    className="w-full h-36 object-cover bg-slate-100"
                  />
                ) : (
                  <div className="h-24 flex items-center justify-center gap-2 text-xs text-slate-500 px-3 text-center">
                    <ImageIcon className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>
                      {canPreviewImage
                        ? 'Could not load image preview from this URL.'
                        : 'Enter a valid http:// or https:// image URL to preview.'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Link */}
          <div>
            <label
              htmlFor="input-push-link"
              className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5"
            >
              <LinkIcon className="w-3.5 h-3.5 text-slate-400" />
              Link (Optional)
            </label>
            <input
              id="input-push-link"
              type="text"
              value={link}
              onChange={e => setLink(e.target.value)}
              placeholder="https://... or /offers"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] font-medium text-slate-800 placeholder:text-slate-400"
            />
            <p className="text-[11px] text-slate-400 mt-1.5">
              Opens when the user taps the push notification.
            </p>
          </div>
        </div>

        {/* Send Result Banner */}
        {sendResult && (
          <div
            id="push-send-result"
            className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2"
          >
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              Broadcast sent to {sendResult.audienceLabel}
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1">
              <div className="bg-white/90 rounded-xl border border-emerald-100 p-2.5 text-center">
                <p className="text-[10px] font-bold uppercase text-slate-500">Total Phones</p>
                <p className="text-lg font-black text-slate-900 tabular-nums">
                  {sendResult.totalPhones}
                </p>
              </div>
              <div className="bg-white/90 rounded-xl border border-emerald-100 p-2.5 text-center">
                <p className="text-[10px] font-bold uppercase text-emerald-600">Sent</p>
                <p className="text-lg font-black text-emerald-700 tabular-nums">
                  {sendResult.sentCount}
                </p>
              </div>
              <div className="bg-white/90 rounded-xl border border-rose-100 p-2.5 text-center">
                <p className="text-[10px] font-bold uppercase text-rose-600">Failed</p>
                <p className="text-lg font-black text-rose-700 tabular-nums">
                  {sendResult.failedCount}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Send Error Banner */}
        {sendError && (
          <div
            id="push-send-error"
            className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs sm:text-sm text-rose-800"
          >
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-1">
              <p className="font-bold text-rose-900">Send Error</p>
              <p className="leading-relaxed break-words">{sendError}</p>
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500">
            Target audience: <span className="font-bold text-slate-800">{getAudienceLabel(audience)}</span>
          </p>
          <button
            id="btn-send-push-notification"
            type="submit"
            disabled={isSending}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Send Push Notification
              </>
            )}
          </button>
        </div>
      </form>

      {/* 3. Broadcast History Section */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 bg-slate-100 text-slate-700 rounded-xl shrink-0">
              <History className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                Broadcast History
              </h2>
              <p className="text-[11px] text-slate-500 truncate">
                Newest first from <span className="font-mono">push_broadcasts</span>
              </p>
            </div>
          </div>

          <button
            id="btn-refresh-push-history"
            type="button"
            onClick={() => void fetchHistory()}
            disabled={loadingHistory}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingHistory ? 'animate-spin' : ''}`} />
            Refresh History
          </button>
        </div>

        {historyError && (
          <div className="m-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <span className="font-bold">Could not load push_broadcasts: </span>
              <span className="break-words">{historyError}</span>
            </div>
          </div>
        )}

        {loadingHistory && history.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 flex flex-col items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-[#2563EB]" />
            Loading broadcast history...
          </div>
        ) : history.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <Bell className="w-8 h-8 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">No broadcasts yet</h3>
            <p className="text-xs text-slate-500">
              Sent and draft push notifications saved in <span className="font-mono">push_broadcasts</span> will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3">Date / Time</th>
                    <th className="px-5 py-3">Title</th>
                    <th className="px-5 py-3">Audience</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Total Phones</th>
                    <th className="px-5 py-3 text-right">Sent</th>
                    <th className="px-5 py-3 text-right">Failed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {history.map(row => {
                    const rowTotal = readNumericField(row, ['total_phones', 'total_count', 'total']);
                    const rowSent = readNumericField(row, ['sent_count', 'sent']);
                    const rowFailed = readNumericField(row, ['failed_count', 'failed']);
                    return (
                      <tr key={String(row.id)} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {formatDateTime(row.created_at || row.sent_at)}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 max-w-[280px]">
                          <div className="font-bold text-slate-900 truncate">{row.title}</div>
                          {row.link && isSafeLink(row.link) && (
                            <a
                              href={row.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] text-[#2563EB] hover:underline mt-0.5 truncate max-w-full"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span className="truncate">{row.link}</span>
                            </a>
                          )}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                            {getAudienceLabel(row.audience)}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${getStatusBadgeClasses(
                              row.status
                            )}`}
                          >
                            {row.status || 'draft'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right font-bold text-slate-800 tabular-nums">
                          {rowTotal}
                        </td>
                        <td className="px-5 py-3.5 text-right font-bold text-emerald-700 tabular-nums">
                          {rowSent}
                        </td>
                        <td className="px-5 py-3.5 text-right font-bold text-rose-700 tabular-nums">
                          {rowFailed}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {history.map(row => {
                const rowTotal = readNumericField(row, ['total_phones', 'total_count', 'total']);
                const rowSent = readNumericField(row, ['sent_count', 'sent']);
                const rowFailed = readNumericField(row, ['failed_count', 'failed']);
                return (
                  <div key={String(row.id)} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 break-words">
                          {row.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                          {formatDateTime(row.created_at || row.sent_at)}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${getStatusBadgeClasses(
                          row.status
                        )}`}
                      >
                        {row.status || 'draft'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                        {getAudienceLabel(row.audience)}
                      </span>
                      {row.link && isSafeLink(row.link) && (
                        <a
                          href={row.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-[#2563EB] hover:underline truncate max-w-[160px]"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          Link
                        </a>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <div className="bg-slate-50 rounded-lg p-2 text-center border border-slate-100">
                        <p className="text-[9px] font-bold uppercase text-slate-500">Total</p>
                        <p className="text-sm font-black text-slate-900 tabular-nums">{rowTotal}</p>
                      </div>
                      <div className="bg-emerald-50 rounded-lg p-2 text-center border border-emerald-100">
                        <p className="text-[9px] font-bold uppercase text-emerald-700">Sent</p>
                        <p className="text-sm font-black text-emerald-700 tabular-nums">{rowSent}</p>
                      </div>
                      <div className="bg-rose-50 rounded-lg p-2 text-center border border-rose-100">
                        <p className="text-[9px] font-bold uppercase text-rose-700">Failed</p>
                        <p className="text-sm font-black text-rose-700 tabular-nums">{rowFailed}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Confirm Send Modal */}
      <Modal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        title="Confirm Push Broadcast"
        subtitle={`Send this push message to ${getAudienceLabel(audience)}?`}
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm font-semibold text-slate-800">
            Send this push message to <span className="text-[#2563EB]">{getAudienceLabel(audience)}</span>?
          </p>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="text-xs font-bold text-slate-900 break-words">{title.trim()}</p>
            <p className="text-xs text-slate-600 break-words">{body.trim()}</p>
          </div>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              id="btn-cancel-push-send"
              type="button"
              onClick={() => setIsConfirmOpen(false)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-confirm-push-send"
              type="button"
              onClick={() => void handleConfirmSend()}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Yes
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
