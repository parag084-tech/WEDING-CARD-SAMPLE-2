import {
  Calendar,
  Download,
  Film,
  Image as ImageIcon,
  Music,
  RotateCcw,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import { useState, type ChangeEvent } from 'react';
import type {
  AssetKey,
  InvitationState,
  KankotriConfig,
  StudioTab,
  WeddingEvent,
} from '../types/invitation';
import { SCENE_META } from '../utils/defaults';

interface StudioPanelProps {
  state: InvitationState;
  activeTab: StudioTab;
  currentScene: number;
  isOpened: boolean;
  onTabChange: (tab: StudioTab) => void;
  onConfigChange: <K extends keyof KankotriConfig>(key: K, value: KankotriConfig[K]) => void;
  onEventChange: (index: number, patch: Partial<WeddingEvent>) => void;
  onFlagChange: (key: 'showWatermark' | 'blendGarba' | 'blendLagan', value: boolean) => void;
  onAssetUpload: (key: AssetKey, dataUrl: string, label: string) => void;
  onAssetRemove: (key: AssetKey, label: string) => void;
  onJumpScene: (index: number) => void;
  onEnterCleanRecord: () => void;
  onDownloadCleanHtml: () => void;
  onResetDefaults: () => void;
  onCloseMobile?: () => void;
  onNotify: (msg: string) => void;
}

const IMAGE_SLOTS: {
  key: Exclude<AssetKey, 'audio'>;
  label: string;
  hint: string;
  blendKey?: 'blendGarba' | 'blendLagan';
}[] = [
  { key: 'cover', label: 'Scene 1 — Cover BG', hint: '9:16 portrait recommended' },
  { key: 'vivah', label: 'Scene 2 — Vivah BG', hint: '9:16 portrait recommended' },
  { key: 'haldi', label: 'Scene 3 — Haldi Scene', hint: 'Shown inside gold arch frame' },
  {
    key: 'garba',
    label: 'Scene 4 — Garba Couple',
    hint: 'Circular ivory medallion',
    blendKey: 'blendGarba',
  },
  {
    key: 'lagan',
    label: 'Scene 5 — Lagan Couple',
    hint: 'Arched ivory medallion',
    blendKey: 'blendLagan',
  },
];

const TABS: { id: StudioTab; label: string; icon: typeof ImageIcon }[] = [
  { id: 'media', label: 'Media', icon: ImageIcon },
  { id: 'details', label: 'Details', icon: Type },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'export', label: 'Export', icon: Download },
];

export function StudioPanel({
  state,
  activeTab,
  currentScene,
  isOpened,
  onTabChange,
  onConfigChange,
  onEventChange,
  onFlagChange,
  onAssetUpload,
  onAssetRemove,
  onJumpScene,
  onEnterCleanRecord,
  onDownloadCleanHtml,
  onResetDefaults,
  onCloseMobile,
  onNotify,
}: StudioPanelProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFile = (key: AssetKey, label: string) => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAssetUpload(key, reader.result, label);
      }
    };
    reader.onerror = () => onNotify(`Could not read ${label}`);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="flex h-full flex-col bg-[#140D1E] text-[#FFFDF7]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#D8B05A]/22 px-4 py-3.5">
        <div>
          <h2 className="font-editorial text-[1.35rem] leading-none font-bold text-[#F3DC9B]">
            {onCloseMobile ? 'UTSAV Studio' : 'Invitation Editor'}
          </h2>
          <p className="mt-1 text-[0.74rem] text-[#DFD2C3]/70">
            Celestial Diya · Gujarati Kankotri
          </p>
        </div>
        {onCloseMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close Studio Editor"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#D8B05A]/45 text-[#F3DC9B] transition-colors hover:bg-[#D8B05A]/15"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Quick Scene Switcher */}
      <div className="border-b border-[#D8B05A]/16 px-4 py-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-[0.68rem] font-semibold tracking-wider text-[#DFD2C3]/65 uppercase">
            Preview Scene
          </span>
          <span className="text-[0.68rem] text-[#D8B05A]">
            {isOpened ? `${currentScene + 1} / ${SCENE_META.length}` : 'Cover Closed'}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1">
          {SCENE_META.map((sc) => {
            const active = isOpened && currentScene === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onJumpScene(sc.id)}
                className={`cursor-pointer truncate rounded-md border px-1 py-1.5 text-[0.67rem] font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#D8B05A] bg-[#D8B05A] text-[#140D1E]'
                    : 'border-[#D8B05A]/26 bg-[#FFFDF7]/4 text-[#DFD2C3] hover:border-[#D8B05A]/60 hover:text-[#F3DC9B]'
                }`}
              >
                {sc.id + 1}. {sc.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Studio Sections"
        className="grid grid-cols-4 gap-1 border-b border-[#D8B05A]/18 bg-[#191026] px-3 py-2"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(id)}
              className={`inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-[0.76rem] font-semibold transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#D8B05A] text-[#140D1E]'
                  : 'text-[#DFD2C3]/80 hover:bg-[#FFFDF7]/6 hover:text-[#F3DC9B]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Scrollable Body */}
      <div className="studio-scroll flex-1 overflow-y-auto px-4 py-4">
        {activeTab === 'media' ? (
          <div className="flex flex-col gap-3">
            {IMAGE_SLOTS.map((slot) => {
              const src = state.assets[slot.key];
              return (
                <div
                  key={slot.key}
                  className="flex flex-col gap-2 rounded-xl border border-[#D8B05A]/22 bg-[#FFFDF7]/[0.035] p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#D8B05A]/35 bg-[#1F152E]">
                      {src ? (
                        <img
                          src={src}
                          alt={slot.label}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="h-4 w-4 text-[#D8B05A]/60" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[0.8rem] font-semibold text-[#F3DC9B]">
                        {slot.label}
                      </div>
                      <div className="text-[0.7rem] text-[#DFD2C3]/65">{slot.hint}</div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <label className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#D8B05A]/45 bg-[#D8B05A]/12 px-2.5 text-[0.72rem] font-semibold text-[#F3DC9B] transition-colors hover:bg-[#D8B05A]/22 whitespace-nowrap">
                        <Upload className="h-3 w-3" />
                        {src ? 'Change' : 'Upload'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFile(slot.key, slot.label)}
                          className="sr-only"
                        />
                      </label>
                      {src ? (
                        <button
                          type="button"
                          onClick={() => onAssetRemove(slot.key, slot.label)}
                          aria-label={`Remove ${slot.label}`}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#8A1F31]/60 bg-[#8A1F31]/20 text-[#F8B4BF] transition-colors hover:bg-[#8A1F31]/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {slot.blendKey ? (
                    <label className="flex cursor-pointer items-center gap-2 border-t border-[#D8B05A]/12 pt-2 text-[0.74rem] text-[#DFD2C3]">
                      <input
                        type="checkbox"
                        checked={state[slot.blendKey]}
                        onChange={(e) => onFlagChange(slot.blendKey!, e.target.checked)}
                        className="h-4 w-4 accent-[#D8B05A]"
                      />
                      Blend white background (Multiply)
                    </label>
                  ) : null}
                </div>
              );
            })}

            {/* Audio upload */}
            <div className="flex items-center gap-3 rounded-xl border border-[#D8B05A]/22 bg-[#FFFDF7]/[0.035] p-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#D8B05A]/35 bg-[#1F152E]">
                <Music className="h-4 w-4 text-[#D8B05A]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[0.8rem] font-semibold text-[#F3DC9B]">Background Music</div>
                <div className="text-[0.7rem] text-[#DFD2C3]/65">
                  {state.assets.audio ? 'Audio track ready' : 'Optional MP3 / M4A soundtrack'}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <label className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#D8B05A]/45 bg-[#D8B05A]/12 px-2.5 text-[0.72rem] font-semibold text-[#F3DC9B] transition-colors hover:bg-[#D8B05A]/22 whitespace-nowrap">
                  <Upload className="h-3 w-3" />
                  {state.assets.audio ? 'Replace' : 'Upload'}
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleFile('audio', 'Background Music')}
                    className="sr-only"
                  />
                </label>
                {state.assets.audio ? (
                  <button
                    type="button"
                    onClick={() => onAssetRemove('audio', 'Background Music')}
                    aria-label="Remove Background Music"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#8A1F31]/60 bg-[#8A1F31]/20 text-[#F8B4BF] transition-colors hover:bg-[#8A1F31]/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'details' ? (
          <div className="flex flex-col gap-3">
            <Field label="Shloka" value={state.config.shloka} onChange={(v) => onConfigChange('shloka', v)} multiline />
            <Field label="Family Title" value={state.config.familyTitle} onChange={(v) => onConfigChange('familyTitle', v)} />
            <Field label="Welcome Line" value={state.config.welcomeLine} onChange={(v) => onConfigChange('welcomeLine', v)} />
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Groom Name" value={state.config.groomName} onChange={(v) => onConfigChange('groomName', v)} />
              <Field label="Bride Name" value={state.config.brideName} onChange={(v) => onConfigChange('brideName', v)} />
            </div>
            <Field label="Kuldevi Blessing Line" value={state.config.kuldeviLine} onChange={(v) => onConfigChange('kuldeviLine', v)} multiline />
            <Field label="Groom Parents (વરપક્ષ)" value={state.config.groomParents} onChange={(v) => onConfigChange('groomParents', v)} />
            <Field label="Bride Parents (કન્યાપક્ષ)" value={state.config.brideParents} onChange={(v) => onConfigChange('brideParents', v)} />
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Wedding Date Label" value={state.config.weddingDateText} onChange={(v) => onConfigChange('weddingDateText', v)} />
              <Field label="Countdown ISO" value={state.config.weddingDateISO} onChange={(v) => onConfigChange('weddingDateISO', v)} />
            </div>
            <div className="mt-1 border-t border-[#D8B05A]/18 pt-3">
              <div className="mb-2 text-[0.72rem] font-semibold tracking-wider text-[#F3DC9B] uppercase">
                RSVP &amp; Contact Numbers
              </div>
              <div className="flex flex-col gap-2.5">
                <Field label="WhatsApp Number (with country code, e.g. 91...)" value={state.config.whatsapp} onChange={(v) => onConfigChange('whatsapp', v)} />
                <div className="grid grid-cols-2 gap-2.5">
                  <Field label="Call Groom Side" value={state.config.callGroom} onChange={(v) => onConfigChange('callGroom', v)} />
                  <Field label="Call Bride Side" value={state.config.callBride} onChange={(v) => onConfigChange('callBride', v)} />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'events' ? (
          <div className="flex flex-col gap-4">
            {/* Haldi */}
            <div className="flex flex-col gap-2.5 rounded-xl border border-[#D8B05A]/22 bg-[#FFFDF7]/[0.035] p-3">
              <h3 className="font-editorial text-[1.02rem] font-bold text-[#F3DC9B]">
                Scene 3 · Haldi Rasam (હલ્દી રસમ)
              </h3>
              <Field label="Date & Time" value={state.config.haldiDateTime} onChange={(v) => onConfigChange('haldiDateTime', v)} />
              <Field label="Venue" value={state.config.haldiVenue} onChange={(v) => onConfigChange('haldiVenue', v)} />
              <Field label="Dress Code" value={state.config.haldiDress} onChange={(v) => onConfigChange('haldiDress', v)} />
            </div>

            {/* Garba */}
            <div className="flex flex-col gap-2.5 rounded-xl border border-[#D8B05A]/22 bg-[#FFFDF7]/[0.035] p-3">
              <h3 className="font-editorial text-[1.02rem] font-bold text-[#F3DC9B]">
                Scene 4 · Raas Garba (રાસ ગરબા)
              </h3>
              <Field label="Date & Time" value={state.config.garbaDateTime} onChange={(v) => onConfigChange('garbaDateTime', v)} />
              <Field label="Venue" value={state.config.garbaVenue} onChange={(v) => onConfigChange('garbaVenue', v)} />
              <Field label="Dress Code" value={state.config.garbaDress} onChange={(v) => onConfigChange('garbaDress', v)} />
            </div>

            {/* 4 Lagan Ceremony Tabs */}
            <div className="flex flex-col gap-2.5">
              <h3 className="font-editorial text-[1.02rem] font-bold text-[#F3DC9B]">
                Scene 5 · Ceremony Schedule Tabs
              </h3>
              {state.config.events.map((ev, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-2 rounded-xl border border-[#D8B05A]/22 bg-[#FFFDF7]/[0.035] p-3"
                >
                  <div className="text-[0.7rem] font-semibold tracking-wider text-[#D8B05A] uppercase">
                    Tab {idx + 1}
                  </div>
                  <Field label="Title" value={ev.title} onChange={(v) => onEventChange(idx, { title: v })} />
                  <Field label="Date & Time" value={ev.time} onChange={(v) => onEventChange(idx, { time: v })} />
                  <Field label="Venue" value={ev.venue} onChange={(v) => onEventChange(idx, { venue: v })} />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === 'export' ? (
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-2.5 rounded-xl border border-[#D8B05A]/22 bg-[#FFFDF7]/[0.035] p-3.5">
              <h3 className="font-editorial text-[1.02rem] font-bold text-[#F3DC9B]">
                Preview Protection
              </h3>
              <label className="flex cursor-pointer items-center gap-2.5 text-[0.8rem] text-[#FFFDF7]/90">
                <input
                  type="checkbox"
                  checked={state.showWatermark}
                  onChange={(e) => onFlagChange('showWatermark', e.target.checked)}
                  className="h-4 w-4 accent-[#D8B05A]"
                />
                Show diagonal &ldquo;SAMPLE DEMO&rdquo; watermark
              </label>
              <p className="text-[0.72rem] leading-relaxed text-[#DFD2C3]/65">
                Turn this off before downloading the final invitation file for delivery.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 rounded-xl border border-[#D8B05A]/22 bg-[#FFFDF7]/[0.035] p-3.5">
              <h3 className="font-editorial text-[1.02rem] font-bold text-[#F3DC9B]">
                Recording &amp; Delivery
              </h3>
              <button
                type="button"
                onClick={onEnterCleanRecord}
                className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D8B05A]/55 bg-[#FFFDF7]/6 px-4 py-2 text-[0.83rem] font-semibold text-[#FFFDF7] transition-colors hover:bg-[#FFFDF7]/12"
              >
                <Film className="h-4 w-4 text-[#F3DC9B]" />
                Clean Record Mode
              </button>
              <p className="text-[0.72rem] leading-relaxed text-[#DFD2C3]/65">
                Hides all editor controls and plays the 9:16 stage full height for screen recording. Press Esc or double-tap top-right to exit.
              </p>

              <button
                type="button"
                onClick={onDownloadCleanHtml}
                className="mt-1 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#F3DC9B] to-[#D8B05A] px-4 py-2.5 text-[0.85rem] font-bold text-[#140D1E] transition-opacity hover:opacity-95"
              >
                <Download className="h-4 w-4" />
                Download Final Clean HTML
              </button>
              <p className="text-[0.72rem] leading-relaxed text-[#DFD2C3]/65">
                Generates a standalone <span className="font-mono text-[#F3DC9B]">utsav-celestial-smooth-final.html</span> file with all text, uploaded images, and music embedded and all Studio UI removed.
              </p>
            </div>

            <div className="flex flex-col gap-2 rounded-xl border border-[#D8B05A]/18 bg-[#FFFDF7]/[0.025] p-3.5">
              <div className="text-[0.76rem] font-semibold text-[#DFD2C3]">Reset Workspace</div>
              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetDefaults();
                      setConfirmReset(false);
                    }}
                    className="flex-1 cursor-pointer rounded-lg bg-[#8A1F31] px-3 py-2 text-[0.78rem] font-bold text-[#FFFDF7] hover:bg-[#a1263b]"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer rounded-lg border border-[#D8B05A]/40 px-3 py-2 text-[0.78rem] text-[#DFD2C3] hover:bg-[#FFFDF7]/8"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#D8B05A]/30 bg-transparent px-3 py-1.5 text-[0.78rem] font-medium text-[#DFD2C3] transition-colors hover:border-[#D8B05A]/60 hover:text-[#F3DC9B]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore Default Sample Data
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}

function Field({ label, value, onChange, multiline }: FieldProps) {
  const id = `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[0.73rem] text-[#DFD2C3]/85">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full resize-y rounded-lg border border-[#D8B05A]/32 bg-black/38 px-2.5 py-2 text-[0.81rem] leading-snug text-[#FFFDF7] focus:border-[#F3DC9B] focus:outline-none"
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-[#D8B05A]/32 bg-black/38 px-2.5 py-2 text-[0.81rem] text-[#FFFDF7] focus:border-[#F3DC9B] focus:outline-none"
        />
      )}
    </div>
  );
}
