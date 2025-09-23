import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sidebar } from '@/components/navigation/sidebar';
import { MobileNav } from '@/components/navigation/mobile-nav';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Trophy, 
  Target, 
  Star, 
  Award, 
  Medal, 
  Users, 
  ChevronRight,
  Play,
  Menu,
  Crown,
  Zap,
  Clock
} from 'lucide-react';
import { useGameState } from '@/hooks/use-game-state';

// Mock user ID for demo
const MOCK_USER_ID = 'demo-user-123';

export default function Awards() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentAwardIndex, setCurrentAwardIndex] = useState(0);
  const [ceremonyStep, setCeremonyStep] = useState(0);
  const [showVoteProgression, setShowVoteProgression] = useState(false);

  const { gameState, isLoading: gameStateLoading } = useGameState(MOCK_USER_ID);

  // Fetch active season
  const { data: activeSeason } = useQuery({
    queryKey: ['/api/seasons/active'],
    enabled: !gameStateLoading
  });

  // Fetch awards
  const { data: awardsData, isLoading: awardsLoading } = useQuery({
    queryKey: ['/api/awards'],
    enabled: !!activeSeason
  });

  // Fetch season awards
  const { data: seasonAwardsData, isLoading: seasonAwardsLoading } = useQuery({
    queryKey: ['/api/seasons', (activeSeason as any)?.id, 'awards'],
    enabled: !!(activeSeason as any)?.id
  });

  // Fetch Brownlow winner
  const { data: brownlowData, isLoading: brownlowLoading } = useQuery({
    queryKey: ['/api/seasons', (activeSeason as any)?.id, 'awards/brownlow'],
    enabled: !!(activeSeason as any)?.id
  });

  // Fetch Coleman winner
  const { data: colemanData, isLoading: colemanLoading } = useQuery({
    queryKey: ['/api/seasons', (activeSeason as any)?.id, 'awards/coleman'],
    enabled: !!(activeSeason as any)?.id
  });

  // Fetch Rising Star candidates
  const { data: risingStarData, isLoading: risingStarLoading } = useQuery({
    queryKey: ['/api/seasons', (activeSeason as any)?.id, 'awards/rising-star'],
    enabled: !!(activeSeason as any)?.id
  });

  // Fetch All-Australian team
  const { data: allAustralianData, isLoading: allAustralianLoading } = useQuery({
    queryKey: ['/api/seasons', (activeSeason as any)?.id, 'awards/all-australian'],
    enabled: !!(activeSeason as any)?.id
  });

  const isLoading = gameStateLoading || awardsLoading || seasonAwardsLoading || 
                    brownlowLoading || colemanLoading || risingStarLoading || allAustralianLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading Awards Night...</p>
        </div>
      </div>
    );
  }

  if (!activeSeason) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          <div className="p-6">
            <Card>
              <CardHeader>
                <CardTitle>Awards Night</CardTitle>
              </CardHeader>
              <CardContent className="text-center py-8">
                <Trophy className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Active Season</h3>
                <p className="text-muted-foreground">
                  Create and start a season to view awards and ceremonies.
                </p>
              </CardContent>
            </Card>
          </div>
        </main>
        <MobileNav />
      </div>
    );
  }

  const seasonYear = (activeSeason as any)?.year || 2026;
  const currentRound = (activeSeason as any)?.currentRound || 1;

  const handlePresentAwards = async () => {
    try {
      // Initialize awards ceremony
      setCeremonyStep(1);
      console.log('Presenting awards for season:', seasonYear);
    } catch (error) {
      console.error('Error presenting awards:', error);
    }
  };

  const BrownlowMedalCard = () => {
    const winner = (brownlowData as any)?.winner;
    
    return (
      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">
          <CardTitle className="flex items-center space-x-2">
            <Crown className="w-6 h-6" />
            <span>Brownlow Medal</span>
          </CardTitle>
          <p className="text-white/90">Best and Fairest Player</p>
        </CardHeader>
        <CardContent className="p-6">
          {winner ? (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-2xl font-bold" data-testid="brownlow-winner-name">
                  {winner.firstName} {winner.lastName}
                </h3>
                <p className="text-muted-foreground" data-testid="brownlow-winner-team">
                  {winner.team?.location} {winner.team?.nickname}
                </p>
                <div className="text-3xl font-bold text-yellow-600 mt-2" data-testid="brownlow-winner-votes">
                  {winner.totalVotes || winner.seasonStats?.brownlowVotes || 0} votes
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center">
                  <div className="font-semibold">Games Played</div>
                  <div className="text-lg">{winner.seasonStats?.games || 0}</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold">Average Rating</div>
                  <div className="text-lg">{winner.seasonStats?.averageRating?.toFixed(1) || '0.0'}</div>
                </div>
              </div>

              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setShowVoteProgression(!showVoteProgression)}
                data-testid="button-view-vote-progression"
              >
                <Clock className="w-4 h-4 mr-2" />
                {showVoteProgression ? 'Hide' : 'View'} Vote Progression
              </Button>

              {showVoteProgression && (
                <Card className="bg-muted/50">
                  <CardContent className="p-4">
                    <h4 className="font-semibold mb-2">Vote Progression</h4>
                    <div className="space-y-2">
                      {Array.from({ length: currentRound }).map((_, round) => (
                        <div key={round} className="flex justify-between items-center text-sm">
                          <span>Round {round + 1}</span>
                          <span className="font-medium">
                            {Math.floor(Math.random() * 4)} votes
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Award to be determined</p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const ColemanMedalCard = () => {
    const winner = (colemanData as any)?.winner;
    
    return (
      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-red-400 to-red-600 text-white">
          <CardTitle className="flex items-center space-x-2">
            <Target className="w-6 h-6" />
            <span>Coleman Medal</span>
          </CardTitle>
          <p className="text-white/90">Leading Goal Scorer</p>
        </CardHeader>
        <CardContent className="p-6">
          {winner ? (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-2xl font-bold" data-testid="coleman-winner-name">
                  {winner.firstName} {winner.lastName}
                </h3>
                <p className="text-muted-foreground" data-testid="coleman-winner-team">
                  {winner.team?.location} {winner.team?.nickname}
                </p>
                <div className="text-3xl font-bold text-red-600 mt-2" data-testid="coleman-winner-goals">
                  {winner.seasonStats?.goals || 0} goals
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center">
                  <div className="font-semibold">Behinds</div>
                  <div className="text-lg">{winner.seasonStats?.behinds || 0}</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold">Accuracy</div>
                  <div className="text-lg">
                    {winner.seasonStats?.goals && winner.seasonStats?.behinds
                      ? Math.round((winner.seasonStats.goals / (winner.seasonStats.goals + winner.seasonStats.behinds)) * 100)
                      : 0}%
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Target className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Award to be determined</p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const RisingStarCard = () => {
    const candidates = (risingStarData as any)?.candidates || [];
    const winner = candidates[0];
    
    return (
      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-400 to-blue-600 text-white">
          <CardTitle className="flex items-center space-x-2">
            <Star className="w-6 h-6" />
            <span>Rising Star Award</span>
          </CardTitle>
          <p className="text-white/90">Best Young Player</p>
        </CardHeader>
        <CardContent className="p-6">
          {winner ? (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-2xl font-bold" data-testid="rising-star-winner-name">
                  {winner.firstName} {winner.lastName}
                </h3>
                <p className="text-muted-foreground" data-testid="rising-star-winner-team">
                  {winner.team?.location} {winner.team?.nickname}
                </p>
                <div className="flex justify-center space-x-4 mt-2">
                  <Badge variant="secondary" data-testid="rising-star-age">
                    Age: {winner.age}
                  </Badge>
                  <Badge variant="secondary" data-testid="rising-star-experience">
                    Experience: {winner.experience} years
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center">
                  <div className="font-semibold">Games</div>
                  <div className="text-lg">{winner.seasonStats?.games || 0}</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold">Average Rating</div>
                  <div className="text-lg">{winner.seasonStats?.averageRating?.toFixed(1) || '0.0'}</div>
                </div>
              </div>

              {candidates.length > 1 && (
                <div className="mt-4">
                  <h4 className="font-semibold mb-2">Other Candidates</h4>
                  <div className="space-y-2">
                    {candidates.slice(1, 4).map((candidate: any, index: number) => (
                      <div key={candidate.id || index} className="flex justify-between items-center text-sm p-2 bg-muted rounded">
                        <span>{candidate.firstName} {candidate.lastName}</span>
                        <span className="text-muted-foreground">{candidate.team?.nickname}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <Star className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Award to be determined</p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const AllAustralianCard = () => (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-green-400 to-green-600 text-white">
        <CardTitle className="flex items-center space-x-2">
          <Users className="w-6 h-6" />
          <span>All-Australian Team</span>
        </CardTitle>
        <p className="text-white/90">Best Players by Position</p>
      </CardHeader>
      <CardContent className="p-6">
        {allAustralianData ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(allAustralianData as any).map(([position, player]: [string, any]) => (
                <div key={position} className="p-3 bg-muted rounded-lg" data-testid={`all-australian-${position.toLowerCase().replace(/\s+/g, '-')}`}>
                  <div className="font-semibold text-sm text-muted-foreground">{position}</div>
                  <div className="font-medium">
                    {player?.firstName} {player?.lastName}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {player?.team?.nickname}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Team to be announced</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const ClubBestAndFairestCard = () => (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-purple-400 to-purple-600 text-white">
        <CardTitle className="flex items-center space-x-2">
          <Award className="w-6 h-6" />
          <span>Club Best & Fairest</span>
        </CardTitle>
        <p className="text-white/90">Best Player from Each Club</p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gameState.allTeams.map((team: any) => (
            <div key={team.id} className="p-3 bg-muted rounded-lg" data-testid={`club-best-fairest-${team.id}`}>
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-lg">{team.emoji}</span>
                <div className="font-medium">{team.location} {team.nickname}</div>
              </div>
              <div className="text-sm text-muted-foreground">
                Winner: To be announced
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  const awards = [
    {
      id: 'brownlow',
      name: 'Brownlow Medal',
      description: 'Best and Fairest Player',
      icon: Crown,
      data: (brownlowData as any)?.winner,
      type: 'player',
      color: 'from-yellow-400 to-yellow-600'
    },
    {
      id: 'coleman',
      name: 'Coleman Medal', 
      description: 'Leading Goal Scorer',
      icon: Target,
      data: (colemanData as any)?.winner,
      type: 'player',
      color: 'from-red-400 to-red-600'
    },
    {
      id: 'rising_star',
      name: 'Rising Star Award',
      description: 'Best Young Player',
      icon: Star,
      data: (risingStarData as any)?.candidates?.[0],
      type: 'player',
      color: 'from-blue-400 to-blue-600'
    },
    {
      id: 'all_australian',
      name: 'All-Australian Team',
      description: 'Best Players by Position',
      icon: Users,
      data: allAustralianData,
      type: 'team',
      color: 'from-green-400 to-green-600'
    }
  ];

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
                <h2 className="text-2xl font-bold">Awards Night</h2>
                <p className="text-muted-foreground">Season {seasonYear} Award Ceremony</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                className="gradient-primary"
                onClick={handlePresentAwards}
                data-testid="button-present-awards"
              >
                <Play className="w-4 h-4 mr-2" />
                Present Awards
              </Button>
            </div>
          </div>
        </header>

        <div className="p-6 space-y-6">
          {/* Season Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Trophy className="w-6 h-6 text-yellow-600" />
                <span>Season {seasonYear} Awards</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">{currentRound}</div>
                  <div className="text-sm text-muted-foreground">Rounds Completed</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{gameState.allTeams.length}</div>
                  <div className="text-sm text-muted-foreground">Teams</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">6</div>
                  <div className="text-sm text-muted-foreground">Major Awards</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">{Math.round((currentRound / 22) * 100)}%</div>
                  <div className="text-sm text-muted-foreground">Season Complete</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Awards Tabs */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
              <TabsTrigger value="brownlow" data-testid="tab-brownlow">Brownlow</TabsTrigger>
              <TabsTrigger value="coleman" data-testid="tab-coleman">Coleman</TabsTrigger>
              <TabsTrigger value="rising-star" data-testid="tab-rising-star">Rising Star</TabsTrigger>
              <TabsTrigger value="all-australian" data-testid="tab-all-australian">All-Australian</TabsTrigger>
              <TabsTrigger value="club-awards" data-testid="tab-club-awards">Club Awards</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                <BrownlowMedalCard />
                <ColemanMedalCard />
                <RisingStarCard />
                <AllAustralianCard />
              </div>
            </TabsContent>

            <TabsContent value="brownlow">
              <BrownlowMedalCard />
            </TabsContent>

            <TabsContent value="coleman">
              <ColemanMedalCard />
            </TabsContent>

            <TabsContent value="rising-star">
              <RisingStarCard />
            </TabsContent>

            <TabsContent value="all-australian">
              <AllAustralianCard />
            </TabsContent>

            <TabsContent value="club-awards">
              <ClubBestAndFairestCard />
            </TabsContent>
          </Tabs>

          {/* Award Ceremony Progress */}
          {ceremonyStep > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-6 h-6 text-yellow-600" />
                  <span>Awards Ceremony</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Progress value={(ceremonyStep / awards.length) * 100} className="w-full" />
                  <div className="text-center">
                    <p className="text-muted-foreground">
                      Presenting awards for Season {seasonYear}
                    </p>
                    <p className="font-medium">
                      Award {ceremonyStep} of {awards.length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <MobileNav />
    </div>
  );
}