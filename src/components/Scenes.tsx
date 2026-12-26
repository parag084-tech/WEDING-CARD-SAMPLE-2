import { Calendar, Mail, MapPin, Phone } from 'lucide-react';
import type { CountdownValues, InvitationState } from '../types/invitation';
import { buildMapsSearchUrl } from '../utils/invitation';

interface ScenesProps {
  state: InvitationState;
  activeScene: number;
  activeEventTab: number;
  countdown: CountdownValues;
  onSelectEventTab: (idx: number) => void;
  onDownloadIcs: () => void;
  onOpenRsvp: () => void;
}

function sceneClass(isActive: boolean): string {
  return `absolute inset-0 h-full w-full overflow-hidden transition-[opacity,transform,visibility] duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
    isActive
      ? 'scene-active visible pointer-events-auto z-10 translate-x-0 opacity-100'
      : 'scene-inactive invisible pointer-events-none z-0 translate-x-3 opacity-0'
  }`;
}

function formatEventTabLabel(title: string): string {
  const beforeSlash = title.split('/')[0].trim();
  if (beforeSlash.length > 12 && beforeSlash.endsWith('મુહૂર્ત')) {
    return beforeSlash.replace(/\s*મુહૂર્ત$/, '').trim();
  }
  return beforeSlash;
}

function splitShloka(text: string): [string, string] | null {
  if (!text.includes(' | ')) return null;
  const parts = text.split(' | ');
  return [`${parts[0]} |`, parts.slice(1).join(' | ')];
}

