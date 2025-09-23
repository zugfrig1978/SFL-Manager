import { Player, Team, Fixture } from './schema';

export interface MatchEvent {
  type: 'goal' | 'behind' | 'tackle' | 'mark' | 'free_kick';
  player: string;
  team: 'home' | 'away';
  quarter: number;
  minute: number;
  description: string;
}

export interface PlayerMatchStats {
  playerId: string;
  playerName: string;
  goals: number;
  behinds: number;
  kicks: number;
  handballs: number;
  marks: number;
  tackles: number;
  hitouts: number;
  disposals: number;
  fantasy: number;
  rating: number; // 0-10 match rating for award calculations
  brownlowVotes: 0 | 1 | 2 | 3; // Brownlow votes earned this match
  bestOnGround: boolean; // For Norm Smith and club awards
  contestedPossessions: number;
  uncontested: number;
  clangers: number;
  rebounds: number;
  intercepts: number;
}

export interface TeamMatchStats {
  goals: number;
  behinds: number;
  totalScore: number;
  kicks: number;
  handballs: number;
  marks: number;
  tackles: number;
  hitouts: number;
  disposals: number;
  players: PlayerMatchStats[];
}

export interface MatchResult {
  homeTeamStats: TeamMatchStats;
  awayTeamStats: TeamMatchStats;
  events: MatchEvent[];
  winner: 'home' | 'away' | 'draw';
  margin: number;
  attendance: number;
  weather: string;
  brownlowVotes: {
    threeVotes: PlayerMatchStats;
    twoVotes: PlayerMatchStats;
    oneVotes: PlayerMatchStats;
  };
  bestOnGround: PlayerMatchStats;
  isGrandFinal: boolean;
}

// AFL position groupings for tactical simulation
export const POSITION_GROUPS = {
  forwards: ['Full Forward', 'Forward Pocket', 'Centre Half-Forward', 'Half-Forward'],
  midfield: ['Centre', 'Wing', 'Rover', 'Ruck-Rover', 'Midfield'],
  defenders: ['Full Back', 'Half-Back', 'Back Pocket'],
  rucks: ['Ruck']
} as const;

export class MatchSimulator {
  private homeTeam: Team;
  private awayTeam: Team;
  private homePlayers: Player[];
  private awayPlayers: Player[];
  private weather: string;
  private events: MatchEvent[] = [];

  constructor(homeTeam: Team, awayTeam: Team, homePlayers: Player[], awayPlayers: Player[], weather: string) {
    this.homeTeam = homeTeam;
    this.awayTeam = awayTeam;
    this.homePlayers = homePlayers;
    this.awayPlayers = awayPlayers;
    this.weather = weather;
  }

  simulate(): MatchResult {
    const homeStats = this.initializeTeamStats();
    const awayStats = this.initializeTeamStats();

    // Initialize player stats
    this.homePlayers.forEach(player => {
      homeStats.players.push(this.initializePlayerStats(player));
    });
    this.awayPlayers.forEach(player => {
      awayStats.players.push(this.initializePlayerStats(player));
    });

    // Simulate 4 quarters
    for (let quarter = 1; quarter <= 4; quarter++) {
      this.simulateQuarter(quarter, homeStats, awayStats);
    }

    // Calculate final scores
    homeStats.totalScore = homeStats.goals * 6 + homeStats.behinds;
    awayStats.totalScore = awayStats.goals * 6 + awayStats.behinds;

    // Calculate disposals and ratings for all players
    homeStats.players.forEach(player => {
      player.disposals = player.kicks + player.handballs;
      player.fantasy = this.calculateFantasyScore(player);
      player.rating = this.calculatePlayerRating(player);
    });
    awayStats.players.forEach(player => {
      player.disposals = player.kicks + player.handballs;
      player.fantasy = this.calculateFantasyScore(player);
      player.rating = this.calculatePlayerRating(player);
    });

    // Calculate Brownlow votes and best on ground
    const brownlowVotes = this.calculateBrownlowVotes(homeStats, awayStats);
    const bestOnGround = this.determineBestOnGround(homeStats, awayStats);

    // Determine winner
    let winner: 'home' | 'away' | 'draw';
    const margin = Math.abs(homeStats.totalScore - awayStats.totalScore);
    
    if (homeStats.totalScore > awayStats.totalScore) {
      winner = 'home';
    } else if (awayStats.totalScore > homeStats.totalScore) {
      winner = 'away';
    } else {
      winner = 'draw';
    }

    // Generate attendance based on team membership
    const attendance = Math.floor(
      (this.homeTeam.members + this.awayTeam.members) / 3 + 
      Math.random() * 10000 - 5000
    );

    return {
      homeTeamStats: homeStats,
      awayTeamStats: awayStats,
      events: this.events,
      winner,
      margin,
      attendance: Math.max(attendance, 15000), // Minimum attendance
      weather: this.weather,
      brownlowVotes,
      bestOnGround,
      isGrandFinal: false // Set by caller for grand finals
    };
  }

