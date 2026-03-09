import type { ReactNode } from 'react';

interface AppShellProps {
  children: ReactNode;
  headerRight?: ReactNode;
  title?: string;
}

export function AppShell({ children, headerRight, title = 'Dashboard' }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#F8F9FC' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-50 flex items-center justify-between px-6 h-14 border-b"
        style={{
          backgroundColor: '#FFFFFF',
          borderColor: '#E8ECF4',
          boxShadow: '0 1px 3px 0 rgba(15,23,41,0.06)',
        }}
      >
        <span
          className="font-bold text-xl leading-none"
          style={{ color: '#0F1729', fontFamily: 'var(--font-display)' }}
        >
          {title}
        </span>

        {headerRight && (
          <div className="flex items-center gap-2">{headerRight}</div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1 p-6">
        {children}
      </main>
    </div>
  );
}
