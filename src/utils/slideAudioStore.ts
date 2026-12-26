import type { SlideTrack } from '../types/invitation';

const DB_NAME = 'utsav_slide_audio_db_v1';
const STORE_NAME = 'tracks';
const DB_VERSION = 1;

interface StoredTrackRecord {
  slideId: number;
  name: string;
  source: 'file' | 'url';
  blob?: Blob;
  url?: string;
  sizeBytes?: number;
}

export function isValidAudioUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractTrackLabelFromUrl(raw: string): string {
  const trimmed = raw.trim();
  try {
    const parsed = new URL(trimmed);
    const segments = parsed.pathname.split('/').filter(Boolean);
    const last = segments[segments.length - 1];
    if (last) {
      return decodeURIComponent(last).slice(0, 48);
    }
    return parsed.hostname;
  } catch {
    return 'Custom Audio Link';
  }
}

export function formatAudioSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'slideId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function recordToTrack(rec: StoredTrackRecord): SlideTrack | null {
  if (rec.source === 'file' && rec.blob) {
    return {
      slideId: rec.slideId,
      name: rec.name,
      source: 'file',
      url: URL.createObjectURL(rec.blob),
      sizeBytes: rec.sizeBytes ?? rec.blob.size,
    };
  }
  if (rec.source === 'url' && rec.url && isValidAudioUrl(rec.url)) {
    return {
      slideId: rec.slideId,
      name: rec.name || extractTrackLabelFromUrl(rec.url),
      source: 'url',
      url: rec.url,
    };
  }
  return null;
}

export async function loadAllSlideTracks(): Promise<Record<number, SlideTrack>> {
  const db = await openAudioDb();
  if (!db) return {};
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result || []) as StoredTrackRecord[];
        const map: Record<number, SlideTrack> = {};
        for (const rec of rows) {
          const track = recordToTrack(rec);
          if (track) map[rec.slideId] = track;
        }
        resolve(map);
      };
      req.onerror = () => resolve({});
    } catch {
      resolve({});
    }
  });
}

export async function saveSlideAudioFile(slideId: number, file: File): Promise<SlideTrack> {
  const record: StoredTrackRecord = {
    slideId,
    name: file.name,
    source: 'file',
    blob: file,
    sizeBytes: file.size,
  };
  const db = await openAudioDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  return {
    slideId,
    name: file.name,
    source: 'file',
    url: URL.createObjectURL(file),
    sizeBytes: file.size,
  };
}

export async function saveSlideAudioUrl(
  slideId: number,
  rawUrl: string,
  customName?: string,
): Promise<SlideTrack> {
  const cleanUrl = rawUrl.trim();
  const label = customName?.trim() || extractTrackLabelFromUrl(cleanUrl);
  const record: StoredTrackRecord = {
    slideId,
    name: label,
    source: 'url',
    url: cleanUrl,
  };
  const db = await openAudioDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  return {
    slideId,
    name: label,
    source: 'url',
    url: cleanUrl,
  };
}

export async function removeSlideTrack(slideId: number): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(slideId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
