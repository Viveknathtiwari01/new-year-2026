import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  FastForward,
  Maximize2,
  Minimize2,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SceneId, TOTAL_SCENES } from '../../data/experienceConfig';
import { SceneProgress } from './SceneProgress';

interface ExperienceControlsProps {
  currentScene: SceneId;
  audioEnabled: boolean;
  audioAvailable: boolean;
  onToggleAudio: () => void;
  onReplay: () => void;
  onNext: () => void;
  onSkipToGreeting: () => void;
  onSelectScene: (scene: SceneId) => void;
}

export const ExperienceControls: React.FC<ExperienceControlsProps> = ({
  currentScene,
  audioEnabled,
  audioAvailable,
  onToggleAudio,
  onReplay,
  onNext,
  onSkipToGreeting,
  onSelectScene,
}) => {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [supportsFullscreen, setSupportsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    setSupportsFullscreen(Boolean(document.documentElement.requestFullscreen));
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen denial on restricted browsers
    }
  };

  const iconBtn =
    'flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-obsidian/35 text-pearl/65 backdrop-blur-md transition-all duration-300 hover:border-warm-gold/45 hover:bg-obsidian/60 hover:text-warm-gold sm:h-9 sm:w-9';

  return (
    <>
      {/* Top minimal chrome */}
      <header
        className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 pb-3 pt-[max(1rem,var(--safe-top))] sm:px-7 sm:pt-6"
      >
        <div className="pointer-events-auto">
          <SceneProgress currentScene={currentScene} onSelectScene={onSelectScene} />
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {audioAvailable && (
            <button
              type="button"
              onClick={onToggleAudio}
              aria-label={audioEnabled ? 'Mute sound' : 'Enable sound'}
              title={audioEnabled ? 'Sound On' : 'Sound Off'}
              className="flex h-8 items-center gap-1.5 rounded-full border border-white/12 bg-obsidian/35 px-3 text-[10px] uppercase tracking-[0.2em] text-pearl/75 backdrop-blur-md transition-all duration-300 hover:border-warm-gold/45 hover:text-warm-gold sm:h-9"
            >
              {audioEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-warm-gold" />
                  <span className="hidden sm:inline">Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sound Off</span>
                </>
              )}
            </button>
          )}

          {currentScene > 1 && (
            <button
              type="button"
              onClick={onReplay}
              aria-label="Replay experience"
              title="Replay"
              className={iconBtn}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}

          {supportsFullscreen && (
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className={`${iconBtn} hidden sm:flex`}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </header>

      {/* Bottom subtle skip controls (Scenes 2–5 only; Scene 1 has Begin CTA, Scene 6 has final actions) */}
      {currentScene > 1 && currentScene < TOTAL_SCENES && (
        <div
          className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-center justify-between px-4 pb-[max(1rem,var(--safe-bottom))] pt-2 sm:px-7 sm:pb-6"
        >
          <button
            type="button"
            onClick={onSkipToGreeting}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-obsidian/35 px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] text-pearl/55 backdrop-blur-md transition-colors hover:border-warm-gold/40 hover:text-warm-gold"
          >
            <FastForward className="h-3 w-3" />
            <span>Skip to Greeting</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/10 bg-obsidian/35 px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] text-pearl/65 backdrop-blur-md transition-colors hover:border-warm-gold/40 hover:text-warm-gold"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </>
  );
};
