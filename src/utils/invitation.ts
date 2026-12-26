import type {
  CountdownValues,
  InvitationState,
  KankotriConfig,
  RsvpFormData,
} from '../types/invitation';
import { createDefaultState, STORAGE_KEY } from './defaults';

export function wrapSceneIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export function computeCountdown(targetIso: string, nowMs: number = Date.now()): CountdownValues {
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) {
    return {
      days: '--',
      hours: '--',
      minutes: '--',
      seconds: '--',
      isComplete: false,
      isInvalid: true,
    };
  }

  const diff = Math.max(0, targetMs - nowMs);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    isComplete: diff === 0,
    isInvalid: false,
  };
}

export function sanitizePhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildMapsSearchUrl(venue: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.trim())}`;
}

export function buildRsvpMessage(config: KankotriConfig, form: RsvpFormData): string {
  const guestName = form.name.trim() || 'મહેમાન';
  const guests = form.guests.trim() || '2';
  return [
    `નમસ્તે ${config.familyTitle},`,
    `${config.groomName} & ${config.brideName} ના શુભ લગ્ન માટે RSVP:`,
    `નામ: ${guestName}`,
    `હાજરી: ${form.attendance}`,
    `સંખ્યા: ${guests}`,
  ].join('\n');
}

export function buildWhatsAppRsvpUrl(config: KankotriConfig, form: RsvpFormData): string {
  const phone = sanitizePhoneDigits(config.whatsapp);
  const message = buildRsvpMessage(config, form);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function escapeIcsValue(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function formatIcsUtc(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00Z`;
}

export function buildIcsContent(config: KankotriConfig): string {
  const parsed = new Date(config.weddingDateISO);
  const start = Number.isNaN(parsed.getTime()) ? new Date('2027-02-14T05:15:00Z') : parsed;
  const end = new Date(start.getTime() + 3 * 3_600_000);
  const location = config.events[2]?.venue || config.events[0]?.venue || '';

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//UTSAV//Celestial Diya Invitation//EN',
    'BEGIN:VEVENT',
    `DTSTART:${formatIcsUtc(start)}`,
    `DTEND:${formatIcsUtc(end)}`,
    `SUMMARY:${escapeIcsValue(`${config.groomName} & ${config.brideName} — શુભ લગ્ન`)}`,
    `LOCATION:${escapeIcsValue(location)}`,
    `DESCRIPTION:${escapeIcsValue(config.familyTitle)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function loadPersistedState(): InvitationState {
  const fallback = createDefaultState();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<InvitationState>;

    const mergedEvents = Array.isArray(parsed.config?.events) && parsed.config.events.length === 4
      ? parsed.config.events.map((ev, idx) => ({
          title: typeof ev?.title === 'string' ? ev.title : fallback.config.events[idx].title,
          time: typeof ev?.time === 'string' ? ev.time : fallback.config.events[idx].time,
          venue: typeof ev?.venue === 'string' ? ev.venue : fallback.config.events[idx].venue,
        }))
      : fallback.config.events;

    return {
      showWatermark:
        typeof parsed.showWatermark === 'boolean' ? parsed.showWatermark : fallback.showWatermark,
      blendGarba: typeof parsed.blendGarba === 'boolean' ? parsed.blendGarba : fallback.blendGarba,
      blendLagan: typeof parsed.blendLagan === 'boolean' ? parsed.blendLagan : fallback.blendLagan,
      config: {
        ...fallback.config,
        ...(parsed.config || {}),
        events: mergedEvents,
      },
      assets: {
        ...fallback.assets,
        ...(parsed.assets || {}),
      },
    };
  } catch {
    return fallback;
  }
}

export function persistState(state: InvitationState): { ok: boolean; assetsOmitted?: boolean } {
  if (typeof window === 'undefined') return { ok: false };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch {
    // Fallback when uploaded base64 media exceeds localStorage quota
    try {
      const textOnly: InvitationState = {
        ...state,
        assets: {
          cover: '',
          vivah: '',
          ganesh: '',
          haldi: '',
          garba: '',
          jamnvar: '',
          lagan: '',
          audio: '',
        },
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(textOnly));
      return { ok: true, assetsOmitted: true };
    } catch {
      return { ok: false };
    }
  }
}
