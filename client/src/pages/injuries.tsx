import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { AlertTriangle, Calendar, User, TrendingDown } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { useGameState } from '@/hooks/use-game-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { InjuryWithPlayer } from '@shared/schema';

const MOCK_USER_ID = 'demo-user-123';

export default function Injuries() {
  const { gameState, isLoading: gameStateLoading } = useGameState(MOCK_USER_ID);
  
  // Fetch injuries for the current season
  const { data: injuriesData, isLoading: injuriesLoading } = useQuery<{ injuries: InjuryWithPlayer[] }>({
    queryKey: ['/api/injuries', gameState.season?.id],
    queryFn: async () => {
      const response = await fetch(`/api/injuries?seasonId=${gameState.season?.id}`);
      if (!response.ok) throw new Error('Failed to fetch injuries');
      return response.json();
    },
    enabled: !!gameState.season?.id,
  });
  
  const injuries = injuriesData?.injuries || [];
  const isLoading = gameStateLoading || injuriesLoading;

  // Get team names for display
  const teamMap = new Map(gameState.allTeams.map(team => [team.id, team.name]));
  
  const activeInjuries = injuries.filter(injury => injury.isActive && !injury.actualReturn);
  const recentInjuries = injuries.filter(injury => !injury.isActive || injury.actualReturn);

  return (
    <div className="min-h-screen bg-background text-foreground p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <PageHeader title="Injuries" subtitle="Track and manage player injuries across all teams" />

        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="active" data-testid="tab-active-injuries">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Active ({activeInjuries.length})
            </TabsTrigger>
            <TabsTrigger value="recent" data-testid="tab-recent-injuries">
              <Calendar className="w-4 h-4 mr-2" />
              Recent ({recentInjuries.length})
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-injury-analytics">
              <TrendingDown className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Current Active Injuries</CardTitle>
                <CardDescription>
                  Players currently sidelined due to injury
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="flex items-center space-x-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-[200px]" />
                          <Skeleton className="h-4 w-[150px]" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : activeInjuries.length === 0 ? (
                  <div className="text-center py-12">
                    <AlertTriangle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">
                      No Active Injuries
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Great! No players are currently injured.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeInjuries.map((injury) => (
                      <Card key={injury.id} className="p-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-12 w-12">
                            <AvatarFallback>
                              {`${injury.player.firstName[0]}${injury.player.lastName[0]}`}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h3 className="font-semibold" data-testid={`player-name-${injury.id}`}>
                                {injury.player.firstName} {injury.player.lastName}
                              </h3>
                              <Badge variant="destructive" data-testid={`injury-status-${injury.id}`}>
                                Injured
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {injury.player.position} • {teamMap.get(injury.player.teamId) || 'Unknown Team'}
                            </p>
                            <div className="space-y-1">
                              <p className="text-sm" data-testid={`injury-type-${injury.id}`}>
                                <strong>Injury:</strong> {injury.injuryType} ({injury.bodyPart})
                              </p>
                              <p className="text-sm" data-testid={`injury-severity-${injury.id}`}>
                                <strong>Severity:</strong> {injury.severity}
                              </p>
                              <p className="text-sm" data-testid={`injury-weeks-${injury.id}`}>
                                <strong>Weeks Remaining:</strong> {injury.remainingWeeks}
                              </p>
                              <p className="text-sm" data-testid={`injury-date-${injury.id}`}>
                                <strong>Sustained:</strong> Round {injury.sustainedInRound}
                              </p>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recent" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Injuries</CardTitle>
                <CardDescription>
                  Players who have recently recovered from injuries
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(2)].map((_, i) => (
                      <div key={i} className="flex items-center space-x-4">
                        <Skeleton className="h-12 w-12 rounded-full" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-[200px]" />
                          <Skeleton className="h-4 w-[150px]" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentInjuries.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">
                      No Recent Injuries
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      No injury history available.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentInjuries.map((injury) => (
                      <Card key={injury.id} className="p-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-12 w-12">
                            <AvatarFallback>
                              {`${injury.player.firstName[0]}${injury.player.lastName[0]}`}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h3 className="font-semibold" data-testid={`player-name-${injury.id}`}>
                                {injury.player.firstName} {injury.player.lastName}
                              </h3>
                              <Badge variant="secondary" data-testid={`injury-status-${injury.id}`}>
                                Recovered
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {injury.player.position} • {teamMap.get(injury.player.teamId) || 'Unknown Team'}
                            </p>
                            <div className="space-y-1">
                              <p className="text-sm" data-testid={`injury-type-${injury.id}`}>
                                <strong>Injury:</strong> {injury.injuryType} ({injury.bodyPart})
                              </p>
                              <p className="text-sm" data-testid={`injury-severity-${injury.id}`}>
                                <strong>Severity:</strong> {injury.severity}
                              </p>
                              <p className="text-sm" data-testid={`injury-date-${injury.id}`}>
                                <strong>Sustained:</strong> Round {injury.sustainedInRound}
                              </p>
                              {injury.actualReturn && (
                                <p className="text-sm" data-testid={`recovery-date-${injury.id}`}>
                                  <strong>Recovered:</strong> {new Date(injury.actualReturn).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Injury Statistics</CardTitle>
                  <CardDescription>League-wide injury trends</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <TrendingDown className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">
                      Analytics Coming Soon
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Detailed injury analytics will be available here.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Team Injury Rates</CardTitle>
                  <CardDescription>Injuries by team comparison</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <User className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">
                      Team Comparisons
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Team injury rate comparisons will be shown here.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}