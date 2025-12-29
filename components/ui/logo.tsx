'use client';

import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: { icon: 32, text: 'text-lg' },
  md: { icon: 48, text: 'text-xl' },
  lg: { icon: 72, text: 'text-2xl' },
};

export function Logo({ className, showText = true, size = 'md' }: LogoProps) {
  const { icon, text } = sizes[size];

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="48" height="48" rx="12" fill="#09a13c" />
        <path
          d="M34 14H14C12.9 14 12 14.9 12 16V32C12 33.1 12.9 34 14 34H18L24 40L30 34H34C35.1 34 36 33.1 36 32V16C36 14.9 35.1 14 34 14Z"
          fill="white"
        />
        <circle cx="19" cy="24" r="2.5" fill="#09a13c" />
        <circle cx="29" cy="24" r="2.5" fill="#09a13c" />
      </svg>
      {showText && (
        <span className={cn('font-semibold tracking-tight', text)}>
          <span className="text-foreground">Chat</span>
          <span className="font-bold">APP</span>
        </span>
      )}
    </div>
  );
}
