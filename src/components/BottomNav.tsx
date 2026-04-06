import { Link, useLocation } from 'react-router-dom';
import { Camera, Inbox, Target, CheckCircle2 } from 'lucide-react';
import { useCardFlow } from '@/contexts/CardFlowContext';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/capture', label: 'Capture', icon: Camera },
  { path: '/', label: 'Inbox', icon: Inbox, badgeKey: 'inbox' as const },
  { path: '/focus', label: 'Focus', icon: Target, badgeKey: 'tasks' as const },
  { path: '/completed', label: 'Done', icon: CheckCircle2 },
];

export function BottomNav() {
  const location = useLocation();
  const { inboxCount, activeTaskCount } = useCardFlow();

  const getBadge = (key?: 'inbox' | 'tasks') => {
    if (key === 'inbox' && inboxCount > 0) return inboxCount;
    if (key === 'tasks' && activeTaskCount > 0) return activeTaskCount;
    return null;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur-sm md:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.map(({ path, label, icon: Icon, badgeKey }) => {
          const active = location.pathname === path;
          const badge = getBadge(badgeKey);
          return (
            <Link
              key={path}
              to={path}
              className={cn(
                'relative flex flex-col items-center gap-0.5 px-3 py-1 text-xs transition-colors',
                active ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              {badge && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {badge}
                </span>
              )}
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function TopNav() {
  const location = useLocation();
  const { inboxCount, activeTaskCount } = useCardFlow();

  const getBadge = (key?: 'inbox' | 'tasks') => {
    if (key === 'inbox' && inboxCount > 0) return inboxCount;
    if (key === 'tasks' && activeTaskCount > 0) return activeTaskCount;
    return null;
  };

  return (
    <header className="hidden border-b bg-background/95 backdrop-blur-sm md:block">
      <div className="container flex h-14 items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">CardFlow</h1>
        <nav className="flex items-center gap-1">
          {navItems.map(({ path, label, icon: Icon, badgeKey }) => {
            const active = location.pathname === path;
            const badge = getBadge(badgeKey);
            return (
              <Link
                key={path}
                to={path}
                className={cn(
                  'relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                  active
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
                {badge && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