  private initializeTeamStats(): TeamMatchStats {
    return {
      goals: 0,
      behinds: 0,
      totalScore: 0,
      kicks: 0,
      handballs: 0,
      marks: 0,
      tackles: 0,
      hitouts: 0,
      disposals: 0,
      players: []
    };
  }

  private initializePlayerStats(player: Player): PlayerMatchStats {
    return {
      playerId: player.id,
      playerName: `${player.firstName} ${player.lastName}`,
      goals: 0,
      behinds: 0,
      kicks: 0,
      handballs: 0,
      marks: 0,
      tackles: 0,
      hitouts: 0,
      disposals: 0,
      fantasy: 0,
      rating: 5.0, // Start with base rating
      brownlowVotes: 0,
      bestOnGround: false,
      contestedPossessions: 0,
      uncontested: 0,
      clangers: 0,
      rebounds: 0,
      intercepts: 0
    };
  }

  private simulateQuarter(quarter: number, homeStats: TeamMatchStats, awayStats: TeamMatchStats): void {
    // Each quarter has roughly 20-30 minutes of game time
    const quarterEvents = 40 + Math.floor(Math.random() * 20);
    let possession: 'home' | 'away' = Math.random() > 0.5 ? 'home' : 'away';

    for (let i = 0; i < quarterEvents; i++) {
      const minute = Math.floor((i / quarterEvents) * 30); // 0-30 minutes per quarter
      
      // Determine if possession changes
      if (Math.random() < 0.3) {
        possession = possession === 'home' ? 'away' : 'home';
      }

      // Get players for current possession
      const players = possession === 'home' ? this.homePlayers : this.awayPlayers;
      const stats = possession === 'home' ? homeStats : awayStats;
      const oppositionStats = possession === 'home' ? awayStats : homeStats;

      // Select random player based on position likelihood
      const player = this.selectRandomPlayer(players);
      const playerStats = stats.players.find(p => p.playerId === player.id)!;

      // Simulate action based on player attributes and position
      this.simulatePlayerAction(player, playerStats, stats, oppositionStats, quarter, minute, possession);
    }
  }

  private selectRandomPlayer(players: Player[]): Player {
    // Weight selection based on position (midfielders get the ball more)
    const weightedPlayers: Player[] = [];
    
    players.forEach(player => {
      if (POSITION_GROUPS.midfield.includes(player.position as any)) {
        // Midfielders get selected 3x more often
        weightedPlayers.push(player, player, player);
      } else if (POSITION_GROUPS.forwards.includes(player.position as any)) {
        // Forwards get selected 2x more often
        weightedPlayers.push(player, player);
      } else {
        // Defenders and rucks get selected normally
        weightedPlayers.push(player);
      }
    });

    return weightedPlayers[Math.floor(Math.random() * weightedPlayers.length)];
  }

