import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { 
  Gauge, 
  Users, 
  UserCheck, 
  Calendar, 
  Trophy 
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

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 gradient-primary text-white z-50">
      <div className="flex justify-around py-3">
        {mobileNavItems.map((item) => {
          const isActive = location === item.href || (item.href === '/dashboard' && location === '/');
          const Icon = item.icon;
          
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
