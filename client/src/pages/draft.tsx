import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useGameState } from '@/hooks/use-game-state';
import { 
  Users, 
  Star, 
  TrendingUp, 
  MapPin, 
  Calendar,
  User,
  Trophy,
  ArrowUp,
  ArrowDown,
  Play,
  Shuffle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import type { 
  DraftProspectWithDetails, 
  DraftPick, 
  TradeWithItems 
} from '@shared/schema';

interface DraftPageData {
  prospects: DraftProspectWithDetails[];
  picks: DraftPick[];
  trades: TradeWithItems[];
}

export default function Draft() {
  const { toast } = useToast();
  const { gameState } = useGameState();
  const activeSeason = gameState?.activeSeason;
  const [selectedProspect, setSelectedProspect] = useState<DraftProspectWithDetails | null>(null);
  const [currentPickIndex, setCurrentPickIndex] = useState(0);

  // Fetch draft data
  const { data: draftData, isLoading, refetch } = useQuery<DraftPageData>({
    queryKey: ['/api/seasons', activeSeason?.id, 'draft'],
    enabled: !!activeSeason?.id,
    queryFn: async () => {
      const [prospectsRes, picksRes, tradesRes] = await Promise.all([
        fetch(`/api/seasons/${activeSeason!.id}/draft/prospects`),
        fetch(`/api/seasons/${activeSeason!.id}/draft/picks`),
        fetch(`/api/seasons/${activeSeason!.id}/trades`)
      ]);

      const [prospects, picks, trades] = await Promise.all([
        prospectsRes.json(),
        picksRes.json(),
        tradesRes.json()
      ]);

      return {
        prospects: prospects.prospects || [],
        picks: picks.picks || [],
        trades: trades.trades || []
      };
    }
  });

  // Generate prospects mutation
  const generateProspectsMutation = useMutation({
    mutationFn: async ({ count }: { count: number }) => {
      return apiRequest(`/api/seasons/${activeSeason!.id}/draft/generate-prospects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count })
      });
    },
    onSuccess: () => {
      toast({ title: 'Draft prospects generated successfully!' });
      refetch();
    },
    onError: (error: any) => {
      toast({ 
        title: 'Failed to generate prospects', 
        description: error.message,
        variant: 'destructive' 
      });
    }
  });

  // Generate draft order mutation
  const generateDraftOrderMutation = useMutation({
    mutationFn: async ({ rounds }: { rounds: number }) => {
      return apiRequest(`/api/seasons/${activeSeason!.id}/draft/generate-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rounds })
      });
    },
    onSuccess: () => {
      toast({ title: 'Draft order generated successfully!' });
      refetch();
    },
    onError: (error: any) => {
      toast({ 
        title: 'Failed to generate draft order', 
        description: error.message,
        variant: 'destructive' 
      });
    }
  });

  // Make draft selection mutation
  const makeDraftSelectionMutation = useMutation({
    mutationFn: async ({ pickId, prospectId }: { pickId: string; prospectId: string }) => {
      return apiRequest(`/api/draft/picks/${pickId}/select`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prospectId })
      });
    },
    onSuccess: (data) => {
      toast({ 
        title: 'Draft selection successful!', 
        description: `${data.prospect.firstName} ${data.prospect.lastName} selected`
      });
      setSelectedProspect(null);
      setCurrentPickIndex(prev => prev + 1);
      refetch();
    },
    onError: (error: any) => {
      toast({ 
        title: 'Failed to make selection', 
        description: error.message,
        variant: 'destructive' 
      });
    }
  });

  if (!activeSeason) {
    return (
      <div className="p-6">
        <Alert>
          <AlertDescription>
            Please create a season first to access the draft.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="space-y-6">
          <div className="h-8 bg-gray-200 rounded animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <Card key={i}>
                <CardHeader>
                  <div className="h-6 bg-gray-200 rounded animate-pulse" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded animate-pulse" />
                    <div className="h-4 bg-gray-200 rounded animate-pulse" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const prospects = draftData?.prospects || [];
  const picks = draftData?.picks || [];
  const trades = draftData?.trades || [];

  const availableProspects = prospects.filter(p => !p.isDrafted);
  const draftedProspects = prospects.filter(p => p.isDrafted);
  const availablePicks = picks.filter(p => !p.isUsed);
  const currentPick = availablePicks[currentPickIndex];

  const getPositionColor = (position: string) => {
    const colors: Record<string, string> = {
      'Full Back': 'bg-blue-100 text-blue-800',
      'Back Pocket': 'bg-blue-100 text-blue-800',
      'Half-Back': 'bg-blue-100 text-blue-800',
      'Wing': 'bg-green-100 text-green-800',
      'Centre': 'bg-green-100 text-green-800',
      'Midfield': 'bg-green-100 text-green-800',
      'Rover': 'bg-green-100 text-green-800',
      'Ruck-Rover': 'bg-yellow-100 text-yellow-800',
      'Ruck': 'bg-yellow-100 text-yellow-800',
      'Half-Forward': 'bg-orange-100 text-orange-800',
      'Centre Half-Forward': 'bg-orange-100 text-orange-800',
      'Forward Pocket': 'bg-red-100 text-red-800',
      'Full Forward': 'bg-red-100 text-red-800'
    };
    return colors[position] || 'bg-gray-100 text-gray-800';
  };

  const getStateFlag = (state: string) => {
    const flags: Record<string, string> = {
      'VIC': '🏛️', 'NSW': '🏙️', 'QLD': '🌴', 'WA': '🏖️', 
      'SA': '🍷', 'TAS': '🌊', 'ACT': '🏛️', 'NT': '🌅'
    };
    return flags[state] || '🏈';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold" data-testid="page-title">AFL Draft</h1>
          <p className="text-gray-600">Season {activeSeason.year} Draft</p>
        </div>
        <div className="flex gap-2">
          {prospects.length === 0 && (
            <Button
              onClick={() => generateProspectsMutation.mutate({ count: 250 })}
              disabled={generateProspectsMutation.isPending}
              data-testid="button-generate-prospects"
            >
              <Shuffle className="w-4 h-4 mr-2" />
              Generate Prospects
            </Button>
          )}
          {picks.length === 0 && prospects.length > 0 && (
            <Button
              onClick={() => generateDraftOrderMutation.mutate({ rounds: 6 })}
              disabled={generateDraftOrderMutation.isPending}
              data-testid="button-generate-draft-order"
            >
              <Trophy className="w-4 h-4 mr-2" />
              Generate Draft Order
            </Button>
          )}
        </div>
      </div>

      {/* Draft Status */}
      {picks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="w-5 h-5" />
              Draft Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{picks.filter(p => p.isUsed).length}</div>
                <div className="text-sm text-gray-600">Picks Made</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{availablePicks.length}</div>
                <div className="text-sm text-gray-600">Picks Remaining</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{currentPick?.round || 'N/A'}</div>
                <div className="text-sm text-gray-600">Current Round</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{currentPick?.pickNumber || 'N/A'}</div>
                <div className="text-sm text-gray-600">Next Pick</div>
              </div>
            </div>
            {picks.length > 0 && (
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Draft Progress</span>
                  <span>{picks.filter(p => p.isUsed).length} / {picks.length}</span>
                </div>
                <Progress value={(picks.filter(p => p.isUsed).length / picks.length) * 100} />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="prospects" className="space-y-6">
        <TabsList>
          <TabsTrigger value="prospects" data-testid="tab-prospects">
            <Users className="w-4 h-4 mr-2" />
            Prospects ({availableProspects.length})
          </TabsTrigger>
          <TabsTrigger value="draft-board" data-testid="tab-draft-board">
            <Trophy className="w-4 h-4 mr-2" />
            Draft Board
          </TabsTrigger>
          <TabsTrigger value="trades" data-testid="tab-trades">
            <ArrowUp className="w-4 h-4 mr-2" />
            Trades ({trades.length})
          </TabsTrigger>
        </TabsList>

        {/* Prospects Tab */}
        <TabsContent value="prospects" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Prospects List */}
            <Card>
              <CardHeader>
                <CardTitle>Available Prospects</CardTitle>
                <CardDescription>
                  Click on a prospect to view details and make a selection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-2">
                    {availableProspects.map((prospect, index) => (
                      <div
                        key={prospect.id}
                        className={`p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${
                          selectedProspect?.id === prospect.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                        }`}
                        onClick={() => setSelectedProspect(prospect)}
                        data-testid={`prospect-card-${prospect.id}`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-semibold">
                              {index + 1}. {prospect.firstName} {prospect.lastName}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Badge variant="outline" className={getPositionColor(prospect.position)}>
                                {prospect.position}
                              </Badge>
                              <span>{getStateFlag(prospect.state)} {prospect.state}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-lg">{prospect.overallRating}</div>
                            <div className="text-xs text-gray-500">Overall</div>
                          </div>
                        </div>
                        <div className="mt-2 text-sm text-gray-600">
                          {prospect.height}cm, {prospect.weight}kg, {prospect.age} years
                        </div>
                        <div className="text-xs text-gray-500">{prospect.club}</div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Prospect Details */}
            <Card>
              <CardHeader>
                <CardTitle>Prospect Details</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedProspect ? (
                  <div className="space-y-4">
                    <div className="text-center">
                      <h3 className="text-2xl font-bold">
                        {selectedProspect.firstName} {selectedProspect.lastName}
                      </h3>
                      <Badge className={getPositionColor(selectedProspect.position)}>
                        {selectedProspect.position}
                      </Badge>
                    </div>

                    <Separator />

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span>{selectedProspect.age} years old</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        <span>{selectedProspect.height}cm, {selectedProspect.weight}kg</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{getStateFlag(selectedProspect.state)} {selectedProspect.state}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4" />
                        <span>#{selectedProspect.draftRank} ranked</span>
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-medium mb-2">Junior Club</div>
                      <div className="text-sm text-gray-600">{selectedProspect.club}</div>
                    </div>

                    <Separator />

                    {/* Attributes */}
                    <div>
                      <div className="text-sm font-medium mb-3">Player Attributes</div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {[
                          { label: 'Pace', value: selectedProspect.pace },
                          { label: 'Defending', value: selectedProspect.defending },
                          { label: 'Marking', value: selectedProspect.marking },
                          { label: 'Kicking', value: selectedProspect.kicking },
                          { label: 'Agility', value: selectedProspect.agility },
                          { label: 'Strength', value: selectedProspect.strength },
                          { label: 'Endurance', value: selectedProspect.endurance },
                          { label: 'Vision', value: selectedProspect.vision },
                          { label: 'Leadership', value: selectedProspect.leadership },
                          { label: 'Contested', value: selectedProspect.contested },
                          { label: 'Pressure', value: selectedProspect.pressure },
                          { label: 'Goal Accuracy', value: selectedProspect.goalAccuracy },
                          { label: 'Versatility', value: selectedProspect.versatility }
                        ].map(attr => (
                          <div key={attr.label}>
                            <div className="flex justify-between mb-1">
                              <span>{attr.label}</span>
                              <span>{attr.value}</span>
                            </div>
                            <Progress value={attr.value} className="h-1" />
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    {/* Draft Action */}
                    {currentPick && (
                      <div className="text-center">
                        <div className="text-sm text-gray-600 mb-2">
                          Next Pick: Round {currentPick.round}, Pick #{currentPick.pickNumber}
                        </div>
                        <Button
                          onClick={() => makeDraftSelectionMutation.mutate({
                            pickId: currentPick.id,
                            prospectId: selectedProspect.id
                          })}
                          disabled={makeDraftSelectionMutation.isPending}
                          className="w-full"
                          data-testid="button-draft-prospect"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Draft {selectedProspect.firstName} {selectedProspect.lastName}
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    Select a prospect to view details
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Draft Board Tab */}
        <TabsContent value="draft-board">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Draft Order */}
            <Card>
              <CardHeader>
                <CardTitle>Draft Order</CardTitle>
                <CardDescription>Upcoming picks in order</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Pick</TableHead>
                        <TableHead>Round</TableHead>
                        <TableHead>Team</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {picks.slice(0, 50).map(pick => (
                        <TableRow 
                          key={pick.id}
                          className={currentPick?.id === pick.id ? 'bg-blue-50' : ''}
                        >
                          <TableCell className="font-medium">#{pick.pickNumber}</TableCell>
                          <TableCell>{pick.round}</TableCell>
                          <TableCell>{pick.currentOwner}</TableCell>
                          <TableCell>
                            {pick.isUsed ? (
                              <Badge variant="secondary">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Used
                              </Badge>
                            ) : currentPick?.id === pick.id ? (
                              <Badge variant="default">
                                <Play className="w-3 h-3 mr-1" />
                                Current
                              </Badge>
                            ) : (
                              <Badge variant="outline">Available</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Recent Selections */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Selections</CardTitle>
                <CardDescription>Recently drafted players</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-3">
                    {draftedProspects.slice(0, 20).map(prospect => (
                      <div key={prospect.id} className="flex justify-between items-center p-3 border rounded-lg">
                        <div>
                          <div className="font-semibold">
                            {prospect.firstName} {prospect.lastName}
                          </div>
                          <div className="text-sm text-gray-600">
                            <Badge variant="outline" className={getPositionColor(prospect.position)}>
                              {prospect.position}
                            </Badge>
                          </div>
                        </div>
                        <div className="text-right text-sm">
                          <div className="font-semibold">Round {prospect.draftRound}</div>
                          <div className="text-gray-600">Pick #{prospect.draftPick}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Trades Tab */}
        <TabsContent value="trades">
          <Card>
            <CardHeader>
              <CardTitle>Draft Trades</CardTitle>
              <CardDescription>Track pick trades and player movements</CardDescription>
            </CardHeader>
            <CardContent>
              {trades.length > 0 ? (
                <div className="space-y-4">
                  {trades.map(trade => (
                    <div key={trade.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="font-semibold">
                          {trade.proposingTeam.location} {trade.proposingTeam.nickname} ↔ {trade.receivingTeam.location} {trade.receivingTeam.nickname}
                        </div>
                        <Badge variant={
                          trade.status === 'completed' ? 'default' :
                          trade.status === 'accepted' ? 'secondary' :
                          trade.status === 'rejected' ? 'destructive' : 'outline'
                        }>
                          {trade.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        {trade.items.length} items traded
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  No trades yet this season
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}