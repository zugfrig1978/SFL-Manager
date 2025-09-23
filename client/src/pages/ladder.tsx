import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sidebar } from '@/components/navigation/sidebar';
import { MobileNav } from '@/components/navigation/mobile-nav';
import { LadderTable } from '@/components/ladder/ladder-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, TrendingUp, Menu } from 'lucide-react';
import { useGameState } from '@/hooks/use-game-state';

// Mock user ID for demo - in real app this would come from auth
const MOCK_USER_ID = 'demo-user-123';

export default function Ladder() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { gameState, isLoading } = useGameState(MOCK_USER_ID);

  // Fetch ladder data
  const { data: ladderTeams = [], isLoading: ladderLoading } = useQuery<any[]>({
    queryKey: ['/api/ladder', gameState.season?.id],
    queryFn: () => fetch(`/api/ladder/${gameState.season?.id}`).then(res => res.json()),
    enabled: !!gameState.season?.id,
  });

  if (isLoading || ladderLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading ladder...</p>
        </div>
      </div>
    );
  }

  const userTeamPosition = ladderTeams.findIndex((team: any) => 
    team.id === gameState.userTeam?.id
  ) + 1;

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
                <h2 className="text-2xl font-bold">SFL Ladder 2026</h2>
                <p className="text-muted-foreground">
                  After Round {gameState.currentRound} of 22
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <div className="text-sm text-muted-foreground">Your Position</div>
                <div className="text-lg font-bold text-primary">
                  {userTeamPosition > 0 ? `${userTeamPosition}${getOrdinalSuffix(userTeamPosition)}` : 'N/A'}
                </div>
              </div>
              <Trophy className="w-6 h-6 text-yellow-500" />
            </div>
          </div>
        </header>

        <div className="p-6 space-y-6">
          {/* Your Team Quick Stats */}
          {gameState.userTeam && userTeamPosition > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span className="text-2xl">{gameState.userTeam.emoji}</span>
                  <span>{gameState.userTeam.location} {gameState.userTeam.nickname}</span>
                  <Badge variant={userTeamPosition <= 5 ? 'default' : userTeamPosition <= 8 ? 'secondary' : 'outline'}>
                    {userTeamPosition <= 5 ? 'Finals' : userTeamPosition <= 8 ? 'Contention' : 'Rebuilding'}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{userTeamPosition}</div>
                    <div className="text-sm text-muted-foreground">Position</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">0</div>
                    <div className="text-sm text-muted-foreground">Points</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">0</div>
                    <div className="text-sm text-muted-foreground">Wins</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">100.0</div>
                    <div className="text-sm text-muted-foreground">Percentage</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Ladder Table */}
          <LadderTable 
            teams={Array.isArray(ladderTeams) ? ladderTeams : []} 
            userTeamId={gameState.userTeam?.id}
            currentRound={gameState.currentRound}
          />

          {/* Finals Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Trophy className="w-5 h-5" />
                <span>McIntyre Final 5 System</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-4 h-4 bg-green-500 rounded mx-auto mb-2"></div>
                  <div className="font-semibold">Finals (Top 5)</div>
                  <div className="text-sm text-muted-foreground">
                    Automatic qualification to finals series
                  </div>
                </div>
                <div className="text-center">
                  <div className="w-4 h-4 bg-yellow-500 rounded mx-auto mb-2"></div>
                  <div className="font-semibold">In Contention (6-8)</div>
                  <div className="text-sm text-muted-foreground">
                    Still mathematical chance to make finals
                  </div>
                </div>
                <div className="text-center">
                  <div className="w-4 h-4 bg-red-500 rounded mx-auto mb-2"></div>
                  <div className="font-semibold">Out of Finals (9-12)</div>
                  <div className="text-sm text-muted-foreground">
                    Focus on development for next season
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Season Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="w-5 h-5" />
                <span>Season Statistics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold">0</div>
                  <div className="text-sm text-muted-foreground">Total Goals</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">0</div>
                  <div className="text-sm text-muted-foreground">Total Points</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">0</div>
                  <div className="text-sm text-muted-foreground">Matches Played</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">0.0</div>
                  <div className="text-sm text-muted-foreground">Avg. Score</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <MobileNav />
    </div>
  );
}

function getOrdinalSuffix(num: number): string {
  const j = num % 10;
  const k = num % 100;
  if (j === 1 && k !== 11) return 'st';
  if (j === 2 && k !== 12) return 'nd';
  if (j === 3 && k !== 13) return 'rd';
  return 'th';
}
