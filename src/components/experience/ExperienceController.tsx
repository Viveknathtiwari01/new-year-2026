import React, { useCallback, useEffect, useState } from 'react';
import { AUTO_ADVANCE_MS, SceneId, TOTAL_SCENES } from '../../data/experienceConfig';
import { useAudio } from '../../hooks/useAudio';
import { useDeviceCapabilities } from '../../hooks/useDeviceCapabilities';
import { useExperience } from '../../hooks/useExperience';
import { usePersonalization } from '../../hooks/usePersonalization';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { OpeningScene } from '../scenes/OpeningScene';
import { Goodbye2026Scene } from '../scenes/Goodbye2026Scene';
import { Reveal2027Scene } from '../scenes/Reveal2027Scene';
import { CelebrationScene } from '../scenes/CelebrationScene';
import { FutureDaysScene } from '../scenes/FutureDaysScene';
import { PersonalMessageScene } from '../scenes/PersonalMessageScene';
import { ExperienceControls } from './ExperienceControls';
import { PersonalizeModal } from '../ui/PersonalizeModal';

export const ExperienceController: React.FC = () => {
  const device = useDeviceCapabilities();
  const reducedMotion = useReducedMotion();
  const audio = useAudio();
  const { recipientName, setRecipientName } = usePersonalization();
  const [personalizeOpen, setPersonalizeOpen] = useState<boolean>(false);
  const [autoCycleKey, setAutoCycleKey] = useState<number>(0);
  const [autoRelease2026, setAutoRelease2026] = useState<boolean>(false);
  const [tabHidden, setTabHidden] = useState<boolean>(
    typeof document !== 'undefined' ? document.hidden : false,
  );

  const handleSceneChange = useCallback(
    (next: SceneId) => {
      setAutoRelease2026(false);
      setAutoCycleKey((k) => k + 1);
      audio.setSceneMood(next);
      audio.playTransition();
    },
    [audio],
  );

  const {
    scene,
    isTransitioning,
    replayKey,
    goToScene,
    nextScene,
    prevScene,
    replay,
    skipToGreeting,
  } = useExperience(handleSceneChange);

  const resetAutoAdvance = useCallback(() => {
    setAutoCycleKey((k) => k + 1);
  }, []);

  // Track tab visibility so 15s auto-advance pauses while user is away
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // 15-second auto-advance from Scene 01 through Scene 06
  const shouldAutoAdvance = scene < TOTAL_SCENES && !personalizeOpen && !isTransitioning && !tabHidden;

  useEffect(() => {
    if (!shouldAutoAdvance) return;

    const timer = window.setTimeout(() => {
      if (scene === 2) {
        // Trigger the full 2026 particle shatter animation before entering Scene 03
        setAutoRelease2026(true);
      } else {
        nextScene();
      }
    }, AUTO_ADVANCE_MS);

    return () => window.clearTimeout(timer);
  }, [autoCycleKey, nextScene, scene, shouldAutoAdvance]);
  // Preload core photographic environments silently so transitions feel instant
  useEffect(() => {
    const urls = [
      '/assets/environments/opening-horizon.jpg',
      '/assets/environments/sunrise-ocean.jpg',
      '/assets/environments/night-skyline.jpg',
    ];
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, []);

  // Subtle keyboard navigation (ArrowRight/ArrowLeft) when modal is closed
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (personalizeOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowRight' && scene < TOTAL_SCENES) {
        nextScene();
      } else if (e.key === 'ArrowLeft' && scene > 1) {
        prevScene();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [nextScene, personalizeOpen, prevScene, scene]);

  const handleBegin = useCallback(() => {
    if (!audio.enabled && audio.available) {
      audio.enableAudio();
    }
    goToScene(2);
  }, [audio, goToScene]);

  const handleReplay = useCallback(() => {
    setAutoRelease2026(false);
    setAutoCycleKey((k) => k + 1);
    replay();
  }, [replay]);

  return (
    <main className="relative h-full w-full overflow-hidden bg-obsidian text-pearl">
      {/* Subtle 15-second auto-advance champagne hairline along very top edge */}
      {shouldAutoAdvance && !reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] bg-white/[0.04]"
        >
          <div
            key={`${scene}-${autoCycleKey}-${replayKey}`}
            className="auto-progress-bar h-full w-full bg-gradient-to-r from-champagne/45 via-warm-gold/80 to-pearl/70"
            style={{ animationDuration: `${AUTO_ADVANCE_MS}ms` }}
          />
        </div>
      )}

      {/* Persistent understated global navigation & controls */}
      <ExperienceControls
        currentScene={scene}
        audioEnabled={audio.enabled}
        audioAvailable={audio.available}
        onToggleAudio={audio.toggle}
        onReplay={handleReplay}
        onNext={nextScene}
        onSkipToGreeting={skipToGreeting}
        onSelectScene={(id) => goToScene(id)}
      />

      {/* Cinematic scene stage with smooth opacity/scale crossfade */}
      <div
        key={`${scene}-${replayKey}`}
        className={`relative h-full w-full transition-all ease-out ${
          isTransitioning
            ? 'scale-[1.015] opacity-0 duration-[420ms]'
            : 'scale-100 opacity-100 duration-[700ms]'
        }`}
      >
        {scene === 1 && (
          <OpeningScene
            recipientName={recipientName}
            reducedMotion={reducedMotion}
            isMobile={device.isMobile}
            onBegin={handleBegin}
          />
        )}

        {scene === 2 && (
          <Goodbye2026Scene
            device={device}
            reducedMotion={reducedMotion}
            autoTrigger={autoRelease2026}
            onComplete={() => goToScene(3)}
          />
        )}

        {scene === 3 && (
          <Reveal2027Scene
            recipientName={recipientName}
            device={device}
            reducedMotion={reducedMotion}
            onRevealReady={audio.playRevealChord}
            onNext={() => goToScene(4)}
          />
        )}

        {scene === 4 && (
          <CelebrationScene
            recipientName={recipientName}
            device={device}
            reducedMotion={reducedMotion}
            onFireworkBurst={audio.playFireworkBurst}
            onUserInteract={resetAutoAdvance}
            onNext={() => goToScene(5)}
          />
        )}

        {scene === 5 && (
          <FutureDaysScene
            device={device}
            reducedMotion={reducedMotion}
            onSelectChime={audio.playStarChime}
            onUserInteract={resetAutoAdvance}
            onNext={() => goToScene(6)}
          />
        )}

        {scene === 6 && (
          <PersonalMessageScene
            recipientName={recipientName}
            reducedMotion={reducedMotion}
            isMobile={device.isMobile}
            onReplay={handleReplay}
            onOpenPersonalize={() => setPersonalizeOpen(true)}
          />
        )}
      </div>

      {/* Subtle cinematic film grain texture overlay */}
      {!reducedMotion && <div aria-hidden="true" className="film-grain" />}

      {/* Personalization modal */}
      <PersonalizeModal
        isOpen={personalizeOpen}
        initialName={recipientName}
        onClose={() => setPersonalizeOpen(false)}
        onApplyName={setRecipientName}
      />
    </main>
  );
};
