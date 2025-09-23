import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sidebar } from '@/components/navigation/sidebar';
import { MobileNav } from '@/components/navigation/mobile-nav';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { 
  FileText, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle, 
  Search, 
  Filter,
  Menu
} from 'lucide-react';
import { useGameState } from '@/hooks/use-game-state';
import { SALARY_CAP } from '@/lib/constants';
import { type Player } from '@shared/schema';

// Mock user ID for demo - in real app this would come from auth
const MOCK_USER_ID = 'demo-user-123';

export default function Contracts() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'salary' | 'years' | 'name'>('salary');
  const { gameState, isLoading } = useGameState(MOCK_USER_ID);

  // Fetch squad data for contract information
  const { data: players = [], isLoading: playersLoading } = useQuery({
    queryKey: ['/api/teams', gameState.userTeam?.id, 'players'],
    enabled: !!gameState.userTeam?.id,
  });

  if (isLoading || playersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading contracts...</p>
        </div>
      </div>
    );
  }

  // Handle different scenarios appropriately
  if (!gameState.userTeam) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          <div className="min-h-screen flex items-center justify-center">
            <Card className="max-w-md mx-4">
              <CardContent className="pt-6 text-center">
                <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Team Found</h3>
                <p className="text-muted-foreground mb-4">
                  Create your team first to view player contracts.
                </p>
                <Button className="gradient-primary" onClick={() => window.location.href = '/team-setup'}>
                  Create Your Team
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>

        <MobileNav />
      </div>
    );
  }
  
  if ((players as Player[]).length === 0) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          <div className="min-h-screen flex items-center justify-center">
            <Card className="max-w-md mx-4">
              <CardContent className="pt-6 text-center">
                <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Players Found</h3>
                <p className="text-muted-foreground mb-4">
                  Your squad appears to be empty. Players should be automatically generated when you create your team.
                </p>
                <Button className="gradient-primary" onClick={() => window.location.href = '/squad'}>
                  View Squad
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>

        <MobileNav />
      </div>
    );
  }

  // Calculate salary cap information
  const totalSalary = (players as Player[]).reduce((sum: number, player: Player) => sum + player.salary, 0);
  const salaryCapUsed = (totalSalary / SALARY_CAP) * 100;
  const remainingCap = SALARY_CAP - totalSalary;

  // Filter and sort players
  const filteredPlayers = (players as Player[])
    .filter((player: Player) => 
      `${player.firstName} ${player.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a: Player, b: Player) => {
      switch (sortBy) {
        case 'salary':
          return b.salary - a.salary;
        case 'years':
          return b.contractYears - a.contractYears;
        case 'name':
          return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
        default:
          return 0;
      }
    });

  // Group players by salary bands
  const salaryBands = {
    superstar: (players as Player[]).filter((p: Player) => p.salary >= 1000000),
    star: (players as Player[]).filter((p: Player) => p.salary >= 600000 && p.salary < 1000000),
    established: (players as Player[]).filter((p: Player) => p.salary >= 300000 && p.salary < 600000),
    developing: (players as Player[]).filter((p: Player) => p.salary >= 100000 && p.salary < 300000),
    rookie: (players as Player[]).filter((p: Player) => p.salary < 100000)
  };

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
                <h2 className="text-2xl font-bold">Contracts</h2>
                <p className="text-muted-foreground">Salary cap and player contracts</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <div className="text-sm text-muted-foreground">Salary Cap</div>
                <div className={`text-sm font-medium ${salaryCapUsed > 95 ? 'text-destructive' : 'text-primary'}`}>
                  ${(totalSalary / 1000000).toFixed(1)}M / ${(SALARY_CAP / 1000000).toFixed(0)}M
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="p-6 space-y-6">
          {/* Salary Cap Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5" />
                <span>Salary Cap Overview</span>
                {salaryCapUsed > 95 && (
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">
                    ${(totalSalary / 1000000).toFixed(2)}M used of ${(SALARY_CAP / 1000000).toFixed(0)}M cap
                  </span>
                  <span className={`text-sm ${remainingCap < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                    ${Math.abs(remainingCap / 1000000).toFixed(2)}M {remainingCap < 0 ? 'over' : 'remaining'}
                  </span>
                </div>
                <Progress 
                  value={Math.min(salaryCapUsed, 100)} 
                  className="w-full"
                  data-testid="progress-salary-cap"
                />
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center text-sm">
                  <div>
                    <div className="font-bold text-lg">{salaryBands.superstar.length}</div>
                    <div className="text-muted-foreground">Superstars</div>
                  </div>
                  <div>
                    <div className="font-bold text-lg">{salaryBands.star.length}</div>
                    <div className="text-muted-foreground">Stars</div>
                  </div>
                  <div>
                    <div className="font-bold text-lg">{salaryBands.established.length}</div>
                    <div className="text-muted-foreground">Established</div>
                  </div>
                  <div>
                    <div className="font-bold text-lg">{salaryBands.developing.length}</div>
                    <div className="text-muted-foreground">Developing</div>
                  </div>
                  <div>
                    <div className="font-bold text-lg">{salaryBands.rookie.length}</div>
                    <div className="text-muted-foreground">Rookies</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Search and Filter */}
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
                    variant={sortBy === 'salary' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSortBy('salary')}
                    data-testid="button-sort-salary"
                  >
                    By Salary
                  </Button>
                  <Button
                    variant={sortBy === 'years' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSortBy('years')}
                    data-testid="button-sort-years"
                  >
                    By Years
                  </Button>
                  <Button
                    variant={sortBy === 'name' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSortBy('name')}
                    data-testid="button-sort-name"
                  >
                    By Name
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Player Contracts */}
          <Card>
            <CardHeader>
              <CardTitle>Player Contracts ({filteredPlayers.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {filteredPlayers.map((player: Player, index: number) => {
                  const salaryBand = player.salary >= 1000000 ? 'superstar' :
                                   player.salary >= 600000 ? 'star' :
                                   player.salary >= 300000 ? 'established' :
                                   player.salary >= 100000 ? 'developing' : 'rookie';
                  
                  const bandColors = {
                    superstar: 'bg-purple-100 text-purple-800 border-purple-200',
                    star: 'bg-blue-100 text-blue-800 border-blue-200',
                    established: 'bg-green-100 text-green-800 border-green-200',
                    developing: 'bg-yellow-100 text-yellow-800 border-yellow-200',
                    rookie: 'bg-gray-100 text-gray-800 border-gray-200'
                  };

                  return (
                    <div 
                      key={player.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      data-testid={`contract-${index}`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                          <span className="text-sm font-bold">
                            {player.firstName[0]}{player.lastName[0]}
                          </span>
                        </div>
                        
                        <div>
                          <div className="font-medium" data-testid={`text-player-name-${player.id}`}>
                            {player.firstName} {player.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">{player.position}</div>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge className={bandColors[salaryBand]} variant="outline">
                              {salaryBand.charAt(0).toUpperCase() + salaryBand.slice(1)}
                            </Badge>
                            {player.isCaptain && (
                              <Badge variant="default">Captain</Badge>
                            )}
                            {player.isViceCaptain && (
                              <Badge variant="secondary">Vice-Captain</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="font-bold text-lg" data-testid={`text-salary-${player.id}`}>
                          ${(player.salary / 1000).toFixed(0)}k
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {player.contractYears} year{player.contractYears !== 1 ? 's' : ''}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {player.experience} seasons exp.
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {filteredPlayers.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="w-12 h-12 mx-auto mb-2" />
                  <p>No contracts match your search</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
