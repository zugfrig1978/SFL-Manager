import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, CheckCircle, Clock, DollarSign, Users, Trophy, X, Plus, Trash2 } from "lucide-react";

interface TradeItem {
  id: string;
  itemType: 'player' | 'draft_pick' | 'cash';
  playerId?: string;
  draftPickId?: string;
  cashAmount?: number;
  fromTeamId: string;
  toTeamId: string;
  player?: any;
  draftPick?: any;
}

interface Trade {
  id: string;
  seasonId: string;
  proposingTeamId: string;
  receivingTeamId: string;
  status: 'proposed' | 'accepted' | 'rejected' | 'completed';
  proposedAt: string;
  respondedAt?: string;
  completedAt?: string;
  notes?: string;
  proposingTeam: any;
  receivingTeam: any;
  items: TradeItem[];
}

interface TeamAssets {
  players: any[];
  draftPicks: any[];
  salaryCap: {
    used: number;
    available: number;
    total: number;
  };
  rosterCount: number;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    maximumFractionDigits: 0,
  }).format(amount);
}

function TradeValidationAlert({ validation }: { validation: any }) {
  if (validation.isValid) {
    return (
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <span className="font-medium text-green-800 dark:text-green-200">Trade Valid</span>
        </div>
        {validation.warnings.length > 0 && (
          <div className="mt-2 space-y-1">
            {validation.warnings.map((warning: string, index: number) => (
              <p key={index} className="text-sm text-yellow-700 dark:text-yellow-300">⚠️ {warning}</p>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
      <div className="flex items-center space-x-2 mb-2">
        <AlertTriangle className="h-5 w-5 text-red-600" />
        <span className="font-medium text-red-800 dark:text-red-200">Trade Invalid</span>
      </div>
      <div className="space-y-1">
        {validation.errors.map((error: string, index: number) => (
          <p key={index} className="text-sm text-red-700 dark:text-red-300">❌ {error}</p>
        ))}
      </div>
    </div>
  );
}

function SalaryCapImpact({ impact }: { impact: any }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Proposing Team</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Before:</span>
            <span>{formatCurrency(impact.proposingTeam.before)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>After:</span>
            <span className={impact.proposingTeam.after > impact.proposingTeam.before ? "text-red-600" : "text-green-600"}>
              {formatCurrency(impact.proposingTeam.after)}
            </span>
          </div>
          <div className="flex justify-between text-sm font-medium">
            <span>Available:</span>
            <span className={impact.proposingTeam.available < 0 ? "text-red-600" : "text-green-600"}>
              {formatCurrency(impact.proposingTeam.available)}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Receiving Team</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Before:</span>
            <span>{formatCurrency(impact.receivingTeam.before)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>After:</span>
            <span className={impact.receivingTeam.after > impact.receivingTeam.before ? "text-red-600" : "text-green-600"}>
              {formatCurrency(impact.receivingTeam.after)}
            </span>
          </div>
          <div className="flex justify-between text-sm font-medium">
            <span>Available:</span>
            <span className={impact.receivingTeam.available < 0 ? "text-red-600" : "text-green-600"}>
              {formatCurrency(impact.receivingTeam.available)}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TradeProposalDialog({ seasonId, userTeams }: { seasonId: string; userTeams: any[] }) {
  const [open, setOpen] = useState(false);
  const [selectedReceivingTeam, setSelectedReceivingTeam] = useState<string>("");
  const [proposingTeam, setProposingTeam] = useState<string>("");
  const [tradeItems, setTradeItems] = useState<any[]>([]);
  const { toast } = useToast();

  const { data: proposingAssets } = useQuery({
    queryKey: ['/api/teams', proposingTeam, 'trade-assets', seasonId],
    queryFn: async () => {
      if (!proposingTeam) return null;
      const response = await fetch(`/api/teams/${proposingTeam}/trade-assets?seasonId=${seasonId}`);
      if (!response.ok) throw new Error('Failed to fetch assets');
      const data = await response.json();
      return data.assets as TeamAssets;
    },
    enabled: !!proposingTeam
  });

  const { data: receivingAssets } = useQuery({
    queryKey: ['/api/teams', selectedReceivingTeam, 'trade-assets', seasonId],
    queryFn: async () => {
      if (!selectedReceivingTeam) return null;
      const response = await fetch(`/api/teams/${selectedReceivingTeam}/trade-assets?seasonId=${seasonId}`);
      if (!response.ok) throw new Error('Failed to fetch assets');
      const data = await response.json();
      return data.assets as TeamAssets;
    },
    enabled: !!selectedReceivingTeam
  });

  const { data: allTeams } = useQuery({
    queryKey: ['/api/teams'],
    queryFn: async () => {
      const response = await fetch('/api/teams');
      if (!response.ok) throw new Error('Failed to fetch teams');
      return response.json();
    }
  });

  const createTradeMutation = useMutation({
    mutationFn: async (tradeData: any) => {
      const response = await fetch(`/api/seasons/${seasonId}/trades`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tradeData),
      });
      if (!response.ok) throw new Error('Failed to create trade');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/seasons', seasonId, 'trades'] });
      toast({ title: "Trade proposed successfully" });
      setOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to create trade",
        description: error.message,
        variant: "destructive"
      });
    },
  });

  const resetForm = () => {
    setSelectedReceivingTeam("");
    setProposingTeam("");
    setTradeItems([]);
  };

  const addTradeItem = (item: any) => {
    setTradeItems(prev => [...prev, { ...item, id: Date.now().toString() }]);
  };

  const removeTradeItem = (id: string) => {
    setTradeItems(prev => prev.filter(item => item.id !== id));
  };

  const handleCreateTrade = () => {
    if (!proposingTeam || !selectedReceivingTeam) {
      toast({ 
        title: "Please select both teams",
        variant: "destructive"
      });
      return;
    }

    if (tradeItems.length === 0) {
      toast({ 
        title: "Please add at least one trade item",
        variant: "destructive"
      });
      return;
    }

    createTradeMutation.mutate({
      proposingTeamId: proposingTeam,
      receivingTeamId: selectedReceivingTeam,
      status: 'proposed',
      items: tradeItems
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-create-trade">
          <Plus className="h-4 w-4 mr-2" />
          Create Trade Proposal
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Trade Proposal</DialogTitle>
          <DialogDescription>
            Set up a new trade proposal between teams
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Proposing Team</label>
              <Select value={proposingTeam} onValueChange={setProposingTeam}>
                <SelectTrigger data-testid="select-proposing-team">
                  <SelectValue placeholder="Select proposing team" />
                </SelectTrigger>
                <SelectContent>
                  {userTeams.map(team => (
                    <SelectItem key={team.id} value={team.id} data-testid={`option-team-${team.id}`}>
                      {team.location} {team.nickname}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Receiving Team</label>
              <Select value={selectedReceivingTeam} onValueChange={setSelectedReceivingTeam}>
                <SelectTrigger data-testid="select-receiving-team">
                  <SelectValue placeholder="Select receiving team" />
                </SelectTrigger>
                <SelectContent>
                  {allTeams?.filter((team: any) => team.id !== proposingTeam).map((team: any) => (
                    <SelectItem key={team.id} value={team.id} data-testid={`option-team-${team.id}`}>
                      {team.location} {team.nickname}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {proposingTeam && selectedReceivingTeam && (
            <div className="grid grid-cols-2 gap-6">
              {/* Proposing Team Assets */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {userTeams.find(t => t.id === proposingTeam)?.location} {userTeams.find(t => t.id === proposingTeam)?.nickname}
                  </CardTitle>
                  <CardDescription>Available assets to trade</CardDescription>
                </CardHeader>
                <CardContent>
                  {proposingAssets && (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Players ({proposingAssets.players.length})</h4>
                        <div className="space-y-1 max-h-40 overflow-y-auto">
                          {proposingAssets.players.map(player => (
                            <div key={player.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                              <span className="text-sm">{player.firstName} {player.lastName} ({player.position})</span>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-600">{formatCurrency(player.salary)}</span>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => addTradeItem({
                                    itemType: 'player',
                                    playerId: player.id,
                                    fromTeamId: proposingTeam,
                                    toTeamId: selectedReceivingTeam
                                  })}
                                  data-testid={`button-add-player-${player.id}`}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Draft Picks ({proposingAssets.draftPicks.length})</h4>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {proposingAssets.draftPicks.map(pick => (
                            <div key={pick.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                              <span className="text-sm">Round {pick.round}, Pick {pick.pickNumber}</span>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => addTradeItem({
                                  itemType: 'draft_pick',
                                  draftPickId: pick.id,
                                  fromTeamId: proposingTeam,
                                  toTeamId: selectedReceivingTeam
                                })}
                                data-testid={`button-add-pick-${pick.id}`}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Salary Cap</span>
                          <span className="text-sm">{formatCurrency(proposingAssets.salaryCap.available)} available</span>
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          {formatCurrency(proposingAssets.salaryCap.used)} / {formatCurrency(proposingAssets.salaryCap.total)}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Receiving Team Assets */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {allTeams?.find((t: any) => t.id === selectedReceivingTeam)?.location} {allTeams?.find((t: any) => t.id === selectedReceivingTeam)?.nickname}
                  </CardTitle>
                  <CardDescription>Available assets to trade</CardDescription>
                </CardHeader>
                <CardContent>
                  {receivingAssets && (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Players ({receivingAssets.players.length})</h4>
                        <div className="space-y-1 max-h-40 overflow-y-auto">
                          {receivingAssets.players.map(player => (
                            <div key={player.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                              <span className="text-sm">{player.firstName} {player.lastName} ({player.position})</span>
                              <div className="flex items-center space-x-2">
                                <span className="text-xs text-gray-600">{formatCurrency(player.salary)}</span>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => addTradeItem({
                                    itemType: 'player',
                                    playerId: player.id,
                                    fromTeamId: selectedReceivingTeam,
                                    toTeamId: proposingTeam
                                  })}
                                  data-testid={`button-add-player-${player.id}`}
                                >
                                  <Plus className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Draft Picks ({receivingAssets.draftPicks.length})</h4>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {receivingAssets.draftPicks.map(pick => (
                            <div key={pick.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                              <span className="text-sm">Round {pick.round}, Pick {pick.pickNumber}</span>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => addTradeItem({
                                  itemType: 'draft_pick',
                                  draftPickId: pick.id,
                                  fromTeamId: selectedReceivingTeam,
                                  toTeamId: proposingTeam
                                })}
                                data-testid={`button-add-pick-${pick.id}`}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Salary Cap</span>
                          <span className="text-sm">{formatCurrency(receivingAssets.salaryCap.available)} available</span>
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          {formatCurrency(receivingAssets.salaryCap.used)} / {formatCurrency(receivingAssets.salaryCap.total)}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Trade Items */}
          {tradeItems.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Trade Items</CardTitle>
                <CardDescription>Items included in this trade</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {tradeItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded">
                      <div className="flex items-center space-x-4">
                        <div className="text-sm">
                          {item.itemType === 'player' ? 'Player' : 'Draft Pick'}
                        </div>
                        <div className="text-sm font-medium">
                          {item.itemType === 'player' ? 'Player Trade' : `Round ${item.round}, Pick ${item.pickNumber}`}
                        </div>
                        <div className="text-xs text-gray-600">
                          From: {item.fromTeamId} → To: {item.toTeamId}
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => removeTradeItem(item.id)}
                        data-testid={`button-remove-item-${item.id}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} data-testid="button-cancel-trade">
            Cancel
          </Button>
          <Button 
            onClick={handleCreateTrade} 
            disabled={createTradeMutation.isPending}
            data-testid="button-submit-trade"
          >
            {createTradeMutation.isPending ? "Creating..." : "Create Trade"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function TradeCard({ trade, onAction }: { trade: Trade; onAction: (action: string, tradeId: string, data?: any) => void }) {
  const [showValidation, setShowValidation] = useState(false);
  const { data: validation } = useQuery({
    queryKey: ['/api/trades/validate', trade.id],
    queryFn: async () => {
      const response = await fetch('/api/trades/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tradeId: trade.id }),
      });
      if (!response.ok) throw new Error('Failed to validate trade');
      const data = await response.json();
      return data.validation;
    },
    enabled: showValidation && trade.status === 'proposed'
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'proposed': return <Clock className="h-4 w-4" />;
      case 'accepted': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <X className="h-4 w-4" />;
      case 'completed': return <Trophy className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'proposed': return 'outline';
      case 'accepted': return 'secondary';
      case 'rejected': return 'destructive';
      case 'completed': return 'default';
      default: return 'outline';
    }
  };

  return (
    <Card className="w-full" data-testid={`trade-card-${trade.id}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">
            {trade.proposingTeam.location} {trade.proposingTeam.nickname} ↔ {trade.receivingTeam.location} {trade.receivingTeam.nickname}
          </CardTitle>
          <Badge variant={getStatusColor(trade.status)} className="flex items-center space-x-1">
            {getStatusIcon(trade.status)}
            <span className="capitalize">{trade.status}</span>
          </Badge>
        </div>
        <CardDescription>
          Proposed {new Date(trade.proposedAt).toLocaleDateString()} • {trade.items.length} item{trade.items.length !== 1 ? 's' : ''}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Trade Items */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-sm mb-2">{trade.proposingTeam.nickname} Gives</h4>
            <div className="space-y-1">
              {trade.items
                .filter(item => item.fromTeamId === trade.proposingTeamId)
                .map(item => (
                  <div key={item.id} className="text-sm p-2 bg-red-50 dark:bg-red-900/20 rounded">
                    {item.itemType === 'player' && item.player && (
                      <div className="flex items-center justify-between">
                        <span>{item.player.firstName} {item.player.lastName}</span>
                        <span className="text-xs text-gray-600">{formatCurrency(item.player.salary)}</span>
                      </div>
                    )}
                    {item.itemType === 'draft_pick' && item.draftPick && (
                      <span>Round {item.draftPick.round}, Pick {item.draftPick.pickNumber}</span>
                    )}
                    {item.itemType === 'cash' && (
                      <span>{formatCurrency(item.cashAmount || 0)}</span>
                    )}
                  </div>
                ))}
            </div>
          </div>

          <div>
            <h4 className="font-medium text-sm mb-2">{trade.receivingTeam.nickname} Gives</h4>
            <div className="space-y-1">
              {trade.items
                .filter(item => item.fromTeamId === trade.receivingTeamId)
                .map(item => (
                  <div key={item.id} className="text-sm p-2 bg-green-50 dark:bg-green-900/20 rounded">
                    {item.itemType === 'player' && item.player && (
                      <div className="flex items-center justify-between">
                        <span>{item.player.firstName} {item.player.lastName}</span>
                        <span className="text-xs text-gray-600">{formatCurrency(item.player.salary)}</span>
                      </div>
                    )}
                    {item.itemType === 'draft_pick' && item.draftPick && (
                      <span>Round {item.draftPick.round}, Pick {item.draftPick.pickNumber}</span>
                    )}
                    {item.itemType === 'cash' && (
                      <span>{formatCurrency(item.cashAmount || 0)}</span>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Validation Results */}
        {showValidation && validation && (
          <div className="space-y-4">
            <TradeValidationAlert validation={validation} />
            <div>
              <h4 className="font-medium text-sm mb-2">Salary Cap Impact</h4>
              <SalaryCapImpact impact={validation.salaryCapImpact} />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {trade.status === 'proposed' && (
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowValidation(!showValidation)}
                data-testid={`button-validate-trade-${trade.id}`}
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                {showValidation ? 'Hide' : 'Show'} Validation
              </Button>
            </div>
            
            <div className="flex space-x-2">
              <Button 
                variant="destructive" 
                size="sm"
                onClick={() => onAction('reject', trade.id)}
                data-testid={`button-reject-trade-${trade.id}`}
              >
                <X className="h-4 w-4 mr-2" />
                Reject
              </Button>
              <Button 
                variant="default" 
                size="sm"
                onClick={() => onAction('accept', trade.id)}
                disabled={validation && !validation.isValid}
                data-testid={`button-accept-trade-${trade.id}`}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Accept
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onAction('cancel', trade.id)}
                data-testid={`button-cancel-trade-${trade.id}`}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}

        {trade.notes && (
          <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
            <p className="text-sm">{trade.notes}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Trades() {
  const { toast } = useToast();

  // Get active season
  const { data: activeSeason } = useQuery({
    queryKey: ['/api/seasons', 'active'],
    queryFn: async () => {
      const response = await fetch('/api/seasons/active');
      if (!response.ok) throw new Error('Failed to fetch active season');
      return response.json();
    }
  });

  // Get user teams
  const { data: userTeams } = useQuery({
    queryKey: ['/api/teams'],
    queryFn: async () => {
      const response = await fetch('/api/teams');
      if (!response.ok) throw new Error('Failed to fetch teams');
      return response.json();
    }
  });

  // Get trades for the season
  const { data: trades = [] } = useQuery({
    queryKey: ['/api/seasons', activeSeason?.id, 'trades'],
    queryFn: async () => {
      if (!activeSeason?.id) return [];
      const response = await fetch(`/api/seasons/${activeSeason.id}/trades`);
      if (!response.ok) throw new Error('Failed to fetch trades');
      const data = await response.json();
      return data.trades as Trade[];
    },
    enabled: !!activeSeason?.id
  });

  const acceptTradeMutation = useMutation({
    mutationFn: async (tradeId: string) => {
      const response = await fetch(`/api/trades/${tradeId}/accept`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to accept trade');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/seasons'] });
      toast({ title: "Trade accepted successfully" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to accept trade",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const rejectTradeMutation = useMutation({
    mutationFn: async ({ tradeId, reason }: { tradeId: string; reason?: string }) => {
      const response = await fetch(`/api/trades/${tradeId}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      if (!response.ok) throw new Error('Failed to reject trade');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/seasons'] });
      toast({ title: "Trade rejected successfully" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to reject trade",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const cancelTradeMutation = useMutation({
    mutationFn: async (tradeId: string) => {
      const response = await fetch(`/api/trades/${tradeId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to cancel trade');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/seasons'] });
      toast({ title: "Trade cancelled successfully" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to cancel trade",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleTradeAction = (action: string, tradeId: string, data?: any) => {
    switch (action) {
      case 'accept':
        acceptTradeMutation.mutate(tradeId);
        break;
      case 'reject':
        rejectTradeMutation.mutate({ tradeId, reason: data?.reason });
        break;
      case 'cancel':
        cancelTradeMutation.mutate(tradeId);
        break;
    }
  };

  if (!activeSeason) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-8">
          <h1 className="text-2xl font-bold mb-4">No Active Season</h1>
          <p>Please create a season to start trading.</p>
        </div>
      </div>
    );
  }

  const proposedTrades = trades.filter(t => t.status === 'proposed');
  const completedTrades = trades.filter(t => t.status === 'completed');
  const rejectedTrades = trades.filter(t => t.status === 'rejected');

  return (
    <div className="container mx-auto p-6" data-testid="page-trades">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Trades</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage team trades for {activeSeason.year} season
          </p>
        </div>
        
        {userTeams && userTeams.length > 0 && activeSeason && (
          <TradeProposalDialog seasonId={activeSeason.id} userTeams={userTeams} />
        )}
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="active" data-testid="tab-active-trades">
            Active Proposals ({proposedTrades.length})
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed-trades">
            Completed ({completedTrades.length})
          </TabsTrigger>
          <TabsTrigger value="rejected" data-testid="tab-rejected-trades">
            Rejected ({rejectedTrades.length})
          </TabsTrigger>
          <TabsTrigger value="all" data-testid="tab-all-trades">
            All Trades ({trades.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-6">
          <div className="space-y-4">
            {proposedTrades.length > 0 ? (
              proposedTrades.map(trade => (
                <TradeCard 
                  key={trade.id} 
                  trade={trade} 
                  onAction={handleTradeAction}
                />
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <div className="text-gray-500">
                    <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No Active Trade Proposals</h3>
                    <p>Create a new trade proposal to get started.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          <div className="space-y-4">
            {completedTrades.length > 0 ? (
              completedTrades.map(trade => (
                <TradeCard 
                  key={trade.id} 
                  trade={trade} 
                  onAction={handleTradeAction}
                />
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <div className="text-gray-500">
                    <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No Completed Trades</h3>
                    <p>Completed trades will appear here.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="rejected" className="mt-6">
          <div className="space-y-4">
            {rejectedTrades.length > 0 ? (
              rejectedTrades.map(trade => (
                <TradeCard 
                  key={trade.id} 
                  trade={trade} 
                  onAction={handleTradeAction}
                />
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <div className="text-gray-500">
                    <X className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No Rejected Trades</h3>
                    <p>Rejected trade proposals will appear here.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="all" className="mt-6">
          <div className="space-y-4">
            {trades.length > 0 ? (
              trades.map(trade => (
                <TradeCard 
                  key={trade.id} 
                  trade={trade} 
                  onAction={handleTradeAction}
                />
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <div className="text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-medium mb-2">No Trades Yet</h3>
                    <p>Start trading by creating your first trade proposal.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}