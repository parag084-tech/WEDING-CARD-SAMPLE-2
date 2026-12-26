import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { CSSProperties } from 'react';
import { SCENE_DURATIONS_MS, SCENE_META } from '../utils/defaults';

interface StageNavProps {
  visible: boolean;
  currentScene: number;
  isAutoPlay: boolean;
  onPrev: () => void;
  onNext: () => void;
  onJump: (index: number) => void;
  onToggleAuto: () => void;
}

export function StageNav({
  visible,
  currentScene,
  isAutoPlay,
  onPrev,
  onNext,
  onJump,
  onToggleAuto,
}: StageNavProps) {
  const durationMs = SCENE_DURATIONS_MS[currentScene] ?? 8000;

  return (
    <nav
      aria-label="Scene Controls"
      className={`pointer-events-none absolute right-3 bottom-3 left-3 z-40 flex items-center justify-between transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous Scene"
        className="pointer-events-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#C49A45]/75 bg-[#FFFBF2]/95 text-[#7A1828] shadow-[0_4px_14px_rgba(74,24,28,0.16)] transition-transform hover:bg-[#7A1828] hover:text-[#FFFBF2] active:scale-95"
      >
        <ChevronLeft className="h-[18px] w-[18px]" />
      </button>

      <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#C49A45]/65 bg-[#FFFBF2]/95 px-3 py-2 shadow-[0_4px_16px_rgba(74,24,28,0.16)]">
        <div className="flex items-center gap-1.5">
          {SCENE_META.map((scene) => {
            const isActive = scene.id === currentScene;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => onJump(scene.id)}
                aria-label={`Scene ${scene.id + 1}: ${scene.label}`}
                aria-current={isActive ? 'step' : undefined}
                className={`relative h-2 cursor-pointer overflow-hidden rounded-full border-none p-0 transition-all duration-200 ${
                  isActive ? 'w-6 bg-[#7A1828]/20' : 'w-2 bg-[#C49A45]/45 hover:bg-[#7A1828]/55'
                }`}
              >
                {isActive ? (
                  <span
                    key={`${currentScene}-${isAutoPlay ? 'run' : 'pause'}`}
                    aria-hidden="true"
                    className={`block h-full w-full rounded-full bg-[#7A1828] ${
                      isAutoPlay ? 'animate-progress-fill' : ''
                    }`}
                    style={{ '--scene-dur': `${durationMs}ms` } as CSSProperties}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleAuto}
          aria-label={isAutoPlay ? 'Pause Auto-Play' : 'Resume Auto-Play'}
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#7A1828] transition-colors hover:bg-[#7A1828]/10"
        >
          {isAutoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
      </div>

      <button
        type="button"
        onClick={onNext}
        aria-label="Next Scene"
        className="pointer-events-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#C49A45]/75 bg-[#FFFBF2]/95 text-[#7A1828] shadow-[0_4px_14px_rgba(74,24,28,0.16)] transition-transform hover:bg-[#7A1828] hover:text-[#FFFBF2] active:scale-95"
      >
        <ChevronRight className="h-[18px] w-[18px]" />
      </button>
    </nav>
  );
}
