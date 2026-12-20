import React from 'react';

interface SkewButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export function SkewButton({ children, className = '', size = 'md', ...props }: SkewButtonProps) {
  const pad = size === 'sm' ? 'px-3.5 py-2 text-xs min-h-9' : size === 'lg' ? 'px-6 py-2.5 text-sm min-h-11' : 'px-4 py-2 text-sm min-h-10';
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-orange hover:bg-orange-600 text-white font-bold transition-colors cursor-pointer disabled:opacity-60 ${pad} ${className}`}
    >
      {children}
    </button>
  );
}
