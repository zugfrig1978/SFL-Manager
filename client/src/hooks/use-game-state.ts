import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type Team, type Player, type Season, type GameState } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';

interface GameStateData {
  season: Season | null;
  userTeam: Team | null;
  allTeams: Team[];
  currentRound: number;
  isSeasonActive: boolean;
}

export function useGameState(userId: string) {
  const queryClient = useQueryClient();
  const [gameStateId, setGameStateId] = useState<string | null>(null);

  // Fetch active season
  const { data: season, isLoading: seasonLoading } = useQuery({
    queryKey: ['/api/seasons/active', { userId }],
    queryFn: async () => {
      const response = await fetch(`/api/seasons/active?userId=${userId}`);
      if (!response.ok) throw new Error('Failed to fetch season');
      return response.json();
    },
    enabled: !!userId,
  });

  // Fetch user teams
  const { data: teams = [], isLoading: teamsLoading } = useQuery({
    queryKey: ['/api/teams', { userId }],
    queryFn: async () => {
      const response = await fetch(`/api/teams?userId=${userId}`);
      if (!response.ok) throw new Error('Failed to fetch teams');
      return response.json();
    },
    enabled: !!userId,
  });

  // Fetch game states for save/load
  const { data: gameStates = [], isLoading: gameStatesLoading } = useQuery({
    queryKey: ['/api/game-states', { userId }],
    queryFn: async () => {
      const response = await fetch(`/api/game-states?userId=${userId}`);
      if (!response.ok) throw new Error('Failed to fetch game states');
      return response.json();
    },
    enabled: !!userId,
  });

  // Create new season
  const createSeasonMutation = useMutation({
    mutationFn: async (seasonData: { year: number; userId: string }) => {
      const response = await apiRequest('POST', '/api/seasons', seasonData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/seasons/active', { userId }] });
    },
  });

  // Generate teams and players
  const generateTeamsMutation = useMutation({
    mutationFn: async (data: { userTeam: Partial<Team>; userId: string }) => {
      const response = await apiRequest('POST', '/api/generate-teams', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/teams', { userId }] });
    },
  });

  // Generate season fixtures mutation
  const generateFixturesMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await apiRequest('POST', '/api/generate-season', { userId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/fixtures'] });
    },
  });

  // Save game state
  const saveGameMutation = useMutation({
    mutationFn: async (data: { saveName: string; gameData: any }) => {
      const gameStateData = {
        userId,
        saveName: data.saveName,
        gameData: data.gameData,
        isActive: true
      };
      
      const response = await apiRequest('POST', '/api/game-states', gameStateData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/game-states', { userId }] });
    },
  });

  // Load game state
  const loadGameState = useCallback(async (gameStateId: string) => {
    setGameStateId(gameStateId);
    // This would restore the game state from the saved data
    // Implementation would involve restoring teams, season, etc.
  }, []);

  // Start new season
  const startNewSeason = useCallback(async (userTeamData: Partial<Team>) => {
    try {
      console.log('useGameState: startNewSeason called with:', userTeamData);
      console.log('useGameState: userId:', userId);
      
      // Create new season
      console.log('useGameState: Creating season...');
      const season = await createSeasonMutation.mutateAsync({
        year: 2026,
        userId
      });
      console.log('useGameState: Season created:', season);

      // Generate all teams and players
      console.log('useGameState: Generating teams...');
      const teams = await generateTeamsMutation.mutateAsync({
        userTeam: userTeamData,
        userId
      });
      console.log('useGameState: Teams generated:', teams);

      // Generate fixtures for the season
      console.log('useGameState: Generating fixtures...');
      const fixtures = await generateFixturesMutation.mutateAsync(userId);
      console.log('useGameState: Fixtures generated:', fixtures);

      return season;
    } catch (error) {
      console.error('useGameState: Error in startNewSeason:', error);
      throw new Error('Failed to start new season');
    }
  }, [createSeasonMutation, generateTeamsMutation, generateFixturesMutation, userId]);

  // Get current game state
  const getCurrentGameState = useCallback((): GameStateData => {
    const teamsArray = Array.isArray(teams) ? teams : [];
    const userTeam = teamsArray.find((team: any) => team.isUserTeam) || null;
    
    return {
      season: season || null,
      userTeam,
      allTeams: teamsArray,
      currentRound: season?.currentRound || 1,
      isSeasonActive: season?.isActive || false
    };
  }, [season, teams]);

  return {
    // State
    gameState: getCurrentGameState(),
    gameStates,
    isLoading: seasonLoading || teamsLoading || gameStatesLoading,
    
    // Actions
    startNewSeason,
    saveGame: saveGameMutation.mutate,
    loadGameState,
    
    // Mutation states
    isCreatingSeason: createSeasonMutation.isPending,
    isGeneratingTeams: generateTeamsMutation.isPending,
    isSaving: saveGameMutation.isPending,
    
    // Errors
    seasonError: createSeasonMutation.error,
    teamsError: generateTeamsMutation.error,
    saveError: saveGameMutation.error,
  };
}
