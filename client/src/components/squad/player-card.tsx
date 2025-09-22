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
              <AvatarFallback>
                <User className="w-5 h-5" />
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

  const getTopAttributes = (player: Player) => {
    const attributes = [
      { name: 'PAC', value: player.pace },
      { name: 'DEF', value: player.defending },
      { name: 'MRK', value: player.marking },
      { name: 'KCK', value: player.kicking },
      { name: 'AGI', value: player.agility },
      { name: 'STR', value: player.strength },
      { name: 'END', value: player.endurance },
      { name: 'VIS', value: player.vision },
      { name: 'LDR', value: player.leadership },
      { name: 'CON', value: player.contested },
      { name: 'PRE', value: player.pressure },
      { name: 'GOL', value: player.goalAccuracy },
      { name: 'VER', value: player.versatility }
    ];
    
    return attributes
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);
  };

  const topAttributes = getTopAttributes(player);

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center space-x-3 mb-3">
          <Avatar className="w-12 h-12">
            <AvatarFallback>
              <User className="w-6 h-6" />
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
            {/* Top Attributes */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              {topAttributes.map((attr, index) => (
                <div key={index} className="text-center">
                  <div className="font-medium text-sm">{attr.value}</div>
                  <div className="text-xs text-muted-foreground">{attr.name}</div>
                </div>
              ))}
            </div>

            {/* Contract Info */}
            <div className="pt-3 border-t border-border">
              <div className="flex justify-between items-center text-xs text-muted-foreground">
                <span>Contract: {player.contractYears} years</span>
                <span>${(player.salary / 1000).toFixed(0)}k</span>
              </div>
              {(player.experience || 0) > 0 && (
                <div className="text-xs text-muted-foreground mt-1">
                  Experience: {player.experience || 0} seasons
                </div>
              )}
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
