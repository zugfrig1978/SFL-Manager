import { type Fixture, type Player, type Team } from '@shared/schema';
import { WEATHER_CONDITIONS } from './constants';

interface MatchResult {
  homeScore: number;
  awayScore: number;
  matchData: {
    commentary: string[];
    events: MatchEvent[];
    statistics: MatchStatistics;
  };
}

interface MatchEvent {
  time: number;
  type: 'goal' | 'behind' | 'mark' | 'tackle' | 'disposal';
  player: string;
  team: string;
  description: string;
}

interface MatchStatistics {
  disposals: { [playerId: string]: number };
  marks: { [playerId: string]: number };
  tackles: { [playerId: string]: number };
  goals: { [playerId: string]: number };
  behinds: { [playerId: string]: number };
}

class GameEngine {
  // Simulate a complete match between two teams
  simulateMatch(
    homeTeam: Team,
    awayTeam: Team,
    homePlayers: Player[],
    awayPlayers: Player[],
    weather: string = 'clear'
  ): MatchResult {
    const weatherCondition = WEATHER_CONDITIONS[weather as keyof typeof WEATHER_CONDITIONS];
    
    // Calculate team strength based on player ratings
    const homeStrength = this.calculateTeamStrength(homePlayers);
    const awayStrength = this.calculateTeamStrength(awayPlayers);
    
    // Apply home advantage and weather
    const adjustedHomeStrength = homeStrength * 1.1 * weatherCondition.pace; // 10% home advantage
    const adjustedAwayStrength = awayStrength * weatherCondition.pace;
    
    // Generate match events and scores
    const events: MatchEvent[] = [];
    const statistics: MatchStatistics = {
      disposals: {},
      marks: {},
      tackles: {},
      goals: {},
      behinds: {}
    };
    
    // Simulate 4 quarters
    let homeScore = 0;
    let awayScore = 0;
    let currentTime = 0;
    
    for (let quarter = 1; quarter <= 4; quarter++) {
      const quarterResult = this.simulateQuarter(
        homeTeam,
        awayTeam,
        homePlayers,
        awayPlayers,
        adjustedHomeStrength,
        adjustedAwayStrength,
        weatherCondition,
        quarter,
        currentTime
      );
      
      homeScore += quarterResult.homeScore;
      awayScore += quarterResult.awayScore;
      events.push(...quarterResult.events);
      
      // Merge statistics
      this.mergeStatistics(statistics, quarterResult.statistics);
      
      currentTime += 30; // 30 minutes per quarter
    }
    
    // Generate commentary
    const commentary = this.generateMatchCommentary(events, homeTeam, awayTeam);
    
    return {
      homeScore,
      awayScore,
      matchData: {
        commentary,
        events,
        statistics
      }
    };
  }

  // Calculate team strength from player ratings
  private calculateTeamStrength(players: Player[]): number {
    // Select best 22 players based on overall rating
    const best22 = players
      .map(player => this.calculatePlayerOverall(player))
      .sort((a, b) => b.overall - a.overall)
      .slice(0, 22);
    
    return best22.reduce((sum, player) => sum + player.overall, 0) / 22;
  }

  // Calculate player overall rating
  private calculatePlayerOverall(player: Player): { player: Player; overall: number } {
    const stats = [
      player.pace, player.defending, player.marking, player.kicking,
      player.agility, player.strength, player.endurance, player.vision,
      player.leadership, player.contested, player.pressure, player.goalAccuracy,
      player.versatility
    ];
    
    const average = stats.reduce((sum, stat) => sum + stat, 0) / stats.length;
    return { player, overall: Math.round(average) };
  }

