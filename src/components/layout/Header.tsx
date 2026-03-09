import type { ReactNode } from 'react';

interface HeaderProps {
  right?: ReactNode;
}

export function Header({ right }: HeaderProps) {
  return (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center gap-3">
        <span
          className="font-bold text-xl leading-none"
          style={{ color: '#0F1729', fontFamily: 'var(--font-display)' }}
        >
          Dashboard
        </span>
      </div>
      {right && <div className="flex items-center gap-2">{right}</div>}
    </div>
  );
}
