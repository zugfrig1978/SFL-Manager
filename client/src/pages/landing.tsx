import { useState } from 'react';
import { useGameState } from '@/hooks/use-game-state';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Play, Trophy, Calendar, Users } from 'lucide-react';
import { Link, useLocation } from 'wouter';

// Mock user ID for demo - in real app this would come from auth
const MOCK_USER_ID = 'demo-user-123';

export default function Landing() {
  const [, navigate] = useLocation();
  const { gameState, isLoading } = useGameState(MOCK_USER_ID);
  const { toast } = useToast();

  const handleNewGame = () => {
    navigate('/team-setup');
  };

  const handleContinueGame = () => {
    if (gameState.userTeam && gameState.season) {
      navigate('/dashboard');
    } else {
      toast({
        title: "No Game Found",
        description: "Start a new game to begin your SFL management career!",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="flex items-center space-x-2 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading SFL Manager...</span>
        </div>
      </div>
    );
  }

  const hasExistingGame = gameState.userTeam && gameState.season;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-screen">
        {/* Game Title */}
        <div className="text-center mb-8">
          <h1 className="text-6xl md:text-7xl font-bold text-primary mb-4" data-testid="title-game">
            SFL Manager
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-2" data-testid="text-subtitle">
            Australian Football League Management Simulation
          </p>
          <Badge variant="secondary" className="text-lg px-3 py-1" data-testid="badge-version">
            Season 2026
          </Badge>
        </div>

        {/* Game Options */}
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* New Game Card */}
          <Card className="group hover:shadow-lg transition-all duration-200 border-2 hover:border-primary/20" data-testid="card-new-game">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <Plus className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">New Game</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground text-center">
                Start your management career with a fresh AFL season
              </p>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4" />
                  <span>Create your team from 31 mascot options</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>22-round season with 12 AI teams</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Trophy className="h-4 w-4" />
                  <span>McIntyre Final 5 playoff system</span>
                </div>
              </div>
              <Button 
                onClick={handleNewGame}
                className="w-full text-lg py-3"
                data-testid="button-new-game"
              >
                Start New Season
              </Button>
            </CardContent>
          </Card>

          {/* Continue Game Card */}
          <Card className={`group transition-all duration-200 border-2 ${
            hasExistingGame 
              ? 'hover:shadow-lg hover:border-green-500/20' 
              : 'opacity-60 border-muted'
          }`} data-testid="card-continue-game">
            <CardHeader className="text-center">
              <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors ${
                hasExistingGame 
                  ? 'bg-green-500/10 group-hover:bg-green-500/20' 
                  : 'bg-muted'
              }`}>
                <Play className={`h-8 w-8 ${hasExistingGame ? 'text-green-500' : 'text-muted-foreground'}`} />
              </div>
              <CardTitle className="text-2xl">Continue Game</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasExistingGame ? (
                <>
                  <p className="text-muted-foreground text-center">
                    Resume your management career
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Team:</span>
                      <span className="font-medium" data-testid="text-team-name">
                        {gameState.userTeam?.location} {gameState.userTeam?.nickname}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Season:</span>
                      <span className="font-medium" data-testid="text-season-year">
                        {gameState.season?.year}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Round:</span>
                      <span className="font-medium" data-testid="text-current-round">
                        {gameState.currentRound || 1}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-muted-foreground text-center">
                  No existing game found. Start a new game to begin!
                </p>
              )}
              <Button 
                onClick={handleContinueGame}
                disabled={!hasExistingGame}
                className="w-full text-lg py-3"
                variant={hasExistingGame ? "default" : "secondary"}
                data-testid="button-continue-game"
              >
                {hasExistingGame ? "Continue Season" : "No Game Available"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground" data-testid="text-footer">
            Manage your team, draft prospects, make trades, and lead your club to glory
          </p>
        </div>
      </div>
    </div>
  );
}