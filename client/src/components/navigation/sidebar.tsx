import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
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
  Award,
  AlertTriangle,
  Shield,
  Lock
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
  { href: '/clubs', label: 'Clubs', icon: Users },
  { href: '/injuries', label: 'Injuries', icon: AlertTriangle },
  { href: '/suspensions', label: 'Suspensions', icon: Shield },
];

export function Sidebar() {
  const [location] = useLocation();
  
  // Check if user has created their team
  const MOCK_USER_ID = 'demo-user-123';
  const { data: teams = [] } = useQuery({
    queryKey: ['/api/teams', { userId: MOCK_USER_ID }],
  });
  
  const hasTeam = (teams as any[]).length > 0;
  const userTeam = (teams as any[]).find((team: any) => team.isUserTeam);

  return (
    <aside className="w-64 gradient-primary text-white shadow-xl hidden lg:block">
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-8" data-testid="app-title">SFL Manager</h1>
        
        {!hasTeam && (
          <div className="mb-4 p-3 bg-yellow-500/20 rounded-lg border border-yellow-500/30">
            <p className="text-sm text-yellow-100">Create your team to unlock all features</p>
          </div>
        )}
        
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const isActive = location === item.href || (item.href === '/dashboard' && location === '/');
            const Icon = item.icon;
            
            const isDisabled = !hasTeam && item.href !== '/dashboard' && item.href !== '/team-setup';
            
            if (isDisabled) {
              return (
                <div
                  key={item.href}
                  className="flex items-center space-x-3 p-3 rounded-lg opacity-50 cursor-not-allowed"
                  data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}-disabled`}
                >
                  <Lock className="w-5 h-5" />
                  <span>{item.label}</span>
                </div>
              );
            }
            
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
