import React, { useState, useEffect, useRef } from 'react';

interface EyeButtonProps {
  label?: string;
  onClick?: () => void;
  variant?: 'default' | 'glass' | 'accent' | 'silver' | 'gold';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: React.ReactNode;
}

export const EyeButton: React.FC<EyeButtonProps> = ({
  label = 'View Profile',
  onClick,
  variant = 'glass',
  size = 'sm',
  className = '',
  children
}) => {
  const eye1Ref = useRef<HTMLDivElement>(null);
  const eye2Ref = useRef<HTMLDivElement>(null);
  const [pupilPos, setPupilPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!eye1Ref.current) return;
      const rect = eye1Ref.current.getBoundingClientRect();
      const eyeCenterX = rect.left + rect.width / 2;
      const eyeCenterY = rect.top + rect.height / 2;

      const angle = Math.atan2(e.clientY - eyeCenterY, e.clientX - eyeCenterX);
      const distance = Math.min(
        Math.hypot(e.clientX - eyeCenterX, e.clientY - eyeCenterY) / 10,
        3.5 // Max displacement radius
      );

      setPupilPos({
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const variantClasses = {
    default: 'bg-white/10 hover:bg-white/20 text-white border border-white/15',
    glass: 'glass-panel glass-panel-hover text-white border border-white/10 hover:border-white/25',
    accent: 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20 border border-blue-400/30',
    silver: 'liquid-metal text-black font-bold border border-white/40 shadow-xl hover:brightness-110',
    gold: 'liquid-metal-gold text-black font-bold border border-amber-300/40 shadow-xl hover:brightness-110',
  };

  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-200 active:scale-95 cursor-pointer select-none ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
    >
      {/* Animated Eye Pair */}
      <div className="flex items-center gap-1">
        {/* Eye 1 */}
        <div
          ref={eye1Ref}
          className="w-4 h-3 rounded-full border border-current flex items-center justify-center relative overflow-hidden bg-black/30"
        >
          <div
            className="w-1.5 h-1.5 bg-current rounded-full transition-transform duration-75 ease-out"
            style={{
              transform: `translate(${pupilPos.x}px, ${pupilPos.y}px)`,
            }}
          />
        </div>
        {/* Eye 2 */}
        <div
          ref={eye2Ref}
          className="w-4 h-3 rounded-full border border-current flex items-center justify-center relative overflow-hidden bg-black/30"
        >
          <div
            className="w-1.5 h-1.5 bg-current rounded-full transition-transform duration-75 ease-out"
            style={{
              transform: `translate(${pupilPos.x}px, ${pupilPos.y}px)`,
            }}
          />
        </div>
      </div>

      {children || <span>{label}</span>}
    </button>
  );
};
