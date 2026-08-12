import React from 'react';

interface LiquidButtonProps {
  label: string;
  onClick?: () => void;
  variant?: 'silver' | 'gold';
  icon?: React.ReactNode;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

export const LiquidButton: React.FC<LiquidButtonProps> = ({
  label,
  onClick,
  variant = 'silver',
  icon,
  className = '',
  type = 'button',
  disabled = false
}) => {
  const variantClass = variant === 'gold' ? 'liquid-metal-gold' : 'liquid-metal';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`relative group overflow-hidden px-5 py-3 rounded-xl ${variantClass} text-black font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-xl hover:shadow-2xl transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${className}`}
    >
      <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      {icon && <span className="transition-transform group-hover:scale-110">{icon}</span>}
      <span>{label}</span>
    </button>
  );
};
