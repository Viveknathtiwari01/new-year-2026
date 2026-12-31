import { useCallback, useEffect, useRef, useState } from 'react';
import { SceneId, TOTAL_SCENES } from '../data/experienceConfig';

export function useExperience(onSceneChange?: (scene: SceneId) => void) {
  const [scene, setScene] = useState<SceneId>(1);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [replayKey, setReplayKey] = useState<number>(0);
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const goToScene = useCallback(
    (target: SceneId, immediate = false) => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }

      if (immediate) {
        setScene(target);
        setIsTransitioning(false);
        onSceneChange?.(target);
        return;
      }

      if (target === scene) return;
      setIsTransitioning(true);

      transitionTimerRef.current = window.setTimeout(() => {
        setScene(target);
        onSceneChange?.(target);
        transitionTimerRef.current = window.setTimeout(() => {
          setIsTransitioning(false);
          transitionTimerRef.current = null;
        }, 120);
      }, 420);
    },
    [onSceneChange, scene],
  );

  const nextScene = useCallback(() => {
    if (scene < TOTAL_SCENES) {
      goToScene((scene + 1) as SceneId);
    }
  }, [goToScene, scene]);

  const prevScene = useCallback(() => {
    if (scene > 1) {
      goToScene((scene - 1) as SceneId);
    }
  }, [goToScene, scene]);

  const replay = useCallback(() => {
    setReplayKey((k) => k + 1);
    goToScene(1);
  }, [goToScene]);

  const skipToGreeting = useCallback(() => {
    goToScene(6);
  }, [goToScene]);

  return {
    scene,
    isTransitioning,
    replayKey,
    goToScene,
    nextScene,
    prevScene,
    replay,
    skipToGreeting,
  };
}
