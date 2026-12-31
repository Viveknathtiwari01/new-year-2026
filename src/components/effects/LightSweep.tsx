import React from 'react';

interface LightSweepProps {
  active: boolean;
  className?: string;
}

export const LightSweep: React.FC<LightSweepProps> = ({ active, className = '' }) => {
  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div
        className="light-sweep-bar absolute -inset-y-1/4 w-[28%]"
        style={{
          background:
            'linear-gradient(90deg, rgba(232,213,181,0) 0%, rgba(232,213,181,0.18) 38%, rgba(255,250,238,0.42) 50%, rgba(201,167,107,0.16) 64%, rgba(201,167,107,0) 100%)',
          filter: 'blur(18px)',
        }}
      />
    </div>
  );
};