export function Scenes({
  state,
  activeScene,
  activeEventTab,
  countdown,
  onSelectEventTab,
  onDownloadIcs,
  onOpenRsvp,
}: ScenesProps) {
  const { config, assets, blendGarba, blendLagan } = state;
  const activeEvent = config.events[activeEventTab] || config.events[0];
  const shlokaLines = splitShloka(config.shloka);

  return (
    <div className="relative h-full w-full">
      {/* =================================================================
          SCENE 1: ROYAL COVER — Sunlit Ivory Silk & Floral Mandap Poster
          ================================================================= */}
      <section
        aria-label="Scene 1: Royal Cover"
        aria-hidden={activeScene !== 0}
        className={sceneClass(activeScene === 0)}
        style={{ background: '#FAF2E4' }}
      >
        {assets.cover ? (
          <img
            src={assets.cover}
            alt="Sunlit ivory silk wedding mandap frame with pink roses, jasmine garlands, and brass bells"
            referrerPolicy="no-referrer"
            className="animate-ken-burns absolute inset-0 h-full w-full object-cover"
          />
        ) : null}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-[30%] bottom-[13%] rounded-[24px]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(255,251,242,0.88) 0%, rgba(255,251,242,0.58) 65%, rgba(255,251,242,0) 100%)',
          }}
        />

        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-11 pt-[28%] pb-[13%] text-center">
          <svg
            width="36"
            height="26"
            viewBox="0 0 72 52"
            aria-hidden="true"
            className="scene-reveal reveal-d1 mb-2"
          >
            <path d="M36,4 C42,18 45,30 36,40 C27,30 30,18 36,4 Z" fill="#7A1828" />
            <path d="M23,14 C30,20 34,29 34,40 C23,36 18,24 23,14 Z" fill="#A52A3C" />
            <path d="M49,14 C42,20 38,29 38,40 C49,36 54,24 49,14 Z" fill="#A52A3C" />
            <path d="M12,28 Q23,30 31,42 Q18,41 12,28 Z" fill="#C49A45" />
            <path d="M60,28 Q49,30 41,42 Q54,41 60,28 Z" fill="#C49A45" />
          </svg>

          <p className="scene-reveal reveal-d1 font-guj-head text-[0.66rem] leading-[1.6] font-semibold text-[#7A1828]">
            {shlokaLines ? (
              <>
                <span className="block whitespace-nowrap">{shlokaLines[0]}</span>
                <span className="block whitespace-nowrap">{shlokaLines[1]}</span>
              </>
            ) : (
              config.shloka
            )}
          </p>

          <div className="scene-reveal reveal-d2 my-2.5 flex w-28 items-center gap-2" aria-hidden="true">
            <div className="h-px flex-1 bg-[#C49A45]/75" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#7A1828]" />
            <div className="h-px flex-1 bg-[#C49A45]/75" />
          </div>

          <h1 className="scene-reveal reveal-d2 font-guj-head text-[1.48rem] font-extrabold text-[#7A1828]">
            {config.familyTitle}
          </h1>
          <p className="scene-reveal reveal-d2 mt-0.5 text-[0.8rem] font-medium text-[#5A3430]">
            {config.welcomeLine}
          </p>

          <div className="scene-reveal reveal-d3 my-3.5 flex flex-col items-center gap-0.5">
            <div className="font-guj-head text-[1.92rem] leading-tight font-extrabold text-[#2C1618]">
              {config.groomName}
            </div>
            <div className="flex items-center gap-2 font-editorial text-[0.95rem] font-bold tracking-[0.14em] text-[#7A1828] uppercase">
              <span className="h-px w-6 bg-[#C49A45]" />
              <span>&amp;</span>
              <span className="h-px w-6 bg-[#C49A45]" />
            </div>
            <div className="font-guj-head text-[1.92rem] leading-tight font-extrabold text-[#2C1618]">
              {config.brideName}
            </div>
          </div>

          <div className="scene-reveal reveal-d4 relative overflow-hidden rounded-full border border-[#C49A45] bg-[#7A1828] px-5 py-1.5 font-guj-head text-[0.82rem] font-bold text-[#F9E8BE] shadow-[0_6px_18px_rgba(122,24,40,0.25)]">
            <span
              aria-hidden="true"
              className="animate-shimmer pointer-events-none absolute inset-y-0 left-0 w-12"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,251,242,0) 0%, rgba(255,251,242,0.35) 50%, rgba(255,251,242,0) 100%)',
              }}
            />
            <span className="relative">{config.weddingDateText}</span>
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 2: SHUBH VIVAH — Courtyard Arch + Side-by-Side Families
          ================================================================= */}
      <section
        aria-label="Scene 2: Shubh Vivah"
        aria-hidden={activeScene !== 1}
        className={sceneClass(activeScene === 1)}
        style={{ background: '#FAF2E4' }}
      >
        {assets.vivah ? (
          <img
            src={assets.vivah}
            alt="Sunlit heritage sandstone palace courtyard framed by floral ivory arches"
            referrerPolicy="no-referrer"
            className="animate-ken-burns absolute inset-0 h-full w-full object-cover"
          />
        ) : null}

        <div className="relative z-10 flex h-full w-full flex-col items-center justify-end px-5 pt-16 pb-[74px]">
          <div className="scene-reveal reveal-d1 relative flex w-full flex-col gap-2.5 overflow-hidden rounded-[22px] border-[1.5px] border-[#C49A45]/85 bg-[#FFFBF2]/93 px-4 py-4 text-center text-[#2C1618] shadow-[0_14px_34px_rgba(88,42,32,0.18)] backdrop-blur-[2px]">
            <div className="flex flex-col items-center">
              <span className="font-editorial text-[0.72rem] font-bold tracking-[0.24em] text-[#9A6E24] uppercase">
                With Blessings
              </span>
              <h2 className="font-guj-head text-[1.45rem] font-extrabold text-[#7A1828]">
                શુભ વિવાહ
              </h2>
            </div>

            <p className="scene-reveal reveal-d2 text-[0.76rem] leading-[1.52] text-[#4A2B28]">
              {config.kuldeviLine}
            </p>

            <div className="scene-reveal reveal-d3 grid grid-cols-[1fr_1px_1fr] items-stretch gap-2.5 rounded-xl border border-[#C49A45]/38 bg-[#FAF2E4]/90 px-2.5 py-3 text-center">
              <div className="flex flex-col justify-center gap-0.5">
                <span className="text-[0.66rem] font-bold tracking-[0.14em] text-[#9A6E24] uppercase">
                  Groom Side
                </span>
                <strong className="font-guj-head text-[0.8rem] font-bold text-[#7A1828]">
                  વરપક્ષ
                </strong>
                <p className="mt-0.5 text-[0.72rem] leading-[1.42] text-[#2C1618]">
                  {config.groomParents}
                </p>
              </div>

              <div className="bg-[#C49A45]/45" aria-hidden="true" />

              <div className="flex flex-col justify-center gap-0.5">
                <span className="text-[0.66rem] font-bold tracking-[0.14em] text-[#9A6E24] uppercase">
                  Bride Side
                </span>
                <strong className="font-guj-head text-[0.8rem] font-bold text-[#7A1828]">
                  કન્યાપક્ષ
                </strong>
                <p className="mt-0.5 text-[0.72rem] leading-[1.42] text-[#2C1618]">
                  {config.brideParents}
                </p>
              </div>
            </div>

            <div className="scene-reveal reveal-d4 flex items-center justify-center gap-2 pt-0.5 font-guj-head text-[1.06rem] font-extrabold text-[#7A1828]">
              <span>{config.groomName}</span>
              <span className="text-[0.78rem] font-semibold text-[#9A6E24]">સંગ</span>
              <span>{config.brideName}</span>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 3: GANESH STHAPAN — Sacred Ivory & Vermilion Pooja Slide
          NEW dedicated function slide with watercolor Lord Ganesha
          ================================================================= */}
      <section
        aria-label="Scene 3: Ganesh Sthapan"
        aria-hidden={activeScene !== 2}
        className={sceneClass(activeScene === 2)}
        style={{
          background: 'linear-gradient(172deg, #FFFBF2 0%, #FBECE2 56%, #F3D5C1 100%)',
        }}
      >
        {/* Fine double-border sacred stationery frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#C49A45]/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-[16px] border border-dashed border-[#A63A2E]/24"
        />

        <div className="relative z-10 flex h-full w-full flex-col justify-between px-5 pt-14 pb-[74px] text-center text-[#3D1B1A]">
          <div className="scene-reveal reveal-d1 flex flex-col items-center">
            <div className="font-guj-head text-[0.74rem] font-bold tracking-[0.12em] text-[#9E2B25]">
              ॥ શ્રી ગણેશાય નમઃ ॥
            </div>
            <h2 className="mt-0.5 font-guj-head text-[1.68rem] leading-tight font-extrabold text-[#7A1828]">
              ગણેશ સ્થાપન
            </h2>
            <div className="mt-1 flex items-center gap-2 text-[0.68rem] font-bold tracking-[0.16em] text-[#9A6E24] uppercase">
              <span className="h-px w-6 bg-[#C49A45]/60" />
              <span>01 · Manglik Poojan</span>
              <span className="h-px w-6 bg-[#C49A45]/60" />
            </div>
          </div>

          {/* Framed Arched Ivory Pooja Medallion */}
          <div className="relative flex flex-1 items-center justify-center py-2">
            <div
              aria-hidden="true"
              className="animate-spin-slow pointer-events-none absolute h-[306px] w-[306px] rounded-full border border-dashed border-[#C49A45]/48"
            />
            <div
              className="scene-reveal reveal-d2 relative w-[86%] max-w-[288px] p-[5px] shadow-[0_18px_38px_rgba(122,24,40,0.18)]"
              style={{
                borderRadius: '150px 150px 26px 26px',
                background: 'linear-gradient(145deg, #FBF2DB, #C49A45, #9E6E24)',
              }}
            >
              <div
                className="relative flex aspect-square w-full items-center justify-center overflow-hidden border-2 border-[#FFFBF2] bg-[#FCF7ED] p-2"
                style={{ borderRadius: 'inherit' }}
              >
                <div
                  aria-hidden="true"
                  className="animate-shimmer pointer-events-none absolute inset-y-0 left-0 z-10 w-16"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,253,247,0) 0%, rgba(255,253,247,0.45) 50%, rgba(255,253,247,0) 100%)',
                  }}
                />
                {assets.ganesh ? (
                  <img
                    src={assets.ganesh}
                    alt="Watercolor Lord Ganesha seated with sacred brass kalash, mango leaves, modak, and floral arch"
                    referrerPolicy="no-referrer"
                    className="animate-haldi-breathe h-[98%] w-[98%] object-contain mix-blend-multiply"
                  />
                ) : null}
              </div>
            </div>
          </div>

          {/* Bottom Pooja Muhurat Strip */}
          <div className="scene-reveal reveal-d3 flex items-center justify-between gap-3 rounded-2xl border border-[#C49A45]/75 bg-[#FFFBF2]/95 px-4 py-3 text-left shadow-[0_10px_24px_rgba(122,24,40,0.1)]">
            <div className="min-w-0">
              <div className="text-[0.8rem] font-bold text-[#7A1828]">{config.ganeshDateTime}</div>
              <div className="mt-0.5 text-[0.72rem] text-[#522D28]">
                {config.ganeshVenue}
                {config.ganeshNote ? ` · ${config.ganeshNote}` : ''}
              </div>
            </div>
            <a
              href={buildMapsSearchUrl(config.ganeshVenue)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-[#7A1828] px-3.5 py-1.5 text-[0.74rem] font-bold text-[#FFFBF2] transition-opacity hover:opacity-92 whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              Map
            </a>
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 4: HALDI RASAM — Sunlit Asymmetric Editorial Layout
          ================================================================= */}
      <section
        aria-label="Scene 4: Haldi Rasam"
        aria-hidden={activeScene !== 3}
        className={sceneClass(activeScene === 3)}
        style={{
          background: 'linear-gradient(168deg, #FFFBF0 0%, #FCE9BA 58%, #EFC563 100%)',
        }}
      >
        <div className="relative z-10 flex h-full w-full flex-col justify-between px-5 pt-14 pb-[74px] text-[#3E2206]">
          <div className="scene-reveal reveal-d1 flex items-end justify-between border-b border-[#B87F1B]/35 pb-2.5">
            <div className="text-left">
              <div className="font-editorial text-[0.74rem] font-bold tracking-[0.2em] text-[#8E5306] uppercase">
                Ceremony II · Pithi
              </div>
              <h2 className="font-guj-head text-[1.72rem] leading-tight font-extrabold text-[#5E2804]">
                હલ્દી રસમ
              </h2>
            </div>
            <div className="rounded-lg border border-[#B87F1B]/45 bg-[#FFFBF2]/75 px-2.5 py-1 text-right">
              <div className="font-editorial text-[1.15rem] leading-none font-bold text-[#7A1828]">
                02
              </div>
              <div className="text-[0.58rem] font-bold tracking-widest text-[#8E5306] uppercase">
                Day 1
              </div>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center py-2">
            <div
              className="scene-reveal reveal-d2 relative w-[88%] max-w-[300px] p-[5px] shadow-[0_18px_36px_rgba(124,68,8,0.26)]"
              style={{
                borderRadius: '140px 140px 22px 22px',
                background: 'linear-gradient(145deg, #FFF6D6, #C49A45, #9A6010)',
              }}
            >
              <div
                className="relative aspect-[1/1.04] w-full overflow-hidden border-2 border-[#FFFBF0] bg-[#FFF8E4]"
                style={{ borderRadius: 'inherit' }}
              >
                <div
                  aria-hidden="true"
                  className="animate-shimmer pointer-events-none absolute inset-y-0 left-0 z-10 w-16"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,253,247,0) 0%, rgba(255,253,247,0.42) 50%, rgba(255,253,247,0) 100%)',
                  }}
                />
                {assets.haldi ? (
                  <img
                    src={assets.haldi}
                    alt="Gujarati Haldi ceremony with family, turmeric urli bowl, and marigold garlands"
                    referrerPolicy="no-referrer"
                    className="animate-haldi-breathe h-full w-full object-cover"
                  />
                ) : null}
              </div>
            </div>
          </div>

          <div className="scene-reveal reveal-d3 flex items-center justify-between gap-3 rounded-2xl border border-[#C49A45]/75 bg-[#FFFBF2]/95 px-4 py-3 shadow-[0_8px_20px_rgba(92,38,6,0.12)]">
            <div className="min-w-0 text-left">
              <div className="text-[0.8rem] font-bold text-[#7A1828]">{config.haldiDateTime}</div>
              <div className="mt-0.5 text-[0.73rem] text-[#4E2A06]">
                {config.haldiVenue}
                {config.haldiDress ? ` · ${config.haldiDress}` : ''}
              </div>
            </div>
            <a
              href={buildMapsSearchUrl(config.haldiVenue)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-[#7A1828] px-3.5 py-1.5 text-[0.74rem] font-bold text-[#FFFBF2] transition-opacity hover:opacity-92 whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              Map
            </a>
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 5: RAAS GARBA — Bridal Crimson & Antique Gold Festive Arch
          ================================================================= */}
      <section
        aria-label="Scene 5: Raas Garba"
        aria-hidden={activeScene !== 4}
        className={sceneClass(activeScene === 4)}
        style={{
          background: 'radial-gradient(circle at 50% 34%, #8F1D32 0%, #631122 62%, #470A17 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[18px] border border-[#EBD295]/28"
        />

        <div className="relative z-10 flex h-full w-full flex-col justify-between px-5 pt-14 pb-[74px] text-[#FFFBF2]">
          <div className="scene-reveal reveal-d1 flex items-end justify-between border-b border-[#EBD295]/30 pb-2.5">
            <div className="rounded-lg border border-[#EBD295]/40 bg-[#470A17]/55 px-2.5 py-1 text-left">
              <div className="font-editorial text-[1.15rem] leading-none font-bold text-[#F5DFA7]">
                03
              </div>
              <div className="text-[0.58rem] font-bold tracking-widest text-[#EBD295]/85 uppercase">
                Sangeet
              </div>
            </div>
            <div className="text-right">
              <div className="font-editorial text-[0.74rem] font-bold tracking-[0.2em] text-[#EBD295] uppercase">
                Ceremony III · Raas Night
              </div>
              <h2 className="font-guj-head text-[1.72rem] leading-tight font-extrabold text-[#FFF6DE]">
                રાસ ગરબા
              </h2>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center py-2">
            <div className="scene-reveal reveal-d2 relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="animate-spin-medium pointer-events-none absolute -inset-3.5 rounded-full border-[1.5px] border-dashed border-[#F5DFA7]/40"
              />
              <div
                aria-hidden="true"
                className="animate-frame-glow pointer-events-none absolute -inset-1.5 rounded-full border border-[#EBD295]/45"
              />
              <div className="relative flex h-[268px] w-[268px] items-center justify-center overflow-hidden rounded-full border-[3px] border-[#EBD295] bg-[#FFFBF2] p-2 shadow-[0_18px_42px_rgba(32,4,10,0.48)]">
                {assets.garba ? (
                  <img
                    src={assets.garba}
                    alt="Gujarati couple dancing Raas Garba with golden dandiya sticks"
                    referrerPolicy="no-referrer"
                    className={`animate-garba-dance h-[98%] w-[98%] object-contain ${
                      blendGarba ? 'mix-blend-multiply' : ''
                    }`}
                  />
                ) : null}
              </div>
            </div>
          </div>

          <div className="scene-reveal reveal-d3 flex items-center justify-between gap-3 rounded-2xl border border-[#EBD295]/75 bg-[#FFFBF2] px-4 py-3 text-[#2C1618] shadow-[0_12px_28px_rgba(32,4,10,0.34)]">
            <div className="min-w-0 text-left">
              <div className="text-[0.8rem] font-bold text-[#7A1828]">{config.garbaDateTime}</div>
              <div className="mt-0.5 text-[0.73rem] text-[#4A2B28]">
                {config.garbaVenue}
                {config.garbaDress ? ` · ${config.garbaDress}` : ''}
              </div>
            </div>
            <a
              href={buildMapsSearchUrl(config.garbaVenue)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-[#7A1828] px-3.5 py-1.5 text-[0.74rem] font-bold text-[#FFFBF2] transition-opacity hover:opacity-92 whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              Map
            </a>
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 6: JAMNVAR — Sage Emerald & Ivory Royal Wedding Feast
          NEW dedicated function slide with watercolor Gujarati Thali
          ================================================================= */}
      <section
        aria-label="Scene 6: Jamnvar Feast"
        aria-hidden={activeScene !== 5}
        className={sceneClass(activeScene === 5)}
        style={{
          background: 'linear-gradient(168deg, #FBF8EE 0%, #E7EEE0 55%, #CCD9C1 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#2B5B40]/26"
        />

        <div className="relative z-10 flex h-full w-full flex-col justify-between px-5 pt-14 pb-[74px] text-[#1F3A2B]">
          {/* Asymmetric Banquet Header */}
          <div className="scene-reveal reveal-d1 flex items-end justify-between border-b border-[#2B5B40]/30 pb-2.5">
            <div className="text-left">
              <div className="font-editorial text-[0.74rem] font-bold tracking-[0.2em] text-[#2B5B40] uppercase">
                Royal Wedding Feast · સ્નેહભોજન
              </div>
              <h2 className="font-guj-head text-[1.72rem] leading-tight font-extrabold text-[#1E442F]">
                જમણવાર
              </h2>
            </div>
            <div className="rounded-lg border border-[#2B5B40]/40 bg-[#FFFBF2]/80 px-2.5 py-1 text-right">
              <div className="font-editorial text-[1.15rem] leading-none font-bold text-[#7A1828]">
                04
              </div>
              <div className="text-[0.58rem] font-bold tracking-widest text-[#2B5B40] uppercase">
                Feast
              </div>
            </div>
          </div>

          {/* Center Royal Platter Medallion */}
          <div className="flex flex-1 items-center justify-center py-2">
            <div className="scene-reveal reveal-d2 relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="animate-spin-reverse pointer-events-none absolute -inset-3.5 rounded-full border-[1.5px] border-dashed border-[#C49A45]/55"
              />
              <div className="relative flex h-[278px] w-[278px] items-center justify-center overflow-hidden rounded-full border-[3px] border-[#C49A45] bg-[#FFFBF2] p-2.5 shadow-[0_18px_40px_rgba(30,68,47,0.2)]">
                <div
                  aria-hidden="true"
                  className="animate-shimmer pointer-events-none absolute inset-y-0 left-0 z-10 w-16"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(255,253,247,0) 0%, rgba(255,253,247,0.4) 50%, rgba(255,253,247,0) 100%)',
                  }}
                />
                {assets.jamnvar ? (
                  <img
                    src={assets.jamnvar}
                    alt="Watercolor royal Gujarati wedding thali feast with sweets, puris, brass goblet, and roses"
                    referrerPolicy="no-referrer"
                    className="animate-haldi-breathe h-[98%] w-[98%] object-contain mix-blend-multiply"
                  />
                ) : null}
              </div>
            </div>
          </div>

          {/* Emerald-Trimmed Dining Invitation Strip */}
          <div className="scene-reveal reveal-d3 flex items-center justify-between gap-3 rounded-2xl border border-[#C49A45]/75 bg-[#FFFBF2]/95 px-4 py-3 text-left shadow-[0_10px_24px_rgba(30,68,47,0.12)]">
            <div className="min-w-0">
              <div className="text-[0.8rem] font-bold text-[#7A1828]">{config.jamnvarDateTime}</div>
              <div className="mt-0.5 text-[0.72rem] text-[#284234]">
                {config.jamnvarVenue}
                {config.jamnvarNote ? ` · ${config.jamnvarNote}` : ''}
              </div>
            </div>
            <a
              href={buildMapsSearchUrl(config.jamnvarVenue)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl bg-[#2B5B40] px-3.5 py-1.5 text-[0.74rem] font-bold text-[#FFFBF2] transition-opacity hover:opacity-92 whitespace-nowrap"
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              Map
            </a>
          </div>
        </div>
      </section>

      {/* =================================================================
          SCENE 7: SHUBH LAGAN — Ivory Stationery Itinerary & RSVP
          ================================================================= */}
      <section
        aria-label="Scene 7: Shubh Lagan"
        aria-hidden={activeScene !== 6}
        className={sceneClass(activeScene === 6)}
        style={{
          background: 'linear-gradient(175deg, #FFFBF2 0%, #F8EEE0 55%, #EFE0C9 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[18px] border border-[#C49A45]/35"
        />

        <div className="relative z-10 flex h-full w-full flex-col justify-between gap-2.5 px-5 pt-14 pb-[72px] text-[#2C1618]">
          <div className="scene-reveal reveal-d1 flex items-center gap-3.5 rounded-2xl border border-[#C49A45]/45 bg-[#FFFBF2]/90 p-2.5 shadow-[0_8px_22px_rgba(92,42,32,0.08)]">
            <div
              className="relative flex h-[112px] w-[100px] shrink-0 items-end justify-center overflow-hidden border-2 border-[#C49A45] bg-[#FFFFFF]"
              style={{ borderRadius: '54px 54px 12px 12px' }}
            >
              {assets.lagan ? (
                <div className="flex h-[114%] w-[114%] shrink-0 translate-y-[4%] items-end justify-center">
                  <img
                    src={assets.lagan}
                    alt="Gujarati bride and groom portrait in traditional cream sherwani and maroon panetar"
                    referrerPolicy="no-referrer"
                    className={`animate-lagan-settle h-full w-full object-contain object-bottom ${
                      blendLagan ? 'mix-blend-multiply' : ''
                    }`}
                  />
                </div>
              ) : null}
            </div>

            <div className="min-w-0 flex-1 text-left">
              <div className="font-editorial text-[0.7rem] font-bold tracking-[0.2em] text-[#9A6E24] uppercase">
                Mangal Parinay
              </div>
              <h2 className="mt-0.5 font-guj-head text-[1.18rem] leading-snug font-extrabold text-[#7A1828]">
                શુભ લગ્ન
              </h2>
              <div className="mt-1 font-guj-head text-[0.94rem] font-bold text-[#2C1618]">
                {config.groomName} &amp; {config.brideName}
              </div>
              <div className="mt-0.5 text-[0.7rem] font-medium text-[#6C4A43]">
                {config.weddingDateText}
              </div>
            </div>
          </div>

          <div className="scene-reveal reveal-d2 flex w-full flex-col gap-2">
            <div
              className="grid w-full grid-cols-4 border-b border-[#C49A45]/35"
              role="tablist"
              aria-label="Wedding Ceremonies"
            >
              {config.events.map((ev, idx) => {
                const isSelected = idx === activeEventTab;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    title={ev.title}
                    onClick={() => onSelectEventTab(idx)}
                    className={`relative min-h-[34px] cursor-pointer truncate px-1 pb-2 text-[0.66rem] transition-colors ${
                      isSelected
                        ? 'font-bold text-[#7A1828]'
                        : 'font-medium text-[#7A5950] hover:text-[#7A1828]'
                    }`}
                  >
                    {formatEventTabLabel(ev.title)}
                    {isSelected ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-1 bottom-0 h-[2.5px] rounded-full bg-[#7A1828]"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="w-full rounded-2xl border border-[#C49A45]/45 bg-[#FFFBF2] px-4 py-3 text-left shadow-[0_6px_16px_rgba(92,42,32,0.06)]">
              <div className="flex items-center justify-between gap-2">
                <strong className="truncate font-guj-head text-[0.98rem] text-[#7A1828]">
                  {activeEvent.title}
                </strong>
                <a
                  href={buildMapsSearchUrl(activeEvent.venue)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#7A1828] px-2.5 py-1 text-[0.68rem] font-bold text-[#FFFBF2] transition-opacity hover:opacity-92 whitespace-nowrap"
                >
                  <MapPin className="h-3 w-3 shrink-0" />
                  Map
                </a>
              </div>
              <div className="mt-1 text-[0.76rem] font-semibold text-[#9A6E24]">
                {activeEvent.time}
              </div>
              <div className="mt-0.5 text-[0.74rem] text-[#4A2B28]">{activeEvent.venue}</div>
            </div>
          </div>

          <div
            className="scene-reveal reveal-d3 grid w-full grid-cols-4 divide-x divide-[#C49A45]/35 rounded-2xl border border-[#C49A45]/45 bg-[#FFFBF2]/92 py-2.5"
            aria-label="Wedding Countdown"
          >
            {[
              { label: 'Days', value: countdown.days, tick: false },
              { label: 'Hrs', value: countdown.hours, tick: false },
              { label: 'Min', value: countdown.minutes, tick: false },
              { label: 'Sec', value: countdown.seconds, tick: true },
            ].map((item) => (
              <div key={item.label} className="px-1 text-center">
                <div
                  key={item.tick ? item.value : item.label}
                  className={`font-editorial text-[1.42rem] leading-none font-bold text-[#7A1828] tabular-nums ${
                    item.tick ? 'animate-second-tick' : ''
                  }`}
                >
                  {item.value}
                </div>
                <div className="mt-1 text-[0.6rem] font-semibold tracking-[0.14em] text-[#8C6623] uppercase">
                  {item.label}
                </div>
              </div>
            ))}
          </div>

          <div className="scene-reveal reveal-d4 grid w-full grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={onDownloadIcs}
              className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#C49A45]/60 bg-[#FFFBF2] px-3 py-1.5 text-[0.74rem] font-semibold text-[#7A1828] transition-colors hover:bg-[#F3E5CE] whitespace-nowrap"
            >
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#9A6E24]" />
              Calendar
            </button>
            <button
              type="button"
              onClick={onOpenRsvp}
              className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#7A1828] bg-[#7A1828] px-3 py-1.5 text-[0.74rem] font-bold text-[#FFFBF2] transition-opacity hover:opacity-92 whitespace-nowrap"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" />
              WhatsApp RSVP
            </button>
            <a
              href={`tel:${config.callGroom}`}
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#C49A45]/60 bg-[#FFFBF2] px-3 py-1.5 text-[0.74rem] font-semibold text-[#7A1828] transition-colors hover:bg-[#F3E5CE] whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#9A6E24]" />
              વરપક્ષ
            </a>
            <a
              href={`tel:${config.callBride}`}
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#C49A45]/60 bg-[#FFFBF2] px-3 py-1.5 text-[0.74rem] font-semibold text-[#7A1828] transition-colors hover:bg-[#F3E5CE] whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#9A6E24]" />
              કન્યાપક્ષ
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
