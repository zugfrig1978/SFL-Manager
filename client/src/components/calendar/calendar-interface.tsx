import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  Play, 
  Users, 
  BarChart3,
  Gamepad2
} from 'lucide-react';

interface CalendarInterfaceProps {
  fixtures: any[];
  currentRound: number;
  userTeamId?: string;
  teams?: any[];  // Teams data from parent
  onSimulateNext?: () => void;  // Simulate next match handler
  isSimulating?: boolean;  // Loading state for simulate button
}

export function CalendarInterface({ fixtures, currentRound, userTeamId, teams = [], onSimulateNext, isSimulating = false }: CalendarInterfaceProps) {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 3, 1)); // April 2026 - season starts
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  
  // Teams data passed from parent component
  
  const getTeamName = (teamId: string) => {
    const team = (teams as any[]).find(t => t.id === teamId);
    return team ? `${team.location} ${team.nickname}` : 'Unknown Team';
  };

  // Generate calendar days for the current month
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const firstDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    
    const days = [];
    
    // Add previous month's trailing days
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const day = new Date(year, month, -i);
      days.push({ date: day, isCurrentMonth: false });
    }
    
    // Add current month's days
    for (let i = 1; i <= daysInMonth; i++) {
      const day = new Date(year, month, i);
      days.push({ date: day, isCurrentMonth: true });
    }
    
    // Add next month's leading days to complete the grid
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const day = new Date(year, month + 1, i);
      days.push({ date: day, isCurrentMonth: false });
    }
    
    return days;
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const getFixtureForDate = (date: Date) => {
    // Find real fixture for this date
    if (!Array.isArray(fixtures) || fixtures.length === 0 || !userTeamId) {
      return null;
    }
    
    const fixture = fixtures.find((f: any) => {
      if (!f.scheduledDate) return false;
      const fixtureDate = new Date(f.scheduledDate);
      return fixtureDate.toDateString() === date.toDateString();
    });
    
    if (fixture) {
      const isUserTeamHome = fixture.homeTeamId === userTeamId;
      const isUserTeamAway = fixture.awayTeamId === userTeamId;
      
      // Only show fixtures involving the user's team
      if (isUserTeamHome || isUserTeamAway) {
        const opponentTeamId = isUserTeamHome ? fixture.awayTeamId : fixture.homeTeamId;
        return {
          opponent: getTeamName(opponentTeamId),
          isHome: isUserTeamHome,
          round: fixture.round,
          fixture: fixture
        };
      }
    }
    
    return null;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const calendarDays = generateCalendarDays();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="space-y-6">
      <Card className="shadow-lg">
        {/* Calendar Header */}
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="w-5 h-5" />
                <span>Season Calendar</span>
              </CardTitle>
              <Badge className="gradient-primary">
                Round {currentRound} of 22
              </Badge>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth('prev')}
                data-testid="button-prev-month"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-lg font-medium min-w-[140px] text-center">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth('next')}
                data-testid="button-next-month"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {/* Calendar Grid */}
          <div className="space-y-4">
            {/* Days of week header */}
            <div className="grid grid-cols-7 gap-2 mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-sm font-medium text-muted-foreground p-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((day, index) => {
                const fixture = getFixtureForDate(day.date);
                const isDayToday = isToday(day.date);
                
                return (
                  <div
                    key={index}
                    className={`
                      calendar-day min-h-[80px] p-2 border rounded-lg cursor-pointer transition-all
                      ${!day.isCurrentMonth ? 'calendar-day other-month' : ''}
                      ${isDayToday ? 'calendar-day today' : ''}
                      ${fixture ? 'calendar-day match-day' : ''}
                      hover:shadow-md
                    `}
                    data-testid={`calendar-day-${day.date.getDate()}`}
                  >
                    <div className="font-medium text-sm mb-1">
                      {day.date.getDate()}
                    </div>
                    
                    {fixture && (
                      <div className="space-y-1">
                        <Badge 
                          variant={fixture.isHome ? 'default' : 'outline'}
                          className="text-xs px-1 py-0"
                        >
                          {fixture.isHome ? 'HOME' : 'AWAY'}
                        </Badge>
                        <div className="text-xs text-current truncate">
                          vs {fixture.opponent}
                        </div>
                      </div>
                    )}
                    
                    {isDayToday && !fixture && (
                      <Badge variant="secondary" className="text-xs px-1 py-0">
                        Today
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t">
            <Button 
              className="gradient-primary" 
              data-testid="button-simulate-next"
              onClick={onSimulateNext}
              disabled={isSimulating || !onSimulateNext}
            >
              {isSimulating ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
              ) : (
                <Play className="w-4 h-4 mr-2" />
              )}
              {isSimulating ? 'Simulating...' : 'Simulate Next Match'}
            </Button>
            <Button variant="secondary" data-testid="button-team-selection">
              <Users className="w-4 h-4 mr-2" />
              Team Selection
            </Button>
            <Button variant="secondary" data-testid="button-tactics">
              <Gamepad2 className="w-4 h-4 mr-2" />
              Tactics
            </Button>
            <Button variant="secondary" data-testid="button-statistics">
              <BarChart3 className="w-4 h-4 mr-2" />
              Statistics
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Matches Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Next 5 Fixtures</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((round, index) => (
              <div 
                key={index}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                data-testid={`upcoming-fixture-${index}`}
              >
                <div className="flex items-center space-x-4">
                  <div className="text-center min-w-[60px]">
                    <div className="text-sm font-medium">Round {currentRound + index}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(Date.now() + (index * 7 * 24 * 60 * 60 * 1000)).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">Your Team</span>
                    <Badge variant="outline">{index % 2 === 0 ? 'HOME' : 'AWAY'}</Badge>
                    <span className="text-muted-foreground">vs</span>
                    <span className="font-medium">Opposition {index + 1}</span>
                  </div>
                </div>
                <Button size="sm" variant="outline" data-testid={`button-view-fixture-${index}`}>
                  View Details
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
