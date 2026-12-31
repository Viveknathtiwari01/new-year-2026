import React, { useEffect, useRef, useState } from 'react';
import { computeCountdown, CountdownState, padTwo } from '../../utils/date';

interface CountdownProps {
  onMidnight?: () => void;
}

export const Countdown: React.FC<CountdownProps> = ({ onMidnight }) => {
  const [countdown, setCountdown] = useState<CountdownState>(() => computeCountdown());
  const firedRef = useRef<boolean>(countdown.hasArrived);

  useEffect(() => {
    if (countdown.hasArrived) return;

    const timer = window.setInterval(() => {
      const next = computeCountdown();
      setCountdown(next);
      if (next.hasArrived && !firedRef.current) {
        firedRef.current = true;
        onMidnight?.();
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [countdown.hasArrived, onMidnight]);

  if (countdown.hasArrived) {
    return null;
  }

  const units = [
    ...(countdown.days > 0 ? [{ label: 'Days', value: padTwo(countdown.days) }] : []),
    { label: 'Hours', value: padTwo(countdown.hours) },
    { label: 'Minutes', value: padTwo(countdown.minutes) },
    { label: 'Seconds', value: padTwo(countdown.seconds) },
  ];

  return (
    <div
      className="flex flex-col items-center gap-2.5"
      role="timer"
      aria-live="off"
      aria-label="Countdown to January 1, 2027"
    >
      <span className="text-[10px] uppercase tracking-[0.28em] text-warm-gold/75">
        Midnight arrives in
      </span>
      <div className="flex items-center gap-3 sm:gap-5">
        {units.map((unit, idx) => (
          <React.Fragment key={unit.label}>
            <div className="flex flex-col items-center">
              <span className="font-sans text-lg font-light tabular-nums tracking-[0.12em] text-pearl sm:text-xl">
                {unit.value}
              </span>
              <span className="mt-0.5 text-[9px] uppercase tracking-[0.22em] text-pearl/45">
                {unit.label}
              </span>
            </div>
            {idx < units.length - 1 && (
              <span className="pb-3.5 text-sm font-light text-champagne/50" aria-hidden="true">
                :
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

