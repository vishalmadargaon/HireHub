import React, { useEffect, useState } from 'react';

interface NumberOdometerProps {
  value: number;
  digits?: number; // Minimum padding digits, default 1
  prefix?: string;
  suffix?: string;
  className?: string;
  duration?: number;
}

export const NumberOdometer: React.FC<NumberOdometerProps> = ({
  value,
  digits = 1,
  prefix = '',
  suffix = '',
  className = '',
  duration = 900
}) => {
  const [displayVal, setDisplayVal] = useState(0);

  useEffect(() => {
    let animId: number;
    const start = 0; // Always start counting up from 0 when mounted or updated
    const end = value;
    const startTime = performance.now();

    const updateCounter = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // EaseOutCubic for smooth, rapid count-up
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (end - start) * easeProgress);

      setDisplayVal(current);

      if (progress < 1) {
        animId = requestAnimationFrame(updateCounter);
      }
    };

    animId = requestAnimationFrame(updateCounter);

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [value, duration]);

  const formattedStr = digits > 1 ? displayVal.toString().padStart(digits, '0') : displayVal.toString();
  const digitArray = formattedStr.split('');

  return (
    <div className={`inline-flex items-center odometer-font font-black tracking-tight ${className}`}>
      {prefix && <span className="mr-1">{prefix}</span>}
      <div className="flex items-center overflow-hidden">
        {digitArray.map((digit, idx) => (
          <span
            key={`${idx}-${digit}`}
            className="inline-block transition-transform duration-150 ease-out"
          >
            {digit}
          </span>
        ))}
      </div>
      {suffix && <span className="ml-1">{suffix}</span>}
    </div>
  );
};

