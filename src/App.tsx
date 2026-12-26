import { Music, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type TouchEvent } from 'react';
import { OpeningCover } from './components/OpeningCover';
import { ParticleCanvas } from './components/ParticleCanvas';
import { RsvpModal } from './components/RsvpModal';
import { Scenes } from './components/Scenes';
import { SlideMusicModal } from './components/SlideMusicModal';
import { StageNav } from './components/StageNav';
import type { SlideTrack } from './types/invitation';
import { createDefaultState, SCENE_DURATIONS_MS, SCENE_META } from './utils/defaults';
import { buildIcsContent, computeCountdown, wrapSceneIndex } from './utils/invitation';
import {
  loadAllSlideTracks,
  removeSlideTrack,
  saveSlideAudioFile,
  saveSlideAudioUrl,
} from './utils/slideAudioStore';

const AMBIENT_PETALS = [
  { top: '12%', left: '12%', color: '#D98F9A', dur: '5.2s', delay: '0s' },
  { top: '26%', left: '84%', color: '#C49A45', dur: '6.1s', delay: '0.8s' },
  { top: '44%', left: '8%', color: '#E8B8A4', dur: '5.7s', delay: '1.3s' },
  { top: '62%', left: '90%', color: '#D98F9A', dur: '4.9s', delay: '0.4s' },
  { top: '76%', left: '16%', color: '#C49A45', dur: '6.4s', delay: '1.7s' },
  { top: '84%', left: '80%', color: '#FFFBF2', dur: '5.4s', delay: '0.9s' },
];

