import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Sidebar } from '@/components/navigation/sidebar';
import { MobileNav } from '@/components/navigation/mobile-nav';
import { PageHeader } from '@/components/shared/page-header';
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
  const [simulatingFixtures, setSimulatingFixtures] = useState<Set<string>>(new Set());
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
  
  // Simulate match mutation - MUST be at top level with other hooks
  const simulateMatchMutation = useMutation({
    mutationFn: async (fixtureId: string) => {
      return apiRequest(`/api/simulate-match/${fixtureId}`, {
        method: 'POST',
      });
    },
    onSuccess: (data, fixtureId) => {
      // Update loading state
      setSimulatingFixtures(prev => {
        const newSet = new Set(prev);
        newSet.delete(fixtureId);
        return newSet;
      });
      
      // Invalidate and refetch fixtures
      queryClient.invalidateQueries({ queryKey: ['/api/fixtures'] });
      queryClient.invalidateQueries({ queryKey: ['/api/ladder'] });
      
      // Show success message with result
      console.log('Match simulated successfully:', data);
    },
    onError: (error, fixtureId) => {
      setSimulatingFixtures(prev => {
        const newSet = new Set(prev);
        newSet.delete(fixtureId);
        return newSet;
      });
      console.error('Failed to simulate match:', error);
    }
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


  const handleSimulateMatch = (fixture: any) => {
    if (!fixture.id) {
      console.error('Fixture ID is missing');
      return;
    }
    
    setSimulatingFixtures(prev => new Set(prev).add(fixture.id));
    simulateMatchMutation.mutate(fixture.id);
  };
  
  // Handle simulate next match from calendar
  const handleSimulateNext = () => {
    // Find the next unplayed fixture for the user's team
    const nextFixture = Array.isArray(fixtures) ? fixtures.find((f: any) => 
      !f.isCompleted && 
      (f.homeTeamId === gameState.userTeam?.id || f.awayTeamId === gameState.userTeam?.id)
    ) : null;
    
    if (nextFixture) {
      handleSimulateMatch(nextFixture);
    } else {
      console.log('No upcoming fixtures found for your team');
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
        <PageHeader 
          title="Fixtures" 
          subtitle="Season schedule and results"
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
          rightContent={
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
          }
        />

        <div className="p-6 space-y-6">
          {currentView === 'calendar' ? (
            <CalendarInterface 
              fixtures={Array.isArray(fixtures) ? fixtures : []}
              currentRound={gameState.currentRound}
              userTeamId={gameState.userTeam?.id}
              teams={Array.isArray(teams) ? teams : []}
              onSimulateNext={handleSimulateNext}
              isSimulating={simulateMatchMutation.isPending}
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
                          <Button 
                            size="sm" 
                            data-testid={`button-simulate-${index}`}
                            onClick={() => handleSimulateMatch(fixture)}
                            disabled={simulatingFixtures.has(fixture.id) || simulateMatchMutation.isPending}
                          >
                            {simulatingFixtures.has(fixture.id) ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-1"></div>
                            ) : (
                              <Play className="w-4 h-4 mr-1" />
                            )}
                            {simulatingFixtures.has(fixture.id) ? 'Simulating...' : 'Simulate'}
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
