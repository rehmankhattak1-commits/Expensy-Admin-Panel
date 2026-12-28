/**
 * Utility functions for handling flyer expiration and automatic deletion.
 * Requirement: Every flyer is automatically deleted 5 hours after its expiry date and time.
 */

export const AUTO_DELETE_HOURS = 5;
export const AUTO_DELETE_MS = AUTO_DELETE_HOURS * 60 * 60 * 1000; // 5 hours in milliseconds

/**
 * Returns the exact expiration timestamp (in ms) for a given expiry date string.
 * Supports date-only strings ("YYYY-MM-DD") treated as end-of-day (23:59:59.999)
 * as well as date-time strings ("YYYY-MM-DDTHH:mm").
 */
export const getFlyerExpiryTimestamp = (expiryDateStr: string): number => {
  if (!expiryDateStr) return Infinity;

  // Handles datetime-local / ISO format e.g. "2026-08-25T18:00" or "2026-08-25 18:00"
  if (expiryDateStr.includes('T') || expiryDateStr.includes(' ')) {
    const parsed = new Date(expiryDateStr.replace(' ', 'T')).getTime();
    if (!isNaN(parsed)) return parsed;
  }

  // Handles plain date format e.g. "2026-08-25" -> end of day 23:59:59
  const parts = expiryDateStr.split('-').map(Number);
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    return new Date(parts[0], parts[1] - 1, parts[2], 23, 59, 59, 999).getTime();
  }

  const parsed = new Date(expiryDateStr).getTime();
  return isNaN(parsed) ? Infinity : parsed;
};

/**
 * Returns the exact timestamp when the flyer will be automatically deleted from the system
 * (5 hours after its expiry date and time).
 */
export const getFlyerAutoDeleteTimestamp = (expiryDateStr: string): number => {
  return getFlyerExpiryTimestamp(expiryDateStr) + AUTO_DELETE_MS;
};

/**
 * Checks if a flyer has passed its 5-hour post-expiry grace period and should be auto-deleted.
 */
export const isFlyerExpiredPastDeletionWindow = (expiryDateStr: string, nowMs = Date.now()): boolean => {
  const deleteAt = getFlyerAutoDeleteTimestamp(expiryDateStr);
  return nowMs >= deleteAt;
};

/**
 * Filters an array of flyers to remove any that have passed their auto-deletion threshold.
 */
export const cleanExpiredFlyers = <T extends { expiryDate: string }>(flyers: T[], nowMs = Date.now()): T[] => {
  return flyers.filter(f => !isFlyerExpiredPastDeletionWindow(f.expiryDate, nowMs));
};

/**
 * Filters an array of coupons to remove any that have passed their 5-hour post-expiry deletion threshold.
 */
export const cleanExpiredCoupons = <T extends { validUntil: string }>(coupons: T[], nowMs = Date.now()): T[] => {
  return coupons.filter(c => !isFlyerExpiredPastDeletionWindow(c.validUntil, nowMs));
};

/**
 * Checks whether a sale item has reached or passed its endsAt date/time.
 * Items with no endsAt are kept until manually deleted.
 */
export const isSaleItemExpired = (endsAt?: string, nowMs = Date.now()): boolean => {
  if (!endsAt) return false;
  const endsMs = getFlyerExpiryTimestamp(endsAt);
  return endsMs !== Infinity && nowMs >= endsMs;
};

/**
 * Filters out expired sale items immediately when their sale ends,
 * removing both the item record and its embedded imageUrl media data.
 */
export const cleanExpiredSaleItems = <T extends { endsAt: string }>(items: T[], nowMs = Date.now()): T[] => {
  return items.filter(item => !isSaleItemExpired(item.endsAt, nowMs));
};

/**
 * Returns human-readable auto-deletion status and countdown information.
 */
export const getFlyerExpiryStatus = (expiryDateStr: string, nowMs = Date.now()) => {
  const expiryMs = getFlyerExpiryTimestamp(expiryDateStr);
  const deleteMs = getFlyerAutoDeleteTimestamp(expiryDateStr);

  const isExpired = nowMs >= expiryMs;
  const isPendingAutoDelete = isExpired && nowMs < deleteMs;
  const isAutoDeleted = nowMs >= deleteMs;

  let countdownText = '';
  if (isPendingAutoDelete) {
    const diffMs = deleteMs - nowMs;
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    countdownText = `Auto-deletes in ${hours}h ${mins}m`;
  }

  return {
    isExpired,
    isPendingAutoDelete,
    isAutoDeleted,
    expiryMs,
    deleteMs,
    countdownText
  };
};

/**
 * Checks whether a flyer asset source (data URL or path) represents a PDF document.
 */
export const isPdfFlyerAsset = (src?: string): boolean => {
  if (!src) return false;
  if (src.startsWith('data:application/pdf')) return true;
  const cleanUrl = src.split('?')[0].split('#')[0].toLowerCase();
  return cleanUrl.endsWith('.pdf');
};

/**
 * Downloads a PDF flyer data URL or file safely without opening pop-up windows.
 */
export const downloadFlyerPdfAsset = (src: string, title = 'flyer'): void => {
  if (!src) return;
  const safeSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'flyer';
  const link = document.createElement('a');
  link.href = src;
  link.download = `${safeSlug}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

