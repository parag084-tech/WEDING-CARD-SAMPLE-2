interface OpeningCoverProps {
  opening: boolean;
  onOpen: () => void;
}

export function OpeningCover({ opening, onOpen }: OpeningCoverProps) {
  return (
    <div
      data-testid="opening-cover"
      className={`absolute inset-0 z-50 flex items-center justify-center overflow-hidden ${
        opening ? 'kankotri-open pointer-events-none' : ''
      }`}
    >
      {/* Left Maroon Silk Door */}
      <div
        aria-hidden="true"
        className="kankotri-door kankotri-door-left absolute inset-y-0 left-0 w-1/2 border-r border-[#C49A45]/70 shadow-[8px_0_32px_rgba(38,6,14,0.45)]"
        style={{
          background:
            'linear-gradient(155deg, #8F1E31 0%, #6D1423 58%, #4F0D18 100%)',
        }}
      >
        <div className="pointer-events-none absolute inset-3 right-1.5 rounded-l-[18px] border border-r-0 border-[#EBD295]/38" />
        <div className="pointer-events-none absolute inset-5 right-1.5 rounded-l-[14px] border border-r-0 border-dashed border-[#C49A45]/30" />
        {/* Delicate lotus corner motif top-left */}
        <svg
          className="pointer-events-none absolute top-7 left-6 h-11 w-11 opacity-42"
          viewBox="0 0 60 60"
        >
          <path d="M6,34 Q6,10 34,6 Q18,18 6,34 Z" fill="#EBD295" />
          <path d="M10,44 Q14,16 44,10" fill="none" stroke="#C49A45" strokeWidth="1.2" />
        </svg>
        {/* Bottom-left corner motif */}
        <svg
          className="pointer-events-none absolute bottom-7 left-6 h-11 w-11 -scale-y-100 opacity-42"
          viewBox="0 0 60 60"
        >
          <path d="M6,34 Q6,10 34,6 Q18,18 6,34 Z" fill="#EBD295" />
          <path d="M10,44 Q14,16 44,10" fill="none" stroke="#C49A45" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Right Maroon Silk Door */}
      <div
        aria-hidden="true"
        className="kankotri-door kankotri-door-right absolute inset-y-0 right-0 w-1/2 border-l border-[#C49A45]/70 shadow-[-8px_0_32px_rgba(38,6,14,0.45)]"
        style={{
          background:
            'linear-gradient(205deg, #8F1E31 0%, #6D1423 58%, #4F0D18 100%)',
        }}
      >
        <div className="pointer-events-none absolute inset-3 left-1.5 rounded-r-[18px] border border-l-0 border-[#EBD295]/38" />
        <div className="pointer-events-none absolute inset-5 left-1.5 rounded-r-[14px] border border-l-0 border-dashed border-[#C49A45]/30" />
        <svg
          className="pointer-events-none absolute top-7 right-6 h-11 w-11 -scale-x-100 opacity-42"
          viewBox="0 0 60 60"
        >
          <path d="M6,34 Q6,10 34,6 Q18,18 6,34 Z" fill="#EBD295" />
          <path d="M10,44 Q14,16 44,10" fill="none" stroke="#C49A45" strokeWidth="1.2" />
        </svg>
        <svg
          className="pointer-events-none absolute right-6 bottom-7 h-11 w-11 -scale-x-100 -scale-y-100 opacity-42"
          viewBox="0 0 60 60"
        >
          <path d="M6,34 Q6,10 34,6 Q18,18 6,34 Z" fill="#EBD295" />
          <path d="M10,44 Q14,16 44,10" fill="none" stroke="#C49A45" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Subtle gold seam monogram header */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-[18%] z-10 text-center transition-opacity duration-300 ${
          opening ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="font-guj-head text-[0.9rem] font-semibold tracking-wider text-[#F2D99B]">
          ॥ શ્રી ગણેશાય નમઃ ॥
        </div>
        <div className="mt-1 font-editorial text-[0.72rem] tracking-[0.28em] text-[#FFFBF2]/75 uppercase">
          Royal Wedding Invitation
        </div>
      </div>

      {/* Center Antique Gold Wax Seal Button */}
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open Royal Wedding Kankotri"
        className={`relative z-20 flex cursor-pointer flex-col items-center gap-5 border-none bg-transparent p-4 transition-all duration-350 ${
          opening ? 'scale-90 opacity-0' : 'hover:scale-[1.04]'
        }`}
      >
        <div className="relative flex h-[152px] w-[152px] items-center justify-center rounded-full">
          {/* Gentle gold ripple pulses */}
          <div
            aria-hidden="true"
            className="animate-seal-pulse absolute inset-0 rounded-full border-[1.5px] border-[#EBD295]/55"
          />
          <div
            aria-hidden="true"
            className="animate-seal-pulse-delayed absolute inset-0 rounded-full border border-[#C49A45]/45"
          />
          {/* Rotating dashed gold ring */}
          <div
            aria-hidden="true"
            className="animate-spin-medium absolute -inset-2.5 rounded-full border border-dashed border-[#EBD295]/48"
          />

          {/* Embossed Ivory & Gold Wedding Wax Seal */}
          <div
            className="flex h-[132px] w-[132px] flex-col items-center justify-center rounded-full border-[3px] border-[#8C6623] shadow-[0_14px_34px_rgba(24,4,8,0.55),inset_0_2px_10px_rgba(255,251,242,0.75)]"
            style={{
              background:
                'radial-gradient(circle at 35% 30%, #FFF8E6 0%, #E7CE8E 56%, #C49A45 100%)',
            }}
          >
            {/* Delicate lotus emblem */}
            <svg width="34" height="24" viewBox="0 0 68 48" aria-hidden="true" className="mb-0.5">
              <path
                d="M34,4 C40,16 42,28 34,36 C26,28 28,16 34,4 Z"
                fill="#7A1828"
              />
              <path
                d="M22,12 C28,18 32,26 32,36 C22,32 18,22 22,12 Z"
                fill="#9B2235"
              />
              <path
                d="M46,12 C40,18 36,26 36,36 C46,32 50,22 46,12 Z"
                fill="#9B2235"
              />
              <path d="M12,26 Q22,28 30,38 Q18,38 12,26 Z" fill="#7A1828" opacity="0.82" />
              <path d="M56,26 Q46,28 38,38 Q50,38 56,26 Z" fill="#7A1828" opacity="0.82" />
            </svg>
            <span className="font-editorial text-[1.52rem] leading-none font-bold tracking-[0.06em] text-[#6B1322]">
              A &amp; D
            </span>
            <span className="mt-1 text-[0.58rem] font-bold tracking-[0.22em] text-[#6B1322]/85 uppercase">
              Shubh Vivah
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1">
          <span className="rounded-full border border-[#EBD295]/55 bg-[#4F0D18]/65 px-5 py-1.5 font-guj-head text-[0.94rem] font-bold text-[#F5DFA7] shadow-sm">
            કંકોત્રી ખોલો
          </span>
          <span className="mt-1 font-editorial text-[0.78rem] font-semibold tracking-[0.22em] text-[#FFFBF2]/85 uppercase">
            Tap Seal to Open
          </span>
        </div>
      </button>

      {/* Bottom wedding date crest */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-[14%] z-10 text-center transition-opacity duration-300 ${
          opening ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="mx-auto mb-1.5 h-px w-20 bg-[#EBD295]/45" />
        <div className="font-guj-head text-[0.82rem] font-semibold text-[#F5DFA7]/90">
          ૧૪ ફેબ્રુઆરી ૨૦૨૭
        </div>
      </div>
    </div>
  );
}
