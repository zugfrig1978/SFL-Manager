import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trophy, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface LadderTeam {
  id: string;
  location: string;
  nickname: string;
  emoji: string;
  ground: string;
  played: number;
  wins: number;
  losses: number;
  draws: number;
  pointsFor: number;
  pointsAgainst: number;
  percentage: number;
  points: number;
  position: number;
}

interface LadderTableProps {
  teams: LadderTeam[];
  userTeamId?: string;
  currentRound: number;
}

export function LadderTable({ teams, userTeamId, currentRound }: LadderTableProps) {
  // Mock data if no teams provided
  const mockTeams: LadderTeam[] = teams.length > 0 ? teams : [
    {
      id: '1',
      location: 'Your Team',
      nickname: 'Team',
      emoji: '🦆',
      ground: 'Home Ground',
      played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      percentage: 100.0,
      points: 0,
      position: 1
    },
    // Add 11 more mock teams to make 12 total
    ...Array.from({ length: 11 }, (_, i) => ({
      id: `${i + 2}`,
      location: `Team ${i + 2}`,
      nickname: 'Opponents',
      emoji: '🏈',
      ground: `Ground ${i + 2}`,
      played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      percentage: 100.0,
      points: 0,
      position: i + 2
    }))
  ];

  const ladderTeams = mockTeams.sort((a, b) => {
    // Sort by points descending, then by percentage descending
    if (a.points !== b.points) return b.points - a.points;
    return b.percentage - a.percentage;
  }).map((team, index) => ({ ...team, position: index + 1 }));

  const getPositionIndicator = (position: number) => {
    if (position <= 5) {
      return <div className="ladder-position-finals" data-testid={`position-indicator-${position}`} />;
    } else if (position <= 8) {
      return <div className="ladder-position-contention" data-testid={`position-indicator-${position}`} />;
    } else {
      return <div className="ladder-position-out" data-testid={`position-indicator-${position}`} />;
    }
  };

  const getFormTrend = (team: LadderTeam) => {
    // Mock form based on win/loss ratio
    if (team.played === 0) return null;
    const winRate = team.wins / team.played;
    
    if (winRate > 0.7) return <TrendingUp className="w-4 h-4 text-green-500" />;
    if (winRate < 0.3) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-yellow-500" />;
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>SFL Ladder 2026</span>
          <div className="text-sm text-muted-foreground">
            After Round {currentRound} of 22
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr className="text-left">
                <th className="p-4 text-sm font-medium">#</th>
                <th className="p-4 text-sm font-medium">Team</th>
                <th className="p-4 text-sm font-medium text-center">P</th>
                <th className="p-4 text-sm font-medium text-center">W</th>
                <th className="p-4 text-sm font-medium text-center">L</th>
                <th className="p-4 text-sm font-medium text-center">D</th>
                <th className="p-4 text-sm font-medium text-center">F</th>
                <th className="p-4 text-sm font-medium text-center">A</th>
                <th className="p-4 text-sm font-medium text-center">%</th>
                <th className="p-4 text-sm font-medium text-center">Pts</th>
                <th className="p-4 text-sm font-medium text-center">Form</th>
              </tr>
            </thead>
            <tbody>
              {ladderTeams.map((team, index) => {
                const isUserTeam = team.id === userTeamId;
                
                return (
                  <tr 
                    key={team.id}
                    className={`
                      border-b border-border hover:bg-muted/50 transition-colors
                      ${isUserTeam ? 'bg-primary/5 hover:bg-primary/10' : ''}
                    `}
                    data-testid={`ladder-row-${index}`}
                  >
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        <span className="w-6 text-center font-medium" data-testid={`position-${index}`}>
                          {team.position}
                        </span>
                        {getPositionIndicator(team.position)}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <span className="text-xl">{team.emoji}</span>
                        <div>
                          <div className={`font-medium ${isUserTeam ? 'text-primary' : ''}`}>
                            {team.location} {team.nickname}
                            {isUserTeam && (
                              <Badge variant="default" className="ml-2 text-xs">
                                Your Team
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">{team.ground}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-center font-medium" data-testid={`played-${index}`}>
                      {team.played}
                    </td>
                    <td className="p-4 text-center font-medium" data-testid={`wins-${index}`}>
                      {team.wins}
                    </td>
                    <td className="p-4 text-center font-medium" data-testid={`losses-${index}`}>
                      {team.losses}
                    </td>
                    <td className="p-4 text-center font-medium" data-testid={`draws-${index}`}>
                      {team.draws}
                    </td>
                    <td className="p-4 text-center font-medium" data-testid={`points-for-${index}`}>
                      {team.pointsFor}
                    </td>
                    <td className="p-4 text-center font-medium" data-testid={`points-against-${index}`}>
                      {team.pointsAgainst}
                    </td>
                    <td className="p-4 text-center font-medium" data-testid={`percentage-${index}`}>
                      {team.percentage.toFixed(1)}
                    </td>
                    <td className="p-4 text-center font-bold text-primary" data-testid={`total-points-${index}`}>
                      {team.points}
                    </td>
                    <td className="p-4 text-center">
                      {getFormTrend(team)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden space-y-3">
          {ladderTeams.map((team, index) => {
            const isUserTeam = team.id === userTeamId;
            
            return (
              <div 
                key={team.id}
                className={`
                  p-4 border rounded-lg
                  ${isUserTeam ? 'border-primary bg-primary/5' : 'border-border'}
                `}
                data-testid={`mobile-ladder-card-${index}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl font-bold text-primary">
                      {team.position}
                    </span>
                    {getPositionIndicator(team.position)}
                    <span className="text-xl">{team.emoji}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg text-primary">{team.points}</div>
                    <div className="text-xs text-muted-foreground">Points</div>
                  </div>
                </div>
                
                <div className="mb-3">
                  <div className={`font-semibold ${isUserTeam ? 'text-primary' : ''}`}>
                    {team.location} {team.nickname}
                    {isUserTeam && (
                      <Badge variant="default" className="ml-2 text-xs">
                        Your Team
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">{team.ground}</div>
                </div>
                
                <div className="grid grid-cols-4 gap-2 text-center text-sm">
                  <div>
                    <div className="font-medium">{team.wins}</div>
                    <div className="text-xs text-muted-foreground">W</div>
                  </div>
                  <div>
                    <div className="font-medium">{team.losses}</div>
                    <div className="text-xs text-muted-foreground">L</div>
                  </div>
                  <div>
                    <div className="font-medium">{team.draws}</div>
                    <div className="text-xs text-muted-foreground">D</div>
                  </div>
                  <div>
                    <div className="font-medium">{team.percentage.toFixed(1)}</div>
                    <div className="text-xs text-muted-foreground">%</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-6 pt-6 border-t">
          <h4 className="font-semibold mb-3 flex items-center space-x-2">
            <Trophy className="w-4 h-4" />
            <span>McIntyre Final 5 System</span>
          </h4>
          <div className="flex flex-wrap gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-muted-foreground">Finals (Top 5)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span className="text-muted-foreground">In Contention (6-8)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-muted-foreground">Out of Finals (9-12)</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
