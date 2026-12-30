import React from 'react';

interface SkewButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export function SkewButton({ children, className = '', size = 'md', ...props }: SkewButtonProps) {
  const pad =
    size === 'sm'
      ? 'px-2.5 py-1.5 text-[11px] sm:px-3 sm:text-xs'
      : size === 'lg'
        ? 'px-4 py-2 text-sm sm:px-6 sm:py-2.5 sm:text-base'
        : 'px-3.5 py-2 text-xs sm:px-4 sm:text-sm';
  return (
    <button
      {...props}
      className={`relative overflow-hidden rounded-[0.3rem] text-white bg-brand-orange font-semibold transition-all duration-700 tracking-[0.4px] cursor-pointer group max-w-full whitespace-normal text-center ${pad} ${className}`}
    >
      <span className="absolute top-0 -left-16 h-full w-0 bg-brand-blue skew-x-45 transition-all duration-500 ease-out group-hover:w-[250%] z-0" />
      <span className="relative z-10 flex justify-center items-center gap-1.5 transition-colors duration-500">
        {children}
      </span>
    </button>
  );
}
