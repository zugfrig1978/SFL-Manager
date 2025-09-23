import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sidebar } from '@/components/navigation/sidebar';
import { MobileNav } from '@/components/navigation/mobile-nav';
import { CalendarInterface } from '@/components/calendar/calendar-interface';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Play, Clock, Menu } from 'lucide-react';
import { useGameState } from '@/hooks/use-game-state';

// Mock user ID for demo - in real app this would come from auth
const MOCK_USER_ID = 'demo-user-123';

export default function Fixtures() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'calendar' | 'list'>('calendar');
  const { gameState, isLoading } = useGameState(MOCK_USER_ID);

  // Fetch fixtures data
  const { data: fixtures = [], isLoading: fixturesLoading } = useQuery({
    queryKey: ['/api/fixtures', gameState.season?.id],
    queryFn: () => fetch(`/api/fixtures?seasonId=${gameState.season?.id}`).then(res => res.json()),
    enabled: !!gameState.season?.id,
  });
  
  // Fetch teams for calendar display
  const { data: teams = [] } = useQuery({
    queryKey: ['/api/teams', { userId: MOCK_USER_ID }],
  });

  if (isLoading || fixturesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading fixtures...</p>
        </div>
      </div>
    );
  }

  const nextFixtures = Array.isArray(fixtures) ? fixtures
    .filter((f: any) => !f.isCompleted)
    .slice(0, 5) : [];

  const recentResults = Array.isArray(fixtures) ? fixtures
    .filter((f: any) => f.isCompleted)
    .slice(0, 5) : [];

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
                <h2 className="text-2xl font-bold">Fixtures</h2>
                <p className="text-muted-foreground">Season schedule and results</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <div className="text-sm text-muted-foreground">Round {gameState.currentRound} of 22</div>
                <div className="text-sm font-medium">2026 Season</div>
              </div>
              <div className="flex rounded-lg border">
                <Button
                  variant={currentView === 'calendar' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setCurrentView('calendar')}
                  data-testid="button-calendar-view"
                >
                  <Calendar className="w-4 h-4 mr-1" />
                  Calendar
                </Button>
                <Button
                  variant={currentView === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setCurrentView('list')}
                  data-testid="button-list-view"
                >
                  List
                </Button>
              </div>
            </div>
          </div>
        </header>

        <div className="p-6 space-y-6">
          {currentView === 'calendar' ? (
            <CalendarInterface 
              fixtures={Array.isArray(fixtures) ? fixtures : []}
              currentRound={gameState.currentRound}
              userTeamId={gameState.userTeam?.id}
              teams={Array.isArray(teams) ? teams : []}
            />
          ) : (
            <div className="space-y-6">
              {/* Upcoming Fixtures */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="w-5 h-5" />
                    <span>Upcoming Fixtures</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {nextFixtures.length > 0 ? (
                    <div className="space-y-4">
                      {nextFixtures.map((fixture: any, index: number) => (
                        <div 
                          key={index}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                          data-testid={`fixture-upcoming-${index}`}
                        >
                          <div className="flex items-center space-x-4">
                            <div className="text-center">
                              <div className="text-sm font-medium">Round {fixture.round || gameState.currentRound}</div>
                              <div className="text-xs text-muted-foreground">
                                {fixture.scheduledDate ? new Date(fixture.scheduledDate).toLocaleDateString() : 'TBD'}
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">{fixture.homeTeam?.nickname || 'Home Team'}</span>
                              <span className="text-muted-foreground">vs</span>
                              <span className="font-medium">{fixture.awayTeam?.nickname || 'Away Team'}</span>
                            </div>
                          </div>
                          <Button size="sm" data-testid={`button-simulate-${index}`}>
                            <Play className="w-4 h-4 mr-1" />
                            Simulate
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Calendar className="w-12 h-12 mx-auto mb-2" />
                      <p>No upcoming fixtures</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Results */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Results</CardTitle>
                </CardHeader>
                <CardContent>
                  {recentResults.length > 0 ? (
                    <div className="space-y-4">
                      {recentResults.map((result: any, index: number) => (
                        <div 
                          key={index}
                          className="flex items-center justify-between p-4 border rounded-lg"
                          data-testid={`result-recent-${index}`}
                        >
                          <div className="flex items-center space-x-4">
                            <div className="text-center">
                              <div className="text-sm font-medium">Round {result.round}</div>
                              <div className="text-xs text-muted-foreground">
                                {result.completedAt ? new Date(result.completedAt).toLocaleDateString() : 'Recently'}
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">{result.homeTeam?.nickname || 'Home Team'}</span>
                              <Badge variant="outline">{result.homeScore || 0}</Badge>
                              <span className="text-muted-foreground">-</span>
                              <Badge variant="outline">{result.awayScore || 0}</Badge>
                              <span className="font-medium">{result.awayTeam?.nickname || 'Away Team'}</span>
                            </div>
                          </div>
                          <Button variant="outline" size="sm" data-testid={`button-view-result-${index}`}>
                            View Details
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Play className="w-12 h-12 mx-auto mb-2" />
                      <p>No results yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
