import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Menu, Settings, Clock, Sun, Cloud, CloudRain } from 'lucide-react';
import { useGameState } from '@/hooks/use-game-state';

const MOCK_USER_ID = 'demo-user-123';

interface PageHeaderProps {
  title: React.ReactNode;
  subtitle: string;
  onMenuToggle?: () => void;
  rightContent?: React.ReactNode;
}

export function PageHeader({ title, subtitle, onMenuToggle, rightContent }: PageHeaderProps) {
  const { gameState } = useGameState(MOCK_USER_ID);
  
  // Fetch calendar data (like dashboard does)
  const { data: calendar, isLoading: calendarLoading } = useQuery({
    queryKey: ['/api/game/calendar', gameState.season?.id],
    enabled: !!gameState.season?.id,
  });
  
  // Date formatting function
  const formatGameDate = (date: string | Date) => {
    const gameDate = typeof date === 'string' ? new Date(date) : date;
    return gameDate.toLocaleDateString('en-AU', {
      weekday: 'long',
      year: 'numeric', 
      month: 'long',
      day: 'numeric'
    });
  };
  
  // Extract calendar data with fallbacks (same as dashboard)
  const currentDate = (calendar as any)?.calendar?.currentDate || new Date('2026-04-04');
  const seasonPhase = (calendar as any)?.calendar?.seasonPhase || (gameState.currentRound <= 22 ? 'Regular Season' : 'Finals');
  const weather = (calendar as any)?.calendar?.weather || {
    condition: 'Partly Cloudy',
    temperature: 18,
    wind: 'Light'
  };
  
  // Weather icon selection
  const WeatherIcon = weather.condition?.includes('Rain') ? CloudRain : 
                     weather.condition?.includes('Sun') ? Sun : Cloud;

  return (
    <header className="bg-card border-b border-border p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button 
            className="lg:hidden p-2 text-muted-foreground"
            onClick={onMenuToggle}
            data-testid="button-menu-toggle"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className="text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 md:space-x-4">
          {/* Game Date & Weather - Always visible but responsive */}
          {calendarLoading ? (
            <div className="animate-pulse">
              <div className="h-4 w-20 bg-muted rounded"></div>
            </div>
          ) : (
            <>
              {/* Game Date */}
              <div className="text-right">
                <div className="flex items-center space-x-1 text-xs md:text-sm text-muted-foreground">
                  <Clock className="w-3 h-3 md:w-4 md:h-4" />
                  <span data-testid="header-game-date" className="hidden sm:inline">
                    {formatGameDate(currentDate)}
                  </span>
                  <span data-testid="header-game-date-short" className="sm:hidden">
                    {new Date(currentDate).toLocaleDateString('en-AU', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground mt-1 hidden md:block">
                  {seasonPhase}
                </div>
              </div>
              
              {/* Weather */}
              <div className="text-right">
                <div className="flex items-center space-x-1 text-xs md:text-sm">
                  <WeatherIcon className="w-3 h-3 md:w-4 md:h-4" />
                  <span data-testid="header-weather">{weather.temperature}°C</span>
                </div>
                <div className="text-xs text-muted-foreground mt-1 hidden md:block">
                  {weather.condition}
                </div>
              </div>
            </>
          )}
          
          {/* Season Info */}
          <div className="text-right hidden sm:block">
            <div className="text-xs md:text-sm text-muted-foreground">
              Season {gameState.season?.year || new Date().getFullYear()}
            </div>
            <div className="text-xs md:text-sm font-medium">
              Round {gameState.currentRound} of 22
            </div>
          </div>
          
          {/* Optional page-specific content */}
          {rightContent}
          
          <Button variant="ghost" size="icon" data-testid="button-settings">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}