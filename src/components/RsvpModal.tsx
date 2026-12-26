import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { useState } from 'react';
import type { KankotriConfig, RsvpFormData } from '../types/invitation';
import { ATTENDANCE_OPTIONS } from '../utils/defaults';
import { buildRsvpMessage, buildWhatsAppRsvpUrl } from '../utils/invitation';

interface RsvpModalProps {
  open: boolean;
  config: KankotriConfig;
  onClose: () => void;
  onSent: () => void;
}

export function RsvpModal({ open, config, onClose, onSent }: RsvpModalProps) {
  const [form, setForm] = useState<RsvpFormData>({
    name: '',
    attendance: ATTENDANCE_OPTIONS[0].value,
    guests: '2',
  });
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const message = buildRsvpMessage(config, form);
  const waUrl = buildWhatsAppRsvpUrl(config, form);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2A1116]/60 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rsvp-dialog-title"
        className="flex w-full max-w-[390px] flex-col gap-3.5 overflow-hidden rounded-[22px] border-[1.5px] border-[#C49A45] bg-[#FFFBF2] text-[#2C1618] shadow-[0_24px_60px_rgba(62,16,24,0.34)]"
      >
        <div className="flex items-start justify-between gap-3 bg-gradient-to-r from-[#7A1828] to-[#982236] px-5 py-4 text-[#FFFBF2]">
          <div>
            <h3 id="rsvp-dialog-title" className="font-guj-head text-[1.1rem] font-bold">
              WhatsApp RSVP મોકલો
            </h3>
            <p className="mt-0.5 text-[0.76rem] text-[#F7E9C8]/90">
              {config.groomName} &amp; {config.brideName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close RSVP modal"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#F2D99B]/45 text-[#FFFBF2] transition-colors hover:bg-[#FFFBF2]/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-3 px-5 pb-5">
          <div className="flex flex-col gap-1">
            <label htmlFor="rsvp-name" className="text-[0.76rem] font-semibold text-[#5E2A31]">
              આપનું શુભ નામ (Guest Name)
            </label>
            <input
              id="rsvp-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="દા.ત. શ્રી અજયભાઈ પટેલ"
              className="w-full rounded-lg border border-[#C49A45]/55 bg-[#FFFFFF] px-3 py-2 text-[0.84rem] text-[#2C1618] placeholder:text-[#A0857C] focus:border-[#7A1828] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-[1fr_92px] gap-2.5">
            <div className="flex flex-col gap-1">
              <label htmlFor="rsvp-attend" className="text-[0.76rem] font-semibold text-[#5E2A31]">
                હાજરી (Attending)
              </label>
              <select
                id="rsvp-attend"
                value={form.attendance}
                onChange={(e) => setForm((prev) => ({ ...prev, attendance: e.target.value }))}
                className="w-full rounded-lg border border-[#C49A45]/55 bg-[#FFFFFF] px-2.5 py-2 text-[0.82rem] text-[#2C1618] focus:border-[#7A1828] focus:outline-none"
              >
                {ATTENDANCE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="rsvp-guests" className="text-[0.76rem] font-semibold text-[#5E2A31]">
                સંખ્યા (Guests)
              </label>
              <input
                id="rsvp-guests"
                type="text"
                inputMode="numeric"
                value={form.guests}
                onChange={(e) => setForm((prev) => ({ ...prev, guests: e.target.value }))}
                placeholder="2"
                className="w-full rounded-lg border border-[#C49A45]/55 bg-[#FFFFFF] px-3 py-2 text-[0.84rem] text-[#2C1618] tabular-nums focus:border-[#7A1828] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-[0.72rem] font-semibold tracking-wide text-[#7A564E] uppercase">
                Message Preview
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex cursor-pointer items-center gap-1 text-[0.72rem] font-semibold text-[#7A1828] hover:underline"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copied' : 'Copy text'}
              </button>
            </div>
            <pre
              data-testid="rsvp-preview"
              className="whitespace-pre-wrap rounded-lg border border-[#C49A45]/35 bg-[#F8EFE0] px-3 py-2 font-guj-body text-[0.76rem] leading-relaxed text-[#3A1E22]"
            >
              {message}
            </pre>
          </div>

          <div className="mt-1 flex gap-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                onSent();
                onClose();
              }}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-br from-[#8F1E31] to-[#6D1423] px-4 py-2 text-[0.84rem] font-bold text-[#FFFBF2] transition-opacity hover:opacity-95 whitespace-nowrap"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              WhatsApp પર મોકલો
            </a>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] cursor-pointer rounded-xl border border-[#C49A45]/65 bg-[#FFFBF2] px-4 py-2 text-[0.82rem] font-semibold text-[#7A1828] transition-colors hover:bg-[#F3E5CE] whitespace-nowrap"
            >
              રદ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
