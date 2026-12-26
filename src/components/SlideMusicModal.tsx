import { Link2, Music, Pause, Play, Trash2, Upload, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { SlideTrack } from '../types/invitation';
import { SCENE_META } from '../utils/defaults';
import { formatAudioSize, isValidAudioUrl } from '../utils/slideAudioStore';

interface SlideMusicModalProps {
  open: boolean;
  currentScene: number;
  tracks: Record<number, SlideTrack>;
  volume: number;
  isMuted: boolean;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onUploadFile: (slideId: number, file: File) => void;
  onSaveUrl: (slideId: number, url: string) => void;
  onRemoveTrack: (slideId: number) => void;
  onJumpToScene: (slideId: number) => void;
  onPreviewChange: (isPreviewing: boolean) => void;
  onClose: () => void;
}

export function SlideMusicModal({
  open,
  currentScene,
  tracks,
  volume,
  isMuted,
  onVolumeChange,
  onToggleMute,
  onUploadFile,
  onSaveUrl,
  onRemoveTrack,
  onJumpToScene,
  onPreviewChange,
  onClose,
}: SlideMusicModalProps) {
  const [urlInputs, setUrlInputs] = useState<Record<number, string>>({});
  const [urlOpenSlide, setUrlOpenSlide] = useState<number | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [previewSlideId, setPreviewSlideId] = useState<number | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const stopPreview = () => {
    const audio = previewAudioRef.current;
    if (audio) {
      audio.pause();
      audio.src = '';
    }
    setPreviewSlideId(null);
    onPreviewChange(false);
  };

  useEffect(() => {
    if (!open) {
      stopPreview();
      setUrlOpenSlide(null);
      setUrlError(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    return () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current.src = '';
      }
    };
  }, []);

  if (!open) return null;

  const handleTogglePreview = (track: SlideTrack) => {
    if (previewSlideId === track.slideId) {
      stopPreview();
      return;
    }
    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio();
      previewAudioRef.current.onended = () => stopPreview();
    }
    const audio = previewAudioRef.current;
    audio.pause();
    audio.src = track.url;
    audio.volume = isMuted ? 0 : volume;
    onPreviewChange(true);
    setPreviewSlideId(track.slideId);
    audio.play().catch(() => {
      setPreviewSlideId(null);
      onPreviewChange(false);
    });
  };

  const handleUrlSubmit = (slideId: number) => {
    const raw = (urlInputs[slideId] || '').trim();
    if (!isValidAudioUrl(raw)) {
      setUrlError('Please enter a valid http/https audio URL (e.g. .mp3).');
      return;
    }
    setUrlError(null);
    onSaveUrl(slideId, raw);
    setUrlInputs((prev) => ({ ...prev, [slideId]: '' }));
    setUrlOpenSlide(null);
  };

  const assignedCount = Object.keys(tracks).length;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2A1116]/60 p-3 backdrop-blur-[2px] sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="slide-music-title"
        className="flex max-h-[88vh] w-full max-w-[440px] flex-col overflow-hidden rounded-[22px] border-[1.5px] border-[#C49A45] bg-[#FFFBF2] text-[#2C1618] shadow-[0_24px_64px_rgba(62,16,24,0.34)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#C49A45]/30 bg-gradient-to-r from-[#7A1828] to-[#982236] px-5 py-4 text-[#FFFBF2]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7C981]/60 bg-[#FFFBF2]/12">
              <Music className="h-4 w-4 text-[#F2D99B]" />
            </div>
            <div>
              <h3 id="slide-music-title" className="font-guj-head text-[1.06rem] font-bold">
                દરેક સ્લાઇડ માટે અલગ સંગીત
              </h3>
              <p className="text-[0.72rem] text-[#F7E9C8]/90">
                Slide Music · {assignedCount}/{SCENE_META.length} slides assigned
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Slide Music"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#F2D99B]/45 text-[#FFFBF2] transition-colors hover:bg-[#FFFBF2]/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Volume Bar */}
        <div className="flex items-center gap-3 border-b border-[#C49A45]/25 bg-[#F6ECDC] px-5 py-2.5">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute music' : 'Mute music'}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C49A45]/55 bg-[#FFFBF2] text-[#7A1828] transition-colors hover:bg-[#7A1828] hover:text-[#FFFBF2]"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            aria-label="Master Volume"
            className="h-1.5 flex-1 cursor-pointer accent-[#7A1828]"
          />
          <span className="w-9 text-right text-[0.72rem] font-semibold text-[#5E2A31] tabular-nums">
            {isMuted ? '0%' : `${Math.round(volume * 100)}%`}
          </span>
        </div>

        {/* Per-Slide List */}
        <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-2.5">
          {SCENE_META.map((scene) => {
            const track = tracks[scene.id];
            const isActiveSlide = scene.id === currentScene;
            const isPreviewing = previewSlideId === scene.id;
            const isUrlOpen = urlOpenSlide === scene.id;

            return (
              <div
                key={scene.id}
                className={`rounded-xl border px-3 py-2 transition-colors ${
                  isActiveSlide
                    ? 'border-[#7A1828]/55 bg-[#FDF3E3]'
                    : 'border-[#C49A45]/35 bg-[#FFFFFF]/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onJumpToScene(scene.id)}
                    className="flex cursor-pointer items-center gap-2 text-left"
                    title={`Go to Slide ${scene.id + 1}`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-bold ${
                        isActiveSlide
                          ? 'bg-[#7A1828] text-[#FFFBF2]'
                          : 'bg-[#EEDEC3] text-[#7A1828]'
                      }`}
                    >
                      {scene.id + 1}
                    </span>
                    <div>
                      <div className="font-guj-head text-[0.88rem] font-bold text-[#7A1828]">
                        {scene.gujLabel}
                      </div>
                      <div className="text-[0.68rem] font-medium text-[#6C4A43]">
                        {scene.label}
                        {isActiveSlide ? ' · Current' : ''}
                      </div>
                    </div>
                  </button>

                  {track ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleTogglePreview(track)}
                        aria-label={isPreviewing ? `Pause ${scene.label} track` : `Play ${scene.label} track`}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#7A1828] text-[#FFFBF2] transition-opacity hover:opacity-90"
                      >
                        {isPreviewing ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : (
                          <Play className="ml-0.5 h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (isPreviewing) stopPreview();
                          onRemoveTrack(scene.id);
                        }}
                        aria-label={`Remove ${scene.label} track`}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#7A1828]/30 bg-[#FFFBF2] text-[#7A1828] transition-colors hover:bg-[#7A1828]/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>

                {track ? (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-[#C49A45]/30 bg-[#FAF2E4] px-2.5 py-1.5 text-[0.72rem]">
                    <span className="truncate font-medium text-[#3D1D22]" title={track.name}>
                      {track.name}
                    </span>
                    <span className="shrink-0 text-[0.65rem] font-semibold text-[#8A5A2B] uppercase">
                      {track.source === 'file' ? formatAudioSize(track.sizeBytes) || 'MP3' : 'URL'}
                    </span>
                  </div>
                ) : (
                  <div className="mt-1 text-[0.68rem] text-[#84665E]">
                    No custom music added yet.
                  </div>
                )}

                <div className="mt-1.5 flex items-center gap-2">
                  <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#C49A45]/55 bg-[#FFFBF2] px-2.5 py-1 text-[0.71rem] font-semibold text-[#7A1828] transition-colors hover:bg-[#7A1828] hover:text-[#FFFBF2] whitespace-nowrap">
                    <Upload className="h-3.5 w-3.5 shrink-0" />
                    {track ? 'Replace File' : 'Upload Audio'}
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          if (isPreviewing) stopPreview();
                          onUploadFile(scene.id, file);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setUrlError(null);
                      setUrlOpenSlide(isUrlOpen ? null : scene.id);
                    }}
                    className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1 text-[0.71rem] font-semibold transition-colors whitespace-nowrap ${
                      isUrlOpen
                        ? 'border-[#7A1828] bg-[#7A1828] text-[#FFFBF2]'
                        : 'border-[#C49A45]/55 bg-[#FFFBF2] text-[#7A1828] hover:bg-[#F3E5CE]'
                    }`}
                  >
                    <Link2 className="h-3.5 w-3.5 shrink-0" />
                    Audio URL
                  </button>
                </div>

                {isUrlOpen ? (
                  <div className="mt-2 flex flex-col gap-1.5">
                    <div className="flex gap-1.5">
                      <input
                        type="url"
                        value={urlInputs[scene.id] || ''}
                        onChange={(e) =>
                          setUrlInputs((prev) => ({ ...prev, [scene.id]: e.target.value }))
                        }
                        placeholder="https://.../song.mp3"
                        className="flex-1 rounded-lg border border-[#C49A45]/50 bg-[#FFFFFF] px-2.5 py-1.5 text-[0.74rem] text-[#2C1618] placeholder:text-[#9A7F78] focus:border-[#7A1828] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleUrlSubmit(scene.id)}
                        className="cursor-pointer rounded-lg bg-[#7A1828] px-3 py-1.5 text-[0.72rem] font-bold text-[#FFFBF2] hover:opacity-92"
                      >
                        Save
                      </button>
                    </div>
                    {urlError ? (
                      <p className="text-[0.68rem] font-medium text-[#9B2235]">{urlError}</p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Footer note */}
        <div className="flex items-center justify-between gap-2 border-t border-[#C49A45]/25 bg-[#F6ECDC] px-5 py-2.5 text-[0.69rem] text-[#6C4A43]">
          <span>Tracks automatically switch &amp; fade on each slide.</span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg bg-[#7A1828] px-3.5 py-1 text-[0.72rem] font-bold text-[#FFFBF2] hover:opacity-92"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
