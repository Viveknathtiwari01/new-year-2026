import React from 'react';
import { SCENES, SceneId } from '../../data/experienceConfig';

interface SceneProgressProps {
  currentScene: SceneId;
  onSelectScene: (scene: SceneId) => void;
}

export const SceneProgress: React.FC<SceneProgressProps> = ({
  currentScene,
  onSelectScene,
}) => {
  const activeMeta = SCENES[currentScene - 1];

  return (
    <nav
      aria-label="Scene progress"
      className="flex items-center gap-3 sm:gap-4"
    >
      <span className="font-sans text-[10px] tracking-[0.28em] text-warm-gold/80 tabular-nums">
        {activeMeta.code} <span className="text-pearl/35">—</span> 06
      </span>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {SCENES.map((item) => {
          const isActive = item.id === currentScene;
          const isPast = item.id < currentScene;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectScene(item.id)}
              aria-label={`Go to Scene ${item.code}: ${item.label}`}
              aria-current={isActive ? 'step' : undefined}
              className="group flex h-6 items-center px-0.5 focus-visible:rounded"
            >
              <span
                className={`block rounded-full transition-all duration-500 ${
                  isActive
                    ? 'h-1.5 w-6 bg-warm-gold shadow-[0_0_10px_rgba(232,213,181,0.6)]'
                    : isPast
                      ? 'h-1 w-2.5 bg-champagne/55 group-hover:bg-warm-gold/85'
                      : 'h-1 w-2 bg-pearl/25 group-hover:bg-pearl/55'
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
};
