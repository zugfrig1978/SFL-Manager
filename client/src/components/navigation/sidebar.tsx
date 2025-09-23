import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { 
  Gauge, 
  Users, 
  UserCheck, 
  Calendar, 
  Trophy, 
  FileText, 
  TrendingUp,
  Save,
  Star,
  ArrowLeftRight,
  Award
} from 'lucide-react';

const navigationItems = [
  { href: '/dashboard', label: 'Dashboard', icon: Gauge },
  { href: '/team-setup', label: 'Team Setup', icon: Users },
  { href: '/squad', label: 'Squad', icon: UserCheck },
  { href: '/fixtures', label: 'Fixtures', icon: Calendar },
  { href: '/ladder', label: 'Ladder', icon: Trophy },
  { href: '/contracts', label: 'Contracts', icon: FileText },
  { href: '/draft', label: 'Draft', icon: Star },
  { href: '/trades', label: 'Trades', icon: ArrowLeftRight },
  { href: '/awards', label: 'Awards', icon: Award },
  { href: '/analytics', label: 'Analytics', icon: TrendingUp },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 gradient-primary text-white shadow-xl hidden lg:block">
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-8" data-testid="app-title">SFL Manager</h1>
        
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const isActive = location === item.href || (item.href === '/dashboard' && location === '/');
            const Icon = item.icon;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center space-x-3 p-3 rounded-lg transition-colors",
                  isActive 
                    ? "bg-white/20 backdrop-blur" 
                    : "hover:bg-white/10"
                )}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
      
      {/* Save Game Section */}
      <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-white/20">
        <button 
          className="w-full bg-white/20 hover:bg-white/30 p-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
          data-testid="button-save-game"
        >
          <Save className="w-4 h-4" />
          <span>Save Game</span>
        </button>
      </div>
    </aside>
  );
}
