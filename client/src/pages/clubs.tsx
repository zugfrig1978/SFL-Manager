import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sidebar } from '@/components/navigation/sidebar';
import { MobileNav } from '@/components/navigation/mobile-nav';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getTeamLogo } from '@/lib/team-logos';
import { 
  Users, 
  MapPin, 
  Trophy, 
  TrendingUp,
  Star,
  DollarSign,
  Menu
} from 'lucide-react';
import { Link } from 'wouter';

export default function Clubs() {
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);

  // Mock user ID for demo - in real app this would come from auth
  const MOCK_USER_ID = 'demo-user-123';

  // Fetch all teams
  const { data: teams, isLoading: teamsLoading } = useQuery({
    queryKey: ['/api/teams', { userId: MOCK_USER_ID }],
  });

  // Fetch current season ladder for team positions
  const { data: activeSeason } = useQuery({
    queryKey: ['/api/seasons/active', { userId: MOCK_USER_ID }],
  });

  const { data: ladder } = useQuery({
    queryKey: ['/api/ladder', (activeSeason as any)?.id],
    enabled: !!((activeSeason as any)?.id)
  });


  if (teamsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading clubs...</p>
        </div>
      </div>
    );
  }

  const allTeams = (teams as any) || [];
  const ladderPositions = (ladder as any[]) || [];

  const getTeamPosition = (teamId: string) => {
    const position = ladderPositions.findIndex((entry: any) => entry.teamId === teamId) + 1;
    return position || '-';
  };

  const getTeamStats = (teamId: string) => {
    const ladderEntry = ladderPositions.find((entry: any) => entry.teamId === teamId);
    return ladderEntry || { wins: 0, losses: 0, draws: 0, points: 0, percentage: 0 };
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
        {/* Header */}
        <header className="bg-card border-b border-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <h2 className="text-2xl font-bold">SFL Clubs</h2>
                <p className="text-muted-foreground">All 12 teams in the Simulated Football League</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" data-testid="badge-total-clubs">
                {allTeams.length} Clubs
              </Badge>
            </div>
          </div>
        </header>

        <div className="p-6 space-y-6">
          {/* Clubs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {allTeams.map((team: any) => {
              const stats = getTeamStats(team.id);
              const position = getTeamPosition(team.id);
              
              return (
                <Card 
                  key={team.id} 
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setSelectedTeam(selectedTeam === team.id ? null : team.id)}
                  data-testid={`card-club-${team.id}`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-12 h-12">
                        {getTeamLogo(team.nickname) && (
                          <AvatarImage 
                            src={getTeamLogo(team.nickname)!} 
                            alt={`${team.location} ${team.nickname} logo`}
                          />
                        )}
                        <AvatarFallback 
                          className="text-white font-bold text-lg"
                          style={{ backgroundColor: team.colors?.[0] || '#374151' }}
                        >
                          {team.location?.substring(0, 2).toUpperCase() || 'SF'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <CardTitle className="text-lg">{team.location}</CardTitle>
                        <p className="text-sm text-muted-foreground font-medium">
                          {team.nickname}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {/* Ladder Position */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Ladder Position</span>
                      <Badge 
                        variant={typeof position === 'number' && position <= 8 ? "default" : "secondary"}
                        data-testid={`badge-position-${team.id}`}
                      >
                        {position === '-' ? 'N/A' : `#${position}`}
                      </Badge>
                    </div>

                    {/* Season Record */}
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <div className="text-lg font-bold text-green-600">{stats.wins}</div>
                        <div className="text-xs text-muted-foreground">Wins</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-red-600">{stats.losses}</div>
                        <div className="text-xs text-muted-foreground">Losses</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-yellow-600">{stats.draws}</div>
                        <div className="text-xs text-muted-foreground">Draws</div>
                      </div>
                    </div>

                    {/* Team Details */}
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Home Ground:</span>
                        <span className="font-medium">{team.homeGround || 'SFL Stadium'}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Users className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Squad Size:</span>
                        <span className="font-medium">{team.squadSize || 0}/44</span>
                      </div>

                      <div className="flex items-center space-x-2">
                        <DollarSign className="w-4 h-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Salary Cap:</span>
                        <span className="font-medium">
                          ${((team.totalSalary || 0) / 1000000).toFixed(1)}M
                        </span>
                      </div>
                    </div>

                    {/* Team Colors */}
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-muted-foreground">Colors:</span>
                      <div className="flex space-x-1">
                        <div 
                          className="w-4 h-4 rounded-full border"
                          style={{ backgroundColor: team.colors?.[0] || '#374151' }}
                          data-testid={`color-primary-${team.id}`}
                        />
                        <div 
                          className="w-4 h-4 rounded-full border"
                          style={{ backgroundColor: team.colors?.[1] || '#ffffff' }}
                          data-testid={`color-secondary-${team.id}`}
                        />
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="pt-2 flex space-x-2">
                      <Link href={`/squad`}>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          data-testid={`button-view-squad-${team.id}`}
                        >
                          <Users className="w-4 h-4 mr-1" />
                          Squad
                        </Button>
                      </Link>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        data-testid={`button-view-stats-${team.id}`}
                      >
                        <TrendingUp className="w-4 h-4 mr-1" />
                        Stats
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Empty State */}
          {allTeams.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <Trophy className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Clubs Found</h3>
                <p className="text-muted-foreground">
                  Set up your team to see all SFL clubs in the competition.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <MobileNav />
    </div>
  );
}