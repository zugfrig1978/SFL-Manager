import { useQuery } from '@tanstack/react-query';
import { Sidebar } from '@/components/navigation/sidebar';
import { MobileNav } from '@/components/navigation/mobile-nav';
import { SquadOverview } from '@/components/squad/squad-overview';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Settings, Menu, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { useGameState } from '@/hooks/use-game-state';

// Mock user ID for demo - in real app this would come from auth
const MOCK_USER_ID = 'demo-user-123';

export default function Squad() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { gameState, isLoading } = useGameState(MOCK_USER_ID);

  // Fetch squad data
  const { data: players = [], isLoading: playersLoading } = useQuery({
    queryKey: ['/api/teams', gameState.userTeam?.id, 'players'],
    enabled: !!gameState.userTeam?.id,
  });

  if (isLoading || playersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading squad...</p>
        </div>
      </div>
    );
  }

  if (!gameState.userTeam) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          <div className="min-h-screen flex items-center justify-center">
            <Card className="max-w-md mx-4">
              <CardContent className="pt-6 text-center">
                <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Team Created</h3>
                <p className="text-muted-foreground mb-4">
                  You need to create a team first before viewing your squad.
                </p>
                <Button className="gradient-primary" onClick={() => window.location.href = '/team-setup'}>
                  Create Your Team
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>

        <MobileNav />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
        {/* Header */}
        <header className="bg-card border-b border-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button 
                className="lg:hidden p-2 text-muted-foreground"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                data-testid="button-menu-toggle"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-2xl font-bold flex items-center space-x-2">
                  <span>Squad</span>
                  <span className="text-2xl">{gameState.userTeam.emoji}</span>
                </h2>
                <p className="text-muted-foreground">
                  {gameState.userTeam.location} {gameState.userTeam.nickname}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <div className="text-sm text-muted-foreground">Squad Size</div>
                <div className="text-sm font-medium">{Array.isArray(players) ? players.length : 0} players</div>
              </div>
              <Button variant="ghost" size="icon" data-testid="button-squad-settings">
                <Settings className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </header>

        <div className="p-6">
          {Array.isArray(players) && players.length > 0 ? (
            <SquadOverview 
              players={Array.isArray(players) ? players : []} 
              team={gameState.userTeam}
            />
          ) : (
            <div className="text-center py-16">
              <UserCheck className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No Players Found</h3>
              <p className="text-muted-foreground mb-4">
                Your squad hasn't been generated yet. Complete team setup first.
              </p>
              <Button 
                className="gradient-primary" 
                onClick={() => window.location.href = '/team-setup'}
                data-testid="button-complete-setup"
              >
                Complete Team Setup
              </Button>
            </div>
          )}
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
