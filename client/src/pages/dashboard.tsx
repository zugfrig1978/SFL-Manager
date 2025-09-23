import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useGameState } from '@/hooks/use-game-state';
import { Sidebar } from '@/components/navigation/sidebar';
import { MobileNav } from '@/components/navigation/mobile-nav';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  Calendar, 
  Trophy, 
  TrendingUp, 
  Play, 
  Settings,
  Menu,
  Clock,
  Cloud,
  Sun,
  CloudRain,
  ArrowRight,
  AlertCircle,
  ArrowLeftRight
} from 'lucide-react';
import { Link } from 'wouter';

// Mock user ID for demo - in real app this would come from auth
const MOCK_USER_ID = 'demo-user-123';

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { gameState, isLoading } = useGameState(MOCK_USER_ID);

  // Fetch game calendar data
  const { data: calendar, refetch: refetchCalendar } = useQuery({
    queryKey: ['/api/game/calendar', MOCK_USER_ID],
    queryFn: () => fetch(`/api/game/calendar?userId=${MOCK_USER_ID}`).then(res => res.json()),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Calendar functions
  const formatGameDate = (date: string | Date) => {
    const gameDate = typeof date === 'string' ? new Date(date) : date;
    return gameDate.toLocaleDateString('en-AU', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const advanceDay = async () => {
    try {
      const response = await fetch(`/api/game/advance-day?userId=${MOCK_USER_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        refetchCalendar(); // Refresh calendar data
        window.location.reload(); // Refresh game state
      } else {
        console.error('Failed to advance day');
      }
    } catch (error) {
      console.error('Error advancing day:', error);
    }
  };

  // Extract calendar data with fallbacks
  const currentDate = calendar?.calendar?.currentDate || new Date('2026-03-15');
  const currentRound = calendar?.calendar?.currentRound || gameState.currentRound;
  const seasonPhase = calendar?.calendar?.seasonPhase || 'Pre-Season';
  const tradeStatus = calendar?.calendar?.tradeStatus || { status: 'Open', color: 'text-green-600', deadline: 'Season not started' };
  const weather = calendar?.calendar?.weather || {
    condition: 'Partly Cloudy',
    temperature: 18,
    wind: 'Light'
  };
  
  // Use appropriate weather icon based on condition
  const WeatherIcon = weather.condition?.includes('Rain') ? CloudRain : 
                     weather.condition?.includes('Sun') ? Sun : Cloud;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading SFL Manager...</p>
        </div>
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
                <h2 className="text-2xl font-bold">Dashboard</h2>
                <p className="text-muted-foreground">Welcome to SFL Manager</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <div className="text-sm text-muted-foreground">Season 2026</div>
                <div className="text-sm font-medium">
                  Round {gameState.currentRound} of 22
                </div>
              </div>
              <Button variant="ghost" size="icon" data-testid="button-settings">
                <Settings className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </header>

        <div className="p-6 space-y-6">
          {/* Game Calendar & Weather */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Current Date & Time */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="w-5 h-5" />
                  <span>Game Date</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-lg font-bold" data-testid="current-game-date">
                    {formatGameDate(currentDate)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {seasonPhase}
                  </div>
                  <Button 
                    size="sm" 
                    className="w-full mt-3"
                    onClick={advanceDay}
                    data-testid="button-advance-day"
                  >
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Advance Day
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Weather Conditions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <WeatherIcon className="w-5 h-5" />
                  <span>Weather</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-lg font-bold" data-testid="weather-condition">
                    {weather.condition}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {weather.temperature}°C • {weather.wind} winds
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    Conditions affect match gameplay
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trade Period Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <ArrowLeftRight className="w-5 h-5" />
                  <span>Trade Period</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className={`text-lg font-bold ${tradeStatus.color}`}>
                    {tradeStatus.status}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {tradeStatus.deadline}
                  </div>
                  {currentRound <= 13 && (
                    <div className="flex items-center text-xs text-amber-600">
                      <AlertCircle className="w-3 h-3 mr-1" />
                      Deadline approaching
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card data-testid="card-teams">
              <CardContent className="p-6 text-center">
                <Users className="w-8 h-8 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold">{gameState.allTeams.length}</div>
                <div className="text-sm text-muted-foreground">Teams</div>
              </CardContent>
            </Card>
            
            <Card data-testid="card-round">
              <CardContent className="p-6 text-center">
                <Calendar className="w-8 h-8 mx-auto mb-2 text-green-500" />
                <div className="text-2xl font-bold">{gameState.currentRound}</div>
                <div className="text-sm text-muted-foreground">Current Round</div>
              </CardContent>
            </Card>
            
            <Card data-testid="card-season">
              <CardContent className="p-6 text-center">
                <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                <div className="text-2xl font-bold">2026</div>
                <div className="text-sm text-muted-foreground">Season</div>
              </CardContent>
            </Card>
            
            <Card data-testid="card-progress">
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                <div className="text-2xl font-bold">
                  {Math.round((gameState.currentRound / 22) * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">Complete</div>
              </CardContent>
            </Card>
          </div>

          {/* Season Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Season Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Round {gameState.currentRound} of 22</span>
                  <span className="text-sm text-muted-foreground">
                    {22 - gameState.currentRound} rounds remaining
                  </span>
                </div>
                <Progress 
                  value={(gameState.currentRound / 22) * 100} 
                  className="w-full"
                  data-testid="progress-season"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Home & Away Season</span>
                  <span>Finals Series</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Team Overview */}
          {gameState.userTeam ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>Your Team: {gameState.userTeam.location} {gameState.userTeam.nickname}</span>
                  <span className="text-2xl">{gameState.userTeam.emoji}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-2">Team Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Home Ground:</span>
                        <span>{gameState.userTeam.ground}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Coach:</span>
                        <span>{gameState.userTeam.coach || 'You'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Members:</span>
                        <span>{gameState.userTeam.members?.toLocaleString() || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Quick Actions</h4>
                    <div className="space-y-2">
                      <Link href="/squad">
                        <Button variant="outline" className="w-full justify-start" data-testid="button-view-squad">
                          <Users className="w-4 h-4 mr-2" />
                          View Squad
                        </Button>
                      </Link>
                      <Link href="/fixtures">
                        <Button variant="outline" className="w-full justify-start" data-testid="button-next-match">
                          <Play className="w-4 h-4 mr-2" />
                          Next Match
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Get Started</CardTitle>
              </CardHeader>
              <CardContent className="text-center py-8">
                <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Create Your Team</h3>
                <p className="text-muted-foreground mb-4">
                  Start your SFL Manager career by creating your team and building your squad.
                </p>
                <Link href="/team-setup">
                  <Button className="gradient-primary" data-testid="button-create-team">
                    Create Your Team
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Recent Activity & News */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {gameState.isSeasonActive ? (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 p-3 bg-muted rounded-lg">
                      <Calendar className="w-4 h-4 text-primary" />
                      <div className="flex-1">
                        <div className="font-medium">Round {gameState.currentRound} Fixtures</div>
                        <div className="text-sm text-muted-foreground">Matches scheduled this week</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted-foreground">
                    No recent activity
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>SFL News</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border-l-4 border-primary bg-primary/5">
                    <div className="font-medium">Inaugural Season Begins!</div>
                    <div className="text-sm text-muted-foreground mt-1">
                      Welcome to the first-ever SFL season. History in the making!
                    </div>
                  </div>
                  
                  <div className="p-3 border-l-4 border-green-500 bg-green-500/5">
                    <div className="font-medium">McIntyre Final 5 System</div>
                    <div className="text-sm text-muted-foreground mt-1">
                      Top 5 teams will compete in the inaugural SFL finals series.
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