  // Simulate a single quarter
  private simulateQuarter(
    homeTeam: Team,
    awayTeam: Team,
    homePlayers: Player[],
    awayPlayers: Player[],
    homeStrength: number,
    awayStrength: number,
    weatherCondition: typeof WEATHER_CONDITIONS.clear,
    quarter: number,
    startTime: number
  ) {
    const events: MatchEvent[] = [];
    const statistics: MatchStatistics = {
      disposals: {},
      marks: {},
      tackles: {},
      goals: {},
      behinds: {}
    };
    
    // Expected scoring based on team strength
    const baseScoring = 24; // Base points per quarter
    const homeExpected = baseScoring * (homeStrength / 80) * weatherCondition.pace;
    const awayExpected = baseScoring * (awayStrength / 80) * weatherCondition.pace;
    
    // Generate scoring events using Poisson distribution approximation
    const homeGoals = this.poissonRandom(homeExpected / 6.5); // ~6.5 points per goal (including behinds)
    const homeBehinds = this.poissonRandom(homeGoals * 0.8); // Behind ratio
    const awayGoals = this.poissonRandom(awayExpected / 6.5);
    const awayBehinds = this.poissonRandom(awayGoals * 0.8);
    
    // Generate goal events
    for (let i = 0; i < homeGoals; i++) {
      const time = startTime + Math.random() * 30;
      const scorer = this.selectRandomPlayer(homePlayers, 'forward');
      
      events.push({
        time,
        type: 'goal',
        player: `${scorer.firstName} ${scorer.lastName}`,
        team: homeTeam.location,
        description: `Goal to ${scorer.firstName} ${scorer.lastName}!`
      });
      
      statistics.goals[scorer.id] = (statistics.goals[scorer.id] || 0) + 1;
    }
    
    for (let i = 0; i < awayGoals; i++) {
      const time = startTime + Math.random() * 30;
      const scorer = this.selectRandomPlayer(awayPlayers, 'forward');
      
      events.push({
        time,
        type: 'goal',
        player: `${scorer.firstName} ${scorer.lastName}`,
        team: awayTeam.location,
        description: `Goal to ${scorer.firstName} ${scorer.lastName}!`
      });
      
      statistics.goals[scorer.id] = (statistics.goals[scorer.id] || 0) + 1;
    }
    
    // Generate behind events
    for (let i = 0; i < homeBehinds; i++) {
      const time = startTime + Math.random() * 30;
      const scorer = this.selectRandomPlayer(homePlayers, 'forward');
      
      events.push({
        time,
        type: 'behind',
        player: `${scorer.firstName} ${scorer.lastName}`,
        team: homeTeam.location,
        description: `Behind to ${scorer.firstName} ${scorer.lastName}`
      });
      
      statistics.behinds[scorer.id] = (statistics.behinds[scorer.id] || 0) + 1;
    }
    
    for (let i = 0; i < awayBehinds; i++) {
      const time = startTime + Math.random() * 30;
      const scorer = this.selectRandomPlayer(awayPlayers, 'forward');
      
      events.push({
        time,
        type: 'behind',
        player: `${scorer.firstName} ${scorer.lastName}`,
        team: awayTeam.location,
        description: `Behind to ${scorer.firstName} ${scorer.lastName}`
      });
      
      statistics.behinds[scorer.id] = (statistics.behinds[scorer.id] || 0) + 1;
    }
    
    // Generate additional gameplay events
    this.generateGameplayEvents(events, statistics, homePlayers, awayPlayers, startTime, 30);
    
    // Sort events by time
    events.sort((a, b) => a.time - b.time);
    
    return {
      homeScore: (homeGoals * 6) + homeBehinds,
      awayScore: (awayGoals * 6) + awayBehinds,
      events,
      statistics
    };
  }

  // Select random player based on position preference
  private selectRandomPlayer(players: Player[], preference?: string): Player {
    let filteredPlayers = players;
    
    if (preference === 'forward') {
      filteredPlayers = players.filter(p => 
        p.position.includes('Forward') || p.position.includes('forward')
      );
    } else if (preference === 'defender') {
      filteredPlayers = players.filter(p => 
        p.position.includes('Back') || p.position.includes('back')
      );
    } else if (preference === 'midfielder') {
      filteredPlayers = players.filter(p => 
        p.position.includes('Wing') || p.position.includes('Centre') || p.position.includes('Ruck')
      );
    }
    
    if (filteredPlayers.length === 0) filteredPlayers = players;
    
    return filteredPlayers[Math.floor(Math.random() * filteredPlayers.length)];
  }

