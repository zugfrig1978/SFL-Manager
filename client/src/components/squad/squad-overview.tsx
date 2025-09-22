import { useState } from 'react';
import { type Player, type Team } from '@shared/schema';
import { PlayerCard } from './player-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  Zap, 
  Target, 
  Search, 
  Users, 
  Crown, 
  Star,
  Filter
} from 'lucide-react';
import { AFL_POSITIONS, SALARY_CAP } from '@/lib/constants';

interface SquadOverviewProps {
  players: Player[];
  team: Team;
}

export function SquadOverview({ players, team }: SquadOverviewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPosition, setSelectedPosition] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'compact'>('cards');

  // Group players by position group
  const playerGroups = {
    defenders: players.filter(p => 
      p.position.includes('Back') || p.position.includes('back')
    ),
    midfielders: players.filter(p => 
      p.position.includes('Wing') || 
      p.position.includes('Centre') || 
      p.position.includes('Midfield') ||
      p.position.includes('Ruck') ||
      p.position.includes('Rover')
    ),
    forwards: players.filter(p => 
      p.position.includes('Forward') || p.position.includes('forward')
    )
  };

  // Filter players based on search and position
  const filteredPlayers = players.filter(player => {
    const matchesSearch = `${player.firstName} ${player.lastName}`.toLowerCase()
      .includes(searchTerm.toLowerCase());
    
    if (selectedPosition === 'all') return matchesSearch;
    
    const positionGroup = player.position.includes('Back') || player.position.includes('back') ? 'defenders' :
                         player.position.includes('Forward') || player.position.includes('forward') ? 'forwards' : 
                         'midfielders';
    
    return matchesSearch && positionGroup === selectedPosition;
  });

  // Calculate squad statistics
  const totalSalary = players.reduce((sum, player) => sum + player.salary, 0);
  const averageAge = Math.round(players.reduce((sum, player) => sum + player.age, 0) / players.length);
  const captain = players.find(p => p.isCaptain);
  const viceCaptain = players.find(p => p.isViceCaptain);

  const calculateOverall = (player: Player): number => {
    const stats = [
      player.pace, player.defending, player.marking, player.kicking,
      player.agility, player.strength, player.endurance, player.vision,
      player.leadership, player.contested, player.pressure, player.goalAccuracy,
      player.versatility
    ];
    
    return Math.round(stats.reduce((sum, stat) => sum + stat, 0) / stats.length);
  };

  const squadOverall = Math.round(
    players.reduce((sum, player) => sum + calculateOverall(player), 0) / players.length
  );

  return (
    <div className="space-y-6">
      {/* Squad Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card data-testid="card-squad-size">
          <CardContent className="p-4 text-center">
            <Users className="w-6 h-6 mx-auto mb-2 text-primary" />
            <div className="text-2xl font-bold">{players.length}</div>
            <div className="text-sm text-muted-foreground">Players</div>
          </CardContent>
        </Card>
        
        <Card data-testid="card-squad-overall">
          <CardContent className="p-4 text-center">
            <Star className="w-6 h-6 mx-auto mb-2 text-yellow-500" />
            <div className="text-2xl font-bold">{squadOverall}</div>
            <div className="text-sm text-muted-foreground">Overall</div>
          </CardContent>
        </Card>
        
        <Card data-testid="card-average-age">
          <CardContent className="p-4 text-center">
            <Users className="w-6 h-6 mx-auto mb-2 text-blue-500" />
            <div className="text-2xl font-bold">{averageAge}</div>
            <div className="text-sm text-muted-foreground">Avg Age</div>
          </CardContent>
        </Card>
        
        <Card data-testid="card-salary-cap">
          <CardContent className="p-4 text-center">
            <div className="text-lg font-bold text-primary">
              ${(totalSalary / 1000000).toFixed(1)}M
            </div>
            <div className="text-xs text-muted-foreground">
              {Math.round((totalSalary / SALARY_CAP) * 100)}% of cap
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leadership */}
      {(captain || viceCaptain) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Crown className="w-5 h-5" />
              <span>Leadership Group</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {captain && (
                <div className="flex items-center space-x-3 p-3 bg-primary/10 rounded-lg">
                  <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                    <Crown className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium" data-testid="text-captain-name">
                      {captain.firstName} {captain.lastName}
                    </div>
                    <div className="text-sm text-muted-foreground">{captain.position}</div>
                    <Badge variant="default">Captain</Badge>
                  </div>
                </div>
              )}
              
              {viceCaptain && (
                <div className="flex items-center space-x-3 p-3 bg-secondary/10 rounded-lg">
                  <div className="w-12 h-12 bg-secondary/20 rounded-full flex items-center justify-center">
                    <Star className="w-6 h-6 text-secondary-foreground" />
                  </div>
                  <div>
                    <div className="font-medium" data-testid="text-vice-captain-name">
                      {viceCaptain.firstName} {viceCaptain.lastName}
                    </div>
                    <div className="text-sm text-muted-foreground">{viceCaptain.position}</div>
                    <Badge variant="secondary">Vice-Captain</Badge>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search players..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-players"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                variant={selectedPosition === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedPosition('all')}
                data-testid="button-filter-all"
              >
                All
              </Button>
              <Button
                variant={selectedPosition === 'defenders' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedPosition('defenders')}
                data-testid="button-filter-defenders"
              >
                <Shield className="w-4 h-4 mr-1" />
                Defenders
              </Button>
              <Button
                variant={selectedPosition === 'midfielders' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedPosition('midfielders')}
                data-testid="button-filter-midfielders"
              >
                <Zap className="w-4 h-4 mr-1" />
                Midfielders
              </Button>
              <Button
                variant={selectedPosition === 'forwards' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedPosition('forwards')}
                data-testid="button-filter-forwards"
              >
                <Target className="w-4 h-4 mr-1" />
                Forwards
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Squad Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all" data-testid="tab-all-players">
            All ({players.length})
          </TabsTrigger>
          <TabsTrigger value="defenders" data-testid="tab-defenders">
            Defenders ({playerGroups.defenders.length})
          </TabsTrigger>
          <TabsTrigger value="midfielders" data-testid="tab-midfielders">
            Midfielders ({playerGroups.midfielders.length})
          </TabsTrigger>
          <TabsTrigger value="forwards" data-testid="tab-forwards">
            Forwards ({playerGroups.forwards.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">
              All Players ({filteredPlayers.length})
            </h3>
            <div className="flex rounded-lg border">
              <Button
                variant={viewMode === 'cards' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('cards')}
                data-testid="button-view-cards"
              >
                Cards
              </Button>
              <Button
                variant={viewMode === 'compact' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('compact')}
                data-testid="button-view-compact"
              >
                Compact
              </Button>
            </div>
          </div>
          
          <div className={viewMode === 'cards' ? 'grid md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-2'}>
            {filteredPlayers.map((player) => (
              <PlayerCard 
                key={player.id} 
                player={player} 
                compact={viewMode === 'compact'}
                showDetails={viewMode === 'cards'}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="defenders" className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center space-x-2">
            <Shield className="w-5 h-5 text-blue-500" />
            <span>Defenders ({playerGroups.defenders.length})</span>
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {playerGroups.defenders.map((player) => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="midfielders" className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center space-x-2">
            <Zap className="w-5 h-5 text-green-500" />
            <span>Midfielders ({playerGroups.midfielders.length})</span>
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {playerGroups.midfielders.map((player) => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="forwards" className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center space-x-2">
            <Target className="w-5 h-5 text-red-500" />
            <span>Forwards ({playerGroups.forwards.length})</span>
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {playerGroups.forwards.map((player) => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
