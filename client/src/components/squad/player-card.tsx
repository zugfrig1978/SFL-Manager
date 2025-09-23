import { type Player } from '@shared/schema';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User } from 'lucide-react';

interface PlayerCardProps {
  player: Player;
  showDetails?: boolean;
  compact?: boolean;
}

export function PlayerCard({ player, showDetails = true, compact = false }: PlayerCardProps) {
  const calculateOverall = (player: Player): number => {
    const stats = [
      player.pace, player.defending, player.marking, player.kicking,
      player.agility, player.strength, player.endurance, player.vision,
      player.leadership, player.contested, player.pressure, player.goalAccuracy,
      player.versatility
    ];
    
    return Math.round(stats.reduce((sum, stat) => sum + stat, 0) / stats.length);
  };

  const overall = calculateOverall(player);
  
  const getPositionGroup = (position: string): string => {
    if (position.includes('Back') || position.includes('back')) return 'defender';
    if (position.includes('Forward') || position.includes('forward')) return 'forward';
    return 'midfielder';
  };

  const getPositionColor = (group: string): string => {
    switch (group) {
      case 'defender': return 'text-blue-500';
      case 'midfielder': return 'text-green-500';
      case 'forward': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const positionGroup = getPositionGroup(player.position);
  const positionColor = getPositionColor(positionGroup);

  if (compact) {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-3">
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10">
              <AvatarFallback className="text-xs font-medium">
                {player.firstName[0]}{player.lastName[0]}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate" data-testid={`text-player-name-${player.id}`}>
                {player.firstName} {player.lastName}
              </div>
              <div className="text-sm text-muted-foreground">{player.position}</div>
            </div>
            
            <div className="text-right">
              <div className="text-lg font-bold text-primary" data-testid={`text-player-overall-${player.id}`}>
                {overall}
              </div>
              <div className="text-xs text-muted-foreground">OVR</div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getAllAttributes = (player: Player) => {
    return [
      { name: 'Pace', short: 'PAC', value: player.pace },
      { name: 'Defending', short: 'DEF', value: player.defending },
      { name: 'Marking', short: 'MRK', value: player.marking },
      { name: 'Kicking', short: 'KCK', value: player.kicking },
      { name: 'Agility', short: 'AGI', value: player.agility },
      { name: 'Strength', short: 'STR', value: player.strength },
      { name: 'Endurance', short: 'END', value: player.endurance },
      { name: 'Vision', short: 'VIS', value: player.vision },
      { name: 'Leadership', short: 'LDR', value: player.leadership },
      { name: 'Contested', short: 'CON', value: player.contested },
      { name: 'Pressure', short: 'PRE', value: player.pressure },
      { name: 'Goal Accuracy', short: 'GOL', value: player.goalAccuracy },
      { name: 'Versatility', short: 'VER', value: player.versatility }
    ].sort((a, b) => b.value - a.value);
  };

  const allAttributes = getAllAttributes(player);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center space-x-3 mb-3">
          <Avatar className="w-12 h-12">
            <AvatarFallback className="text-sm font-medium">
              {player.firstName[0]}{player.lastName[0]}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <div className="font-medium" data-testid={`text-player-name-${player.id}`}>
              {player.firstName} {player.lastName}
            </div>
            <div className={`text-sm ${positionColor}`}>{player.position}</div>
            <div className="text-xs text-muted-foreground">
              {player.height}cm, {player.weight}kg, Age {player.age}
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-2xl font-bold text-primary" data-testid={`text-player-overall-${player.id}`}>
              {overall}
            </div>
            <div className="text-xs text-muted-foreground">OVR</div>
          </div>
        </div>

        {showDetails && (
          <>
            {/* All Attributes - Show all instead of just top 3 */}
            <div className="mb-3">
              <div className="text-sm font-medium mb-2">Attributes</div>
              <div className="grid grid-cols-2 gap-1 text-xs">
                {allAttributes.map((attr: { name: string; short: string; value: number }, index: number) => (
                  <div key={index} className="flex justify-between py-1">
                    <span className="text-muted-foreground">{attr.name}</span>
                    <span className="font-medium">{attr.value}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Career Stats - All zeros for inaugural season */}
            <div className="mb-3">
              <div className="text-sm font-medium mb-2">Career Stats</div>
              <div className="grid grid-cols-3 gap-3 text-xs text-center">
                <div>
                  <div className="font-medium">0</div>
                  <div className="text-muted-foreground">Games</div>
                </div>
                <div>
                  <div className="font-medium">0</div>
                  <div className="text-muted-foreground">Goals</div>
                </div>
                <div>
                  <div className="font-medium">0</div>
                  <div className="text-muted-foreground">Disposals</div>
                </div>
              </div>
            </div>

            {/* Contract Info */}
            <div className="pt-3 border-t border-border">
              <div className="flex justify-between items-center text-xs text-muted-foreground">
                <span>Contract: {player.contractYears} years</span>
                <span>${(player.salary / 1000).toFixed(0)}k</span>
              </div>
              {/* Experience hidden for inaugural season since all players start with 0 experience */}
            </div>

            {/* Captain/Vice-Captain badges */}
            {(player.isCaptain || player.isViceCaptain) && (
              <div className="mt-2">
                {player.isCaptain && (
                  <Badge variant="default" className="mr-1">Captain</Badge>
                )}
                {player.isViceCaptain && (
                  <Badge variant="secondary">Vice-Captain</Badge>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