  // Generate additional gameplay events (marks, tackles, disposals)
  private generateGameplayEvents(
    events: MatchEvent[],
    statistics: MatchStatistics,
    homePlayers: Player[],
    awayPlayers: Player[],
    startTime: number,
    duration: number
  ) {
    const allPlayers = [...homePlayers, ...awayPlayers];
    
    // Generate 50+ events per quarter for realistic commentary density
    const eventCount = 50 + Math.floor(Math.random() * 20);
    
    for (let i = 0; i < eventCount; i++) {
      const time = startTime + Math.random() * duration;
      const player = allPlayers[Math.floor(Math.random() * allPlayers.length)];
      const eventType = this.selectEventType();
      
      let description = '';
      switch (eventType) {
        case 'mark':
          description = `Strong mark by ${player.firstName} ${player.lastName}`;
          statistics.marks[player.id] = (statistics.marks[player.id] || 0) + 1;
          break;
        case 'tackle':
          description = `Tackle by ${player.firstName} ${player.lastName}`;
          statistics.tackles[player.id] = (statistics.tackles[player.id] || 0) + 1;
          break;
        case 'disposal':
          description = `Good disposal from ${player.firstName} ${player.lastName}`;
          statistics.disposals[player.id] = (statistics.disposals[player.id] || 0) + 1;
          break;
      }
      
      events.push({
        time,
        type: eventType,
        player: `${player.firstName} ${player.lastName}`,
        team: player.teamId,
        description
      });
    }
  }

  // Select random event type with appropriate weighting
  private selectEventType(): 'mark' | 'tackle' | 'disposal' {
    const rand = Math.random();
    if (rand < 0.6) return 'disposal';
    if (rand < 0.8) return 'mark';
    return 'tackle';
  }

  // Poisson distribution approximation for random events
  private poissonRandom(lambda: number): number {
    let k = 0;
    let p = 1;
    const l = Math.exp(-lambda);
    
    do {
      k++;
      p *= Math.random();
    } while (p > l);
    
    return k - 1;
  }

  // Merge statistics objects
  private mergeStatistics(target: MatchStatistics, source: MatchStatistics) {
    for (const [category, stats] of Object.entries(source)) {
      for (const [playerId, value] of Object.entries(stats as { [key: string]: number })) {
        target[category as keyof MatchStatistics][playerId] = 
          (target[category as keyof MatchStatistics][playerId] || 0) + value;
      }
    }
  }

  // Generate authentic AFL commentary
  private generateMatchCommentary(events: MatchEvent[], homeTeam: Team, awayTeam: Team): string[] {
    const commentary: string[] = [];
    
    // Pre-game commentary
    commentary.push(
      `G'day everyone, Lou Richards here for this historic inaugural SFL season!`,
      `Today we see the ${homeTeam.location} ${homeTeam.nickname} taking on the ${awayTeam.location} ${awayTeam.nickname} at ${homeTeam.ground}.`,
      `Drew Morphett alongside me, and Drew, what a momentous occasion this is!`,
      `Absolutely Lou, we're witnessing the foundation of a new league here today.`
    );
    
    // Generate commentary for key events
    const goalEvents = events.filter(e => e.type === 'goal');
    const markEvents = events.filter(e => e.type === 'mark');
    
    goalEvents.forEach((event, index) => {
      if (index < 10) { // Limit to first 10 goals to keep commentary manageable
        commentary.push(
          `Quarter ${Math.floor(event.time / 30) + 1}: ${event.description}`,
          `What a moment for ${event.player} - that's a beauty!`
        );
      }
    });
    
    // Add some general play commentary
    if (markEvents.length > 0) {
      const bestMark = markEvents[Math.floor(Math.random() * Math.min(5, markEvents.length))];
      commentary.push(`Spectacular mark from ${bestMark.player} - mark of the day!`);
    }
    
    // Post-game summary
    commentary.push(
      `What a match we've witnessed here today!`,
      `This will be remembered as one of the foundation games of the SFL!`
    );
    
    return commentary;
  }

  // Update ladder positions after match completion
  updateLadderPositions(result: MatchResult, homeTeamId: string, awayTeamId: string) {
    // This would be called to update ladder positions in storage
    // Implementation would depend on the storage interface
    
    const homeWin = result.homeScore > result.awayScore;
    const draw = result.homeScore === result.awayScore;
    
    return {
      homeUpdate: {
        played: 1,
        wins: homeWin ? 1 : 0,
        losses: !homeWin && !draw ? 1 : 0,
        draws: draw ? 1 : 0,
        pointsFor: result.homeScore,
        pointsAgainst: result.awayScore,
        points: homeWin ? 4 : (draw ? 2 : 0)
      },
      awayUpdate: {
        played: 1,
        wins: !homeWin && !draw ? 1 : 0,
        losses: homeWin ? 1 : 0,
        draws: draw ? 1 : 0,
        pointsFor: result.awayScore,
        pointsAgainst: result.homeScore,
        points: !homeWin && !draw ? 4 : (draw ? 2 : 0)
      }
    };
  }
}

export const gameEngine = new GameEngine();