export default function App() {
  const [state] = useState(() => createDefaultState());
  const [isOpened, setIsOpened] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });
  const [isOpeningAnim, setIsOpeningAnim] = useState(false);
  const [coverRemoved, setCoverRemoved] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });

  const [currentScene, setCurrentScene] = useState(0);
  const [activeEventTab, setActiveEventTab] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [musicModalOpen, setMusicModalOpen] = useState(false);
  const [isPreviewingTrack, setIsPreviewingTrack] = useState(false);
  const [countdown, setCountdown] = useState(() => computeCountdown(state.config.weddingDateISO));
  const [toast, setToast] = useState<string | null>(null);

  // Per-slide audio state
  const [slideTracks, setSlideTracks] = useState<Record<number, SlideTrack>>({});
  const [musicVolume, setMusicVolume] = useState(0.75);
  const [isMusicMuted, setIsMusicMuted] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const activeTrackUrlRef = useRef<string>('');
  const tracksRef = useRef<Record<number, SlideTrack>>({});
  const touchStartRef = useRef<{ x: number; y: number; ignore: boolean }>({
    x: 0,
    y: 0,
    ignore: true,
  });

  const notify = useCallback((msg: string, ms = 2200) => {
    setToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), ms);
  }, []);

  // Load persisted per-slide audio tracks from IndexedDB
  useEffect(() => {
    let active = true;
    loadAllSlideTracks().then((loaded) => {
      if (!active) {
        Object.values(loaded).forEach((t) => {
          if (t.source === 'file') URL.revokeObjectURL(t.url);
        });
        return;
      }
      setSlideTracks(loaded);
    });
    return () => {
      active = false;
      Object.values(tracksRef.current).forEach((t) => {
        if (t.source === 'file') URL.revokeObjectURL(t.url);
      });
    };
  }, []);

  useEffect(() => {
    tracksRef.current = slideTracks;
  }, [slideTracks]);

  // Smooth fade helper for per-slide background audio
  const clearFade = () => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const playSlideTrack = useCallback(
    (track: SlideTrack | undefined) => {
      const audio = audioRef.current;
      if (!audio) return;
      clearFade();

      if (!track || !isOpened || isMusicMuted || musicVolume <= 0 || isPreviewingTrack) {
        if (!audio.paused && audio.volume > 0.05) {
          fadeTimerRef.current = window.setInterval(() => {
            if (audio.volume <= 0.08) {
              audio.pause();
              audio.volume = 0;
              setIsAudioPlaying(false);
              clearFade();
            } else {
              audio.volume = Math.max(0, audio.volume - 0.12);
            }
          }, 45);
        } else {
          audio.pause();
          setIsAudioPlaying(false);
        }
        return;
      }

      const startNew = () => {
        audio.src = track.url;
        audio.loop = true;
        audio.volume = 0;
        activeTrackUrlRef.current = track.url;
        audio
          .play()
          .then(() => {
            setIsAudioPlaying(true);
            fadeTimerRef.current = window.setInterval(() => {
              const target = musicVolume;
              if (audio.volume >= target - 0.06) {
                audio.volume = target;
                clearFade();
              } else {
                audio.volume = Math.min(target, audio.volume + 0.08);
              }
            }, 50);
          })
          .catch(() => {
            setIsAudioPlaying(false);
          });
      };

      if (activeTrackUrlRef.current === track.url && !audio.paused) {
        audio.volume = musicVolume;
        setIsAudioPlaying(true);
        return;
      }

      if (!audio.paused && activeTrackUrlRef.current !== track.url) {
        fadeTimerRef.current = window.setInterval(() => {
          if (audio.volume <= 0.08) {
            audio.pause();
            clearFade();
            startNew();
          } else {
            audio.volume = Math.max(0, audio.volume - 0.15);
          }
        }, 40);
      } else {
        startNew();
      }
    },
    [isOpened, isMusicMuted, musicVolume, isPreviewingTrack],
  );

  // Switch audio whenever the active slide, tracks, or mute state changes
  useEffect(() => {
    playSlideTrack(slideTracks[currentScene]);
  }, [currentScene, slideTracks, playSlideTrack]);

  // Keep live volume synced when dragging slider
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || audio.paused || fadeTimerRef.current !== null) return;
    audio.volume = isMusicMuted ? 0 : musicVolume;
  }, [musicVolume, isMusicMuted]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      clearFade();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  // Countdown tick
  useEffect(() => {
    setCountdown(computeCountdown(state.config.weddingDateISO));
    const id = window.setInterval(() => {
      setCountdown(computeCountdown(state.config.weddingDateISO));
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.config.weddingDateISO]);

  // Auto-advance scenes (pause when RSVP or Music dialog is open)
  useEffect(() => {
    if (!isOpened || !isAutoPlay || rsvpOpen || musicModalOpen) return;
    const duration = SCENE_DURATIONS_MS[currentScene] ?? 8000;
    const timer = window.setTimeout(() => {
      setCurrentScene((prev) => wrapSceneIndex(prev + 1, SCENE_META.length));
    }, duration);
    return () => window.clearTimeout(timer);
  }, [isOpened, isAutoPlay, currentScene, rsvpOpen, musicModalOpen]);

  const handleOpenInvitation = useCallback(() => {
    if (isOpened) return;
    setIsOpened(true);
    setIsOpeningAnim(true);
    window.setTimeout(() => setCoverRemoved(true), 820);
  }, [isOpened]);

  const handleReplayCover = useCallback(() => {
    setCoverRemoved(false);
    setIsOpeningAnim(false);
    setIsOpened(false);
    setCurrentScene(0);
  }, []);

  const handleUploadTrack = useCallback(
    async (slideId: number, file: File) => {
      const prev = tracksRef.current[slideId];
      if (prev && prev.source === 'file') {
        URL.revokeObjectURL(prev.url);
      }
      if (activeTrackUrlRef.current === prev?.url) {
        activeTrackUrlRef.current = '';
      }
      const saved = await saveSlideAudioFile(slideId, file);
      setSlideTracks((cur) => ({ ...cur, [slideId]: saved }));
      setIsMusicMuted(false);
      notify(`Slide ${slideId + 1} music saved`);
    },
    [notify],
  );

  const handleSaveTrackUrl = useCallback(
    async (slideId: number, rawUrl: string) => {
      const prev = tracksRef.current[slideId];
      if (prev && prev.source === 'file') {
        URL.revokeObjectURL(prev.url);
      }
      if (activeTrackUrlRef.current === prev?.url) {
        activeTrackUrlRef.current = '';
      }
      const saved = await saveSlideAudioUrl(slideId, rawUrl);
      setSlideTracks((cur) => ({ ...cur, [slideId]: saved }));
      setIsMusicMuted(false);
      notify(`Slide ${slideId + 1} audio link saved`);
    },
    [notify],
  );

  const handleRemoveTrack = useCallback(
    async (slideId: number) => {
      const prev = tracksRef.current[slideId];
      if (prev && prev.source === 'file') {
        URL.revokeObjectURL(prev.url);
      }
      if (activeTrackUrlRef.current === prev?.url) {
        activeTrackUrlRef.current = '';
      }
      await removeSlideTrack(slideId);
      setSlideTracks((cur) => {
        const next = { ...cur };
        delete next[slideId];
        return next;
      });
      notify(`Slide ${slideId + 1} music removed`);
    },
    [notify],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (musicModalOpen) setMusicModalOpen(false);
        else if (rsvpOpen) setRsvpOpen(false);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (!isOpened || rsvpOpen || musicModalOpen || target?.closest('input, textarea, select')) {
        return;
      }
      if (e.key === 'ArrowRight') {
        setCurrentScene((prev) => wrapSceneIndex(prev + 1, SCENE_META.length));
      } else if (e.key === 'ArrowLeft') {
        setCurrentScene((prev) => wrapSceneIndex(prev - 1, SCENE_META.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpened, rsvpOpen, musicModalOpen]);

  // Touch swipe inside stage
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (!isOpened || target?.closest('button, a, input, select, textarea')) {
      touchStartRef.current.ignore = true;
      return;
    }
    const t = e.changedTouches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, ignore: false };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartRef.current.ignore || !isOpened) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      setCurrentScene((prev) => wrapSceneIndex(dx < 0 ? prev + 1 : prev - 1, SCENE_META.length));
    }
  };

  const handleDownloadIcs = useCallback(() => {
    const ics = buildIcsContent(state.config);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'shubh-lagan.ics';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Calendar (.ics) downloaded');
  }, [state.config, notify]);

  const hasAnyTrack = Object.keys(slideTracks).length > 0;
  const currentHasTrack = Boolean(slideTracks[currentScene]);

  return (
    <main
      data-testid="app-root"
      data-state={isOpened ? `scene-${currentScene + 1}` : 'cover'}
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
    >
      {/* Hidden audio element for per-slide cross-fading playback */}
      <audio ref={audioRef} preload="auto" />

      {/* Soft drifting floral accent petals on outer desktop backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 hidden sm:block">
        {AMBIENT_PETALS.map((petal, idx) => (
          <span
            key={idx}
            className="animate-petal-ambient absolute h-2.5 w-4 rounded-full"
            style={
              {
                top: petal.top,
                left: petal.left,
                backgroundColor: petal.color,
                '--tw-dur': petal.dur,
                '--tw-delay': petal.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Centered 9:16 Royal Wedding Stage */}
      <div
        data-testid="invitation-stage"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="stage-frame h-screen w-[min(100vw,calc(100vh*9/16))] max-w-[420px] sm:h-[min(94vh,810px)] sm:w-[calc(min(94vh,810px)*9/16)] sm:rounded-[26px]"
      >
        {/* Sample Logo Crest (Wedding Lotus Emblem — visible on cover & scenes) */}
        <div
          data-testid="sample-logo"
          aria-label="UTSAV Sample Logo"
          className="pointer-events-none absolute top-3 left-3 z-[55] flex items-center gap-2 rounded-full border border-[#C49A45]/75 bg-[#FFFBF2]/94 px-2.5 py-1 shadow-[0_6px_16px_rgba(74,24,28,0.16)]"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 40 40"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle cx="20" cy="20" r="18" fill="#FAF2E4" stroke="#C49A45" strokeWidth="1.8" />
            <path d="M20,9 C24,16 25,22 20,27 C15,22 16,16 20,9 Z" fill="#7A1828" />
            <path d="M13,15 C17,19 19,23 19,27 C13,25 11,20 13,15 Z" fill="#A52A3C" />
            <path d="M27,15 C23,19 21,23 21,27 C27,25 29,20 27,15 Z" fill="#A52A3C" />
            <path d="M11,27 Q20,31 29,27 Q25,31 20,32 Q15,31 11,27 Z" fill="#C49A45" />
          </svg>
          <div className="flex items-baseline gap-1.5 leading-none">
            <span className="font-editorial text-[0.94rem] font-bold tracking-[0.08em] text-[#7A1828]">
              UTSAV
            </span>
            <span className="text-[0.58rem] font-bold tracking-[0.14em] text-[#9A6E24] uppercase">
              Sample
            </span>
          </div>
        </div>

        {/* Top-Right Compact Controls: Slide Music + Mute + Replay */}
        {isOpened ? (
          <div className="absolute top-3 right-3 z-[55] flex items-center gap-1.5">
            {hasAnyTrack ? (
              <button
                type="button"
                onClick={() => setIsMusicMuted((prev) => !prev)}
                aria-label={isMusicMuted ? 'Unmute slide music' : 'Mute slide music'}
                title={isMusicMuted ? 'Unmute' : 'Mute'}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C49A45]/75 bg-[#FFFBF2]/94 text-[#7A1828] shadow-[0_4px_12px_rgba(74,24,28,0.14)] transition-colors hover:bg-[#7A1828] hover:text-[#FFFBF2]"
              >
                {isMusicMuted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setMusicModalOpen(true)}
              aria-label="Manage Slide Music"
              title="Add music per slide"
              className={`relative flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[0.68rem] font-bold shadow-[0_4px_12px_rgba(74,24,28,0.14)] transition-colors ${
                currentHasTrack && isAudioPlaying && !isMusicMuted
                  ? 'border-[#7A1828] bg-[#7A1828] text-[#FFFBF2]'
                  : 'border-[#C49A45]/75 bg-[#FFFBF2]/94 text-[#7A1828] hover:bg-[#7A1828] hover:text-[#FFFBF2]'
              }`}
            >
              {currentHasTrack && isAudioPlaying && !isMusicMuted ? (
                <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
                  <span className="animate-sound-bar-1 h-full w-[2px] rounded-full bg-[#F5DFA7]" />
                  <span className="animate-sound-bar-2 h-full w-[2px] rounded-full bg-[#F5DFA7]" />
                  <span className="animate-sound-bar-3 h-full w-[2px] rounded-full bg-[#F5DFA7]" />
                </span>
              ) : (
                <Music className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>Music</span>
            </button>

            <button
              type="button"
              onClick={handleReplayCover}
              aria-label="Replay Opening Seal"
              title="Replay Opening"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C49A45]/75 bg-[#FFFBF2]/94 text-[#7A1828] shadow-[0_4px_12px_rgba(74,24,28,0.14)] transition-colors hover:bg-[#7A1828] hover:text-[#FFFBF2]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        {/* Romantic Falling Rose & Jasmine Petals Canvas */}
        <ParticleCanvas paused={rsvpOpen || musicModalOpen} />

        {/* Diagonal SAMPLE DEMO watermark (always visible) */}
        <div
          data-testid="sample-watermark"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
        >
          <span className="sample-watermark-line">
            SAMPLE DEMO &nbsp;•&nbsp; SAMPLE DEMO &nbsp;•&nbsp; SAMPLE DEMO
          </span>
        </div>

        {/* Royal Silk Double-Door Kankotri Opening Cover */}
        {!coverRemoved ? (
          <OpeningCover opening={isOpeningAnim} onOpen={handleOpenInvitation} />
        ) : null}

        {/* 5 Distinct Editorial Wedding Slides */}
        <Scenes
          state={state}
          activeScene={currentScene}
          activeEventTab={activeEventTab}
          countdown={countdown}
          onSelectEventTab={setActiveEventTab}
          onDownloadIcs={handleDownloadIcs}
          onOpenRsvp={() => setRsvpOpen(true)}
        />

        {/* Bottom Stage Navigation with Maroon Progress Fill */}
        <StageNav
          visible={isOpened}
          currentScene={currentScene}
          isAutoPlay={isAutoPlay}
          onPrev={() => setCurrentScene((prev) => wrapSceneIndex(prev - 1, SCENE_META.length))}
          onNext={() => setCurrentScene((prev) => wrapSceneIndex(prev + 1, SCENE_META.length))}
          onJump={(idx) => setCurrentScene(wrapSceneIndex(idx, SCENE_META.length))}
          onToggleAuto={() => setIsAutoPlay((prev) => !prev)}
        />
      </div>

      {/* Per-Slide Music Manager Modal */}
      <SlideMusicModal
        open={musicModalOpen}
        currentScene={currentScene}
        tracks={slideTracks}
        volume={musicVolume}
        isMuted={isMusicMuted}
        onVolumeChange={(val) => {
          setMusicVolume(val);
          if (val > 0 && isMusicMuted) setIsMusicMuted(false);
        }}
        onToggleMute={() => setIsMusicMuted((prev) => !prev)}
        onUploadFile={handleUploadTrack}
        onSaveUrl={handleSaveTrackUrl}
        onRemoveTrack={handleRemoveTrack}
        onJumpToScene={(idx) => setCurrentScene(wrapSceneIndex(idx, SCENE_META.length))}
        onPreviewChange={setIsPreviewingTrack}
        onClose={() => setMusicModalOpen(false)}
      />

      {/* WhatsApp RSVP Modal */}
      <RsvpModal
        open={rsvpOpen}
        config={state.config}
        onClose={() => setRsvpOpen(false)}
        onSent={() => notify('Opening WhatsApp RSVP...')}
      />

      {/* Toast Notification */}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed top-4 left-1/2 z-[100] -translate-x-1/2 rounded-full border border-[#C49A45] bg-[#7A1828] px-4 py-2 text-[0.78rem] font-medium text-[#FFFBF2] shadow-[0_10px_28px_rgba(74,24,28,0.3)]"
        >
          {toast}
        </div>
      ) : null}
    </main>
  );
}
