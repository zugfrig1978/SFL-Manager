import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { 
  Gauge, 
  Users, 
  UserCheck, 
  Calendar, 
  Trophy,
  Lock
} from 'lucide-react';

const mobileNavItems = [
  { href: '/dashboard', label: 'Dashboard', icon: Gauge, shortLabel: 'Dashboard' },
  { href: '/team-setup', label: 'Team Setup', icon: Users, shortLabel: 'Team' },
  { href: '/squad', label: 'Squad', icon: UserCheck, shortLabel: 'Squad' },
  { href: '/fixtures', label: 'Fixtures', icon: Calendar, shortLabel: 'Fixtures' },
  { href: '/ladder', label: 'Ladder', icon: Trophy, shortLabel: 'Ladder' },
];

export function MobileNav() {
  const [location] = useLocation();
  
  // Check if user has created their team
  const MOCK_USER_ID = 'demo-user-123';
  const { data: teams = [] } = useQuery({
    queryKey: ['/api/teams', { userId: MOCK_USER_ID }],
  });
  
  const hasTeam = (teams as any[]).length > 0;

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 gradient-primary text-white z-50">
      <div className="flex justify-around py-3">
        {mobileNavItems.map((item) => {
          const isActive = location === item.href || (item.href === '/dashboard' && location === '/');
          const Icon = item.icon;
          
          const isDisabled = !hasTeam && item.href !== '/dashboard' && item.href !== '/team-setup';
          
          if (isDisabled) {
            return (
              <div
                key={item.href}
                className="flex flex-col items-center space-y-1 p-2 rounded-lg opacity-50 cursor-not-allowed"
                data-testid={`mobile-nav-${item.shortLabel.toLowerCase()}-disabled`}
              >
                <Lock className="w-5 h-5" />
                <span className="text-xs">{item.shortLabel}</span>
              </div>
            );
          }
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center space-y-1 p-2 rounded-lg transition-colors",
                isActive ? "bg-white/20" : "hover:bg-white/10"
              )}
              data-testid={`mobile-nav-${item.shortLabel.toLowerCase()}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{item.shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
