import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Shield, Gavel, Calendar, BarChart } from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { useGameState } from '@/hooks/use-game-state';
import { Skeleton } from '@/components/ui/skeleton';
import type { SuspensionWithPlayer } from '@shared/schema';

const MOCK_USER_ID = 'demo-user-123';

export default function Suspensions() {
  const { gameState, isLoading: gameStateLoading } = useGameState(MOCK_USER_ID);
  
  // Fetch suspensions for the current season
  const { data: suspensionsData, isLoading: suspensionsLoading } = useQuery<{ suspensions: SuspensionWithPlayer[] }>({
    queryKey: ['/api/suspensions', gameState.season?.id],
    queryFn: async () => {
      const response = await fetch(`/api/suspensions?seasonId=${gameState.season?.id}`);
      if (!response.ok) throw new Error('Failed to fetch suspensions');
      return response.json();
    },
    enabled: !!gameState.season?.id,
  });
  
  const suspensions = suspensionsData?.suspensions || [];
  const isLoading = gameStateLoading || suspensionsLoading;

  // Get team names for display
  const teamMap = new Map(gameState.allTeams.map(team => [team.id, team.name]));
  
  const activeSuspensions = suspensions.filter(suspension => suspension.isActive && !suspension.actualReturn);
  const recentSuspensions = suspensions.filter(suspension => !suspension.isActive || suspension.actualReturn);

  return (
    <div className="min-h-screen bg-background text-foreground p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <PageHeader title="Suspensions" subtitle="Track and manage player suspensions and tribunal outcomes" />

        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="active" data-testid="tab-active-suspensions">
              <Shield className="w-4 h-4 mr-2" />
              Active ({activeSuspensions.length})
            </TabsTrigger>
            <TabsTrigger value="recent" data-testid="tab-recent-suspensions">
              <Calendar className="w-4 h-4 mr-2" />
              Recent ({recentSuspensions.length})
            </TabsTrigger>
            <TabsTrigger value="tribunal" data-testid="tab-tribunal-reports">
              <Gavel className="w-4 h-4 mr-2" />
              Tribunal Reports
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Current Active Suspensions</CardTitle>
                <CardDescription>
                  Players currently serving suspensions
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
                ) : activeSuspensions.length === 0 ? (
                  <div className="text-center py-12">
                    <Shield className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">
                      No Active Suspensions
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      No players are currently suspended.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeSuspensions.map((suspension) => (
                      <Card key={suspension.id} className="p-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-12 w-12">
                            <AvatarFallback>
                              {`${suspension.player.firstName[0]}${suspension.player.lastName[0]}`}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h3 className="font-semibold" data-testid={`player-name-${suspension.id}`}>
                                {suspension.player.firstName} {suspension.player.lastName}
                              </h3>
                              <Badge variant="destructive" data-testid={`suspension-status-${suspension.id}`}>
                                Suspended
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {suspension.player.position} • {teamMap.get(suspension.player.teamId) || 'Unknown Team'}
                            </p>
                            <div className="space-y-1">
                              <p className="text-sm" data-testid={`suspension-reason-${suspension.id}`}>
                                <strong>Reason:</strong> {suspension.reason}
                              </p>
                              <p className="text-sm" data-testid={`suspension-grade-${suspension.id}`}>
                                <strong>Grade:</strong> {suspension.tribunalGrade}
                              </p>
                              <p className="text-sm" data-testid={`suspension-weeks-${suspension.id}`}>
                                <strong>Weeks Remaining:</strong> {suspension.remainingWeeks}
                              </p>
                              <p className="text-sm" data-testid={`suspension-date-${suspension.id}`}>
                                <strong>Suspended:</strong> Round {suspension.sustainedInRound}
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
                <CardTitle>Recently Completed Suspensions</CardTitle>
                <CardDescription>
                  Players who have recently returned from suspension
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
                ) : recentSuspensions.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">
                      No Recent Suspensions
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      No recent suspension history available.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentSuspensions.map((suspension) => (
                      <Card key={suspension.id} className="p-4">
                        <div className="flex items-start space-x-4">
                          <Avatar className="h-12 w-12">
                            <AvatarFallback>
                              {`${suspension.player.firstName[0]}${suspension.player.lastName[0]}`}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h3 className="font-semibold" data-testid={`player-name-${suspension.id}`}>
                                {suspension.player.firstName} {suspension.player.lastName}
                              </h3>
                              <Badge variant="secondary" data-testid={`suspension-status-${suspension.id}`}>
                                Completed
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {suspension.player.position} • {teamMap.get(suspension.player.teamId) || 'Unknown Team'}
                            </p>
                            <div className="space-y-1">
                              <p className="text-sm" data-testid={`suspension-reason-${suspension.id}`}>
                                <strong>Reason:</strong> {suspension.reason}
                              </p>
                              <p className="text-sm" data-testid={`suspension-grade-${suspension.id}`}>
                                <strong>Grade:</strong> {suspension.tribunalGrade}
                              </p>
                              <p className="text-sm" data-testid={`suspension-weeks-${suspension.id}`}>
                                <strong>Weeks Remaining:</strong> {suspension.remainingWeeks}
                              </p>
                              <p className="text-sm" data-testid={`suspension-date-${suspension.id}`}>
                                <strong>Suspended:</strong> Round {suspension.sustainedInRound}
                              </p>
                              {suspension.actualReturn && (
                                <p className="text-sm" data-testid={`suspension-end-${suspension.id}`}>
                                  <strong>Completed:</strong> {new Date(suspension.actualReturn).toLocaleDateString()}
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

          <TabsContent value="tribunal" className="space-y-6">
            <div className="grid grid-cols-1 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tribunal Reports</CardTitle>
                  <CardDescription>
                    Recent tribunal decisions and match review findings
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <Gavel className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">
                      No Tribunal Reports
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Tribunal reports and match review outcomes will appear here.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Suspension Statistics</CardTitle>
                  <CardDescription>
                    League-wide suspension trends and statistics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <BarChart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">
                      Statistics Coming Soon
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Detailed suspension statistics will be available here.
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