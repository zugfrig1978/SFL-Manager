import { useState } from 'react';
import { useGameState } from '@/hooks/use-game-state';
import { TeamCreationForm } from '@/components/team/team-creation-form';
import { Sidebar } from '@/components/navigation/sidebar';
import { MobileNav } from '@/components/navigation/mobile-nav';
import { useToast } from '@/hooks/use-toast';
import { Link } from 'wouter';

// Mock user ID for demo - in real app this would come from auth
const MOCK_USER_ID = 'demo-user-123';

export default function TeamSetup() {
  const { startNewSeason, isCreatingSeason, isGeneratingTeams } = useGameState(MOCK_USER_ID);
  const { toast } = useToast();
  const [step, setStep] = useState<'creation' | 'generating' | 'complete'>('creation');

  const handleTeamCreation = async (teamData: any) => {
    try {
      console.log('Team creation started with data:', teamData);
      setStep('generating');
      
      console.log('Calling startNewSeason...');
      const result = await startNewSeason({
        location: teamData.location,
        nickname: teamData.nickname,
        coach: 'You',
        ground: teamData.ground,
        members: Math.floor(Math.random() * 50000) + 30000, // Random member count
        colors: [teamData.primaryColor, teamData.secondaryColor],
        emoji: teamData.emoji,
        isUserTeam: true,
      });
      console.log('startNewSeason completed with result:', result);

      setStep('complete');
      
      toast({
        title: "Team Created Successfully!",
        description: `Welcome to the ${teamData.location} ${teamData.nickname}!`,
      });

    } catch (error) {
      console.error('Team creation error:', error);
      toast({
        title: "Error Creating Team",
        description: "Failed to create team. Please try again.",
        variant: "destructive",
      });
      setStep('creation');
    }
  };

  const handleBackToMenu = () => {
    // In a real app, this would navigate to the main menu
    window.location.href = '/dashboard';
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
        {/* Header */}
        <header className="bg-card border-b border-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div>
                <h2 className="text-2xl font-bold">Team Setup</h2>
                <p className="text-muted-foreground">Create your SFL franchise</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <div className="text-sm text-muted-foreground">Season 2026</div>
                <div className="text-sm font-medium">Round 1 - Pre-Season</div>
              </div>
            </div>
          </div>
        </header>

        <div className="p-6">
          {step === 'creation' && (
            <TeamCreationForm
              onSubmit={handleTeamCreation}
              onBack={handleBackToMenu}
              isLoading={isCreatingSeason || isGeneratingTeams}
            />
          )}

          {step === 'generating' && (
            <div className="max-w-2xl mx-auto text-center py-16">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
              <h3 className="text-2xl font-bold mb-2">Generating Your Squad</h3>
              <p className="text-muted-foreground mb-4">
                Creating 44 players with unique attributes and portraits...
              </p>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div>• Generating player names and physical attributes</div>
                <div>• Creating modular player portraits</div>
                <div>• Assigning contracts and salary cap compliance</div>
                <div>• Setting up AI opponent teams</div>
                <div>• Preparing season fixtures</div>
              </div>
            </div>
          )}

          {step === 'complete' && (
            <div className="max-w-2xl mx-auto text-center py-16">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-2">Team Created Successfully!</h3>
              <p className="text-muted-foreground mb-6">
                Your SFL franchise is ready. Time to start your management career!
              </p>
              <div className="space-y-3">
                <Link href="/squad">
                  <button className="w-full gradient-primary text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity">
                    View Your Squad
                  </button>
                </Link>
                <Link href="/dashboard">
                  <button className="w-full border border-border px-6 py-3 rounded-lg font-medium hover:bg-muted transition-colors">
                    Go to Dashboard
                  </button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
