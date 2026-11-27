import { CATEGORY_EMOJI, CATEGORY_LABELS } from '../../utils/constants';

export const SUSPEND_REASONS = [
  'Fake Pricing',
  'Permanently Closed',
  'Spam / Abuse',
  'Unverified Location',
];

export const BROADCAST_TEMPLATES = [
  {
    title: 'Exam Week: 24x7 Study Libraries Updated',
    message:
      'Live vacant seats and 24x7 night shift timings for libraries around Bholaram Ustad Marg are now updated for semester exams.',
    audience: 'Students Only',
    priority: 'Info',
  },
  {
    title: 'Shop Owners: Please Verify Your GPS Pin',
    message:
      'To keep your Verified badge active, please check your shop GPS pin and opening hours inside the Vendor Portal this week.',
    audience: 'Shop Owners Only',
    priority: 'Info',
  },
  {
    title: 'Scheduled Maintenance Tonight 2–3 AM',
    message:
      'NearBuzz will undergo brief server maintenance tonight from 2:00 AM to 3:00 AM IST. Listings will be read-only during this window.',
    audience: 'Students & Shop Owners',
    priority: 'Urgent',
  },
];

export const ADMIN_CATEGORY_KEYS = [
  'ALL',
  'HOSTEL_PG',
  'MESS_TIFFIN',
  'PRINTING',
  'BOOKS_STATIONERY',
  'KIRANA',
  'LIBRARY',
];

export function getCategoryDisplay(category) {
  if (category === 'ALL') return 'All Categories';
  const icon = CATEGORY_EMOJI[category] || '🏪';
  const label = CATEGORY_LABELS[category] || category;
  return `${icon} ${label}`;
}

export function getInitials(name) {
  if (!name) return 'NB';
  return String(name)
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function hasValidGps(shop) {
  const lat = Number(shop?.latitude);
  const lng = Number(shop?.longitude);
  return Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0);
}

export function formatCoords(shop) {
  if (!hasValidGps(shop)) return 'Coordinates not locked';
  const lat = Number(shop.latitude).toFixed(4);
  const lng = Number(shop.longitude).toFixed(4);
  return `${lat}° N, ${lng}° E`;
}

/**
 * Computes normalized (x, y) percentage inside the mini GPS inspector map
 * relative to registered shops so pins sit meaningfully inside the frame.
 */
export function getMiniMapPosition(shop, allShops = []) {
  if (!hasValidGps(shop)) return { x: 50, y: 50 };
  const valid = allShops.filter(hasValidGps);
  if (valid.length <= 1) return { x: 50, y: 50 };

  const lats = valid.map((s) => Number(s.latitude));
  const lngs = valid.map((s) => Number(s.longitude));
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const xRatio = maxLng > minLng ? (Number(shop.longitude) - minLng) / (maxLng - minLng) : 0.5;
  const yRatio = maxLat > minLat ? 1 - (Number(shop.latitude) - minLat) / (maxLat - minLat) : 0.5;

  return {
    x: Math.round(18 + xRatio * 64),
    y: Math.round(25 + yRatio * 55),
  };
}

export function isHighPriorityReport(report, openCountForBusiness = 1) {
  if (report?.status !== 'OPEN') return false;
  if (openCountForBusiness >= 2) return true;
  const text = `${report.reason || ''} ${report.description || ''}`.toLowerCase();
  return (
    text.includes('closed') ||
    text.includes('fake') ||
    text.includes('scam') ||
    text.includes('fraud')
  );
}