  private simulatePlayerAction(
    player: Player, 
    playerStats: PlayerMatchStats, 
    teamStats: TeamMatchStats, 
    oppositionStats: TeamMatchStats,
    quarter: number, 
    minute: number, 
    possession: 'home' | 'away'
  ): void {
    const actionType = this.determineActionType(player);
    
    switch (actionType) {
      case 'kick':
        this.simulateKick(player, playerStats, teamStats, quarter, minute, possession);
        break;
      case 'handball':
        this.simulateHandball(player, playerStats, teamStats, quarter, minute, possession);
        break;
      case 'mark':
        this.simulateMark(player, playerStats, teamStats, quarter, minute, possession);
        break;
      case 'tackle':
        this.simulateTackle(player, playerStats, teamStats, oppositionStats, quarter, minute, possession);
        break;
      case 'goal_attempt':
        this.simulateGoalAttempt(player, playerStats, teamStats, quarter, minute, possession);
        break;
      case 'ruck_contest':
        this.simulateRuckContest(player, playerStats, teamStats, quarter, minute, possession);
        break;
    }
  }

  private determineActionType(player: Player): string {
    const rand = Math.random();
    const position = player.position;

    // Forwards are more likely to attempt goals
    if (POSITION_GROUPS.forwards.includes(position as any) && rand < 0.4) {
      return 'goal_attempt';
    }
    
    // Rucks primarily contest rucks
    if (POSITION_GROUPS.rucks.includes(position as any) && rand < 0.3) {
      return 'ruck_contest';
    }

    // Defenders tackle more often
    if (POSITION_GROUPS.defenders.includes(position as any) && rand < 0.25) {
      return 'tackle';
    }

    // General actions based on attributes
    if (rand < 0.3) return 'kick';
    if (rand < 0.5) return 'handball';
    if (rand < 0.65) return 'mark';
    return 'tackle';
  }

  private simulateKick(player: Player, playerStats: PlayerMatchStats, teamStats: TeamMatchStats, quarter: number, minute: number, possession: 'home' | 'away'): void {
    playerStats.kicks++;
    teamStats.kicks++;
    
    // Success based on kicking attribute
    const success = Math.random() < (player.kicking / 100);
    if (success) {
      this.addEvent('tackle', player.firstName + ' ' + player.lastName, possession, quarter, minute, 
        `${player.firstName} ${player.lastName} with a good kick`);
    }
  }

  private simulateHandball(player: Player, playerStats: PlayerMatchStats, teamStats: TeamMatchStats, quarter: number, minute: number, possession: 'home' | 'away'): void {
    playerStats.handballs++;
    teamStats.handballs++;
    
    this.addEvent('tackle', player.firstName + ' ' + player.lastName, possession, quarter, minute, 
      `${player.firstName} ${player.lastName} handballs`);
  }

  private simulateMark(player: Player, playerStats: PlayerMatchStats, teamStats: TeamMatchStats, quarter: number, minute: number, possession: 'home' | 'away'): void {
    // Mark success based on marking attribute
    const success = Math.random() < (player.marking / 100);
    if (success) {
      playerStats.marks++;
      teamStats.marks++;
      
      this.addEvent('mark', player.firstName + ' ' + player.lastName, possession, quarter, minute, 
        `Great mark by ${player.firstName} ${player.lastName}`);
    }
  }

  private simulateTackle(player: Player, playerStats: PlayerMatchStats, teamStats: TeamMatchStats, oppositionStats: TeamMatchStats, quarter: number, minute: number, possession: 'home' | 'away'): void {
    // Tackle success based on tackling/pressure attributes
    const success = Math.random() < ((player.pressure + player.strength) / 200);
    if (success) {
      playerStats.tackles++;
      teamStats.tackles++;
      
      this.addEvent('tackle', player.firstName + ' ' + player.lastName, possession, quarter, minute, 
        `Strong tackle by ${player.firstName} ${player.lastName}`);
    }
  }

  private simulateGoalAttempt(player: Player, playerStats: PlayerMatchStats, teamStats: TeamMatchStats, quarter: number, minute: number, possession: 'home' | 'away'): void {
    // Goal success based on goal accuracy and distance/pressure
    const baseAccuracy = player.goalAccuracy / 100;
    const weatherPenalty = this.weather === 'Wet' ? 0.1 : 0;
    const finalAccuracy = Math.max(0.1, baseAccuracy - weatherPenalty);
    
    const isGoal = Math.random() < finalAccuracy;
    
    if (isGoal) {
      playerStats.goals++;
      teamStats.goals++;
      
      this.addEvent('goal', player.firstName + ' ' + player.lastName, possession, quarter, minute, 
        `GOAL! ${player.firstName} ${player.lastName} kicks truly!`);
    } else {
      playerStats.behinds++;
      teamStats.behinds++;
      
      this.addEvent('behind', player.firstName + ' ' + player.lastName, possession, quarter, minute, 
        `Behind. ${player.firstName} ${player.lastName} just misses`);
    }
  }

  private simulateRuckContest(player: Player, playerStats: PlayerMatchStats, teamStats: TeamMatchStats, quarter: number, minute: number, possession: 'home' | 'away'): void {
    // Ruck success based on height, strength, and experience
    const success = Math.random() < ((player.height + player.strength) / 300);
    if (success) {
      playerStats.hitouts++;
      teamStats.hitouts++;
      
      this.addEvent('tackle', player.firstName + ' ' + player.lastName, possession, quarter, minute, 
        `${player.firstName} ${player.lastName} wins the ruck contest`);
    }
  }

  private calculateFantasyScore(playerStats: PlayerMatchStats): number {
    // AFL Fantasy scoring system
    return (
      playerStats.goals * 6 +
      playerStats.behinds * 1 +
      playerStats.kicks * 3 +
      playerStats.handballs * 2 +
      playerStats.marks * 3 +
      playerStats.tackles * 4 +
      playerStats.hitouts * 1
    );
  }

  private addEvent(type: MatchEvent['type'], player: string, team: 'home' | 'away', quarter: number, minute: number, description: string): void {
    this.events.push({
      type,
      player,
      team,
      quarter,
      minute,
      description
    });
  }

  private calculatePlayerRating(playerStats: PlayerMatchStats): number {
    // Calculate a 0-10 rating based on performance
    let rating = 5.0; // Base rating

    // Goals heavily influence rating
    rating += playerStats.goals * 0.8;
    
    // Disposals contribution (scaled)
    rating += Math.min(2.0, playerStats.disposals * 0.05);
    
    // Marks contribution
    rating += Math.min(1.5, playerStats.marks * 0.15);
    
    // Tackles contribution
    rating += Math.min(1.5, playerStats.tackles * 0.2);
    
    // Fantasy score influence (scaled down)
    rating += Math.min(1.0, playerStats.fantasy * 0.01);

    // Ensure rating is between 0 and 10
    return Math.max(0, Math.min(10, rating));
  }

  private calculateBrownlowVotes(homeStats: TeamMatchStats, awayStats: TeamMatchStats): {
    threeVotes: PlayerMatchStats;
    twoVotes: PlayerMatchStats;
    oneVotes: PlayerMatchStats;
  } {
    // Combine all players and sort by rating
    const allPlayers = [...homeStats.players, ...awayStats.players];
    allPlayers.sort((a, b) => b.rating - a.rating);

    // Assign votes (must be from different teams for 3-2-1)
    const threeVotes = allPlayers[0];
    threeVotes.brownlowVotes = 3;

    // Find second best from different team if possible
    let twoVotes = allPlayers[1];
    let oneVotes = allPlayers[2];

    // Check if we need to adjust for team diversity
    const teams = [
      homeStats.players.some(p => p.playerId === threeVotes.playerId) ? 'home' : 'away'
    ];

    for (let i = 1; i < allPlayers.length; i++) {
      const player = allPlayers[i];
      const team = homeStats.players.some(p => p.playerId === player.playerId) ? 'home' : 'away';
      
      if (!teams.includes(team)) {
        if (!twoVotes.brownlowVotes) {
          twoVotes = player;
          twoVotes.brownlowVotes = 2;
          teams.push(team);
        } else if (!oneVotes.brownlowVotes) {
          oneVotes = player;
          oneVotes.brownlowVotes = 1;
          break;
        }
      }
    }

    return { threeVotes, twoVotes, oneVotes };
  }

  private determineBestOnGround(homeStats: TeamMatchStats, awayStats: TeamMatchStats): PlayerMatchStats {
    const allPlayers = [...homeStats.players, ...awayStats.players];
    const bestPlayer = allPlayers.reduce((best, current) => 
      current.rating > best.rating ? current : best
    );
    bestPlayer.bestOnGround = true;
    return bestPlayer;
  }
}