import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MASCOT_OPTIONS } from '@/lib/constants';

const teamCreationSchema = z.object({
  location: z.string().min(2, 'Location must be at least 2 characters').max(20, 'Location must be at most 20 characters'),
  nickname: z.string().min(1, 'Please select a mascot'),
  primaryColor: z.string(),
  secondaryColor: z.string(),
});

type TeamCreationForm = z.infer<typeof teamCreationSchema>;

interface TeamCreationFormProps {
  onSubmit: (data: TeamCreationForm & { ground: string; emoji: string }) => void;
  onBack?: () => void;
  isLoading?: boolean;
}

export function TeamCreationForm({ onSubmit, onBack, isLoading }: TeamCreationFormProps) {
  const [selectedMascot, setSelectedMascot] = useState<string>('');

  const form = useForm<TeamCreationForm>({
    resolver: zodResolver(teamCreationSchema),
    mode: 'onChange', // Enable live validation
    defaultValues: {
      location: 'Darwin',
      nickname: '',
      primaryColor: '#1e3c72',
      secondaryColor: '#ffffff',
    },
  });

  const watchedValues = form.watch();
  const selectedMascotData = MASCOT_OPTIONS.find(m => m.value === selectedMascot);

  const handleSubmit = (data: TeamCreationForm) => {
    console.log('Form submitted with data:', data);
    console.log('Selected mascot data:', selectedMascotData);
    console.log('Form errors:', form.formState.errors);
    console.log('Form valid:', form.formState.isValid);
    
    if (selectedMascotData) {
      onSubmit({
        ...data,
        nickname: selectedMascotData.value,
        ground: selectedMascotData.ground,
        emoji: selectedMascotData.emoji,
      });
    }
  };

  // AI Teams preview data
  const aiTeams = [
    { emoji: '🦈', name: 'Amity Island Sharks', coach: 'Chief Brody', ground: 'Amity Beach' },
    { emoji: '⛓️', name: 'Castle Rock Inmates', coach: 'Andy Dufresne', ground: 'Shawshank Field' },
    { emoji: '🤡', name: 'Derry Clowns', coach: 'Georgie Denbrough', ground: 'Float Field' },
    { emoji: '🔬', name: 'Hill Valley Scientists', coach: 'Doc Brown', ground: 'Clock Tower Ground' },
    { emoji: '🎖️', name: 'Hope Veterans', coach: 'John Rambo', ground: 'First Blood Stadium' },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      {/* Step Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-center space-x-4 mb-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
              1
            </div>
            <span className="ml-2 text-sm font-medium">Team Creation</span>
          </div>
          <div className="w-12 h-1 bg-border"></div>
          <div className="flex items-center">
            <div className="w-8 h-8 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-sm font-medium">
              2
            </div>
            <span className="ml-2 text-sm text-muted-foreground">Squad Generation</span>
          </div>
          <div className="w-12 h-1 bg-border"></div>
          <div className="flex items-center">
            <div className="w-8 h-8 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-sm font-medium">
              3
            </div>
            <span className="ml-2 text-sm text-muted-foreground">Season Start</span>
          </div>
        </div>
      </div>

      <Card className="shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl mb-2">Create Your SFL Team</CardTitle>
          <p className="text-muted-foreground">Design your franchise for the inaugural 2026 SFL season</p>
        </CardHeader>

        <CardContent>
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <div className="space-y-6">
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                {/* Team Location */}
                <div>
                  <Label htmlFor="location" className="text-sm font-medium">Team Location</Label>
                  <Input
                    id="location"
                    placeholder="Enter your team's location"
                    {...form.register('location')}
                    className="mt-2"
                    data-testid="input-team-location"
                  />
                  <p className="text-xs text-muted-foreground mt-1">2-20 characters required</p>
                  {form.formState.errors.location && (
                    <p className="text-xs text-destructive mt-1">{form.formState.errors.location.message}</p>
                  )}
                </div>

                {/* Mascot Selection */}
                <div>
                  <Label className="text-sm font-medium">Team Mascot</Label>
                  <Select 
                    value={selectedMascot} 
                    onValueChange={(value) => {
                      setSelectedMascot(value);
                      form.setValue('nickname', value, { shouldValidate: true, shouldDirty: true });
                      form.clearErrors('nickname');
                    }}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-mascot">
                      <SelectValue placeholder="Select a mascot..." />
                    </SelectTrigger>
                    <SelectContent>
                      {MASCOT_OPTIONS.map((mascot) => (
                        <SelectItem key={mascot.value} value={mascot.value}>
                          {mascot.emoji} {mascot.value}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {!selectedMascot && (
                    <p className="text-xs text-destructive mt-1">Please select a mascot</p>
                  )}
                  {form.formState.errors.nickname && (
                    <p className="text-xs text-destructive mt-1">{form.formState.errors.nickname.message}</p>
                  )}
                </div>

                {/* Auto-Generated Ground */}
                <div>
                  <Label className="text-sm font-medium">Home Ground</Label>
                  <Input
                    value={selectedMascotData?.ground || 'Auto-generated based on mascot'}
                    readOnly
                    className="mt-2 bg-muted text-muted-foreground"
                    data-testid="input-home-ground"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Automatically set based on your mascot selection</p>
                </div>

                {/* Team Colors */}
                <div>
                  <Label className="text-sm font-medium">Team Colors</Label>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <Label className="text-xs text-muted-foreground">Primary Color</Label>
                      <Input
                        type="color"
                        {...form.register('primaryColor')}
                        className="h-12 cursor-pointer"
                        data-testid="input-primary-color"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Secondary Color</Label>
                      <Input
                        type="color"
                        {...form.register('secondaryColor')}
                        className="h-12 cursor-pointer"
                        data-testid="input-secondary-color"
                      />
                    </div>
                  </div>
                </div>
              </form>
            </div>

            {/* Preview Section */}
            <div className="space-y-6">
              {/* Team Preview Card */}
              <Card 
                className="gradient-primary p-6 text-white"
                style={{
                  background: `linear-gradient(135deg, ${watchedValues.primaryColor || '#1e3c72'} 0%, ${watchedValues.secondaryColor || '#2a5298'} 100%)`
                }}
              >
                <div className="text-center">
                  <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-3xl mb-4 mx-auto">
                    {selectedMascotData?.emoji || '🦆'}
                  </div>
                  <h4 className="text-2xl font-bold" data-testid="text-team-preview">
                    {watchedValues.location || 'Your Team'} {selectedMascotData?.value || 'Mascot'}
                  </h4>
                  <p className="text-white/80">{selectedMascotData?.ground || 'Your Ground'}</p>
                  <p className="text-sm text-white/60 mt-2">Members: Generating...</p>
                </div>
              </Card>

              {/* AI Teams Preview */}
              <div>
                <h5 className="text-lg font-semibold mb-3">Your Opponents</h5>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {aiTeams.map((team, index) => (
                    <Card key={index} className="p-3 hover:shadow-md transition-shadow">
                      <div className="flex items-center space-x-3">
                        <div className="text-2xl">{team.emoji}</div>
                        <div className="flex-1">
                          <div className="font-medium">{team.name}</div>
                          <div className="text-sm text-muted-foreground">
                            Coach: {team.coach} • {team.ground}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                  
                  <div className="text-center py-2 text-muted-foreground text-sm">
                    <span>+6 more teams</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t">
            {onBack ? (
              <Button 
                variant="ghost" 
                onClick={onBack}
                data-testid="button-back"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Menu
              </Button>
            ) : (
              <div />
            )}
            
            <Button
              type="submit"
              onClick={(e) => {
                console.log('Generate Squad button clicked');
                console.log('Selected mascot:', selectedMascot);
                console.log('Form valid:', form.formState.isValid);
                console.log('Form errors:', form.formState.errors);
                console.log('Is loading:', isLoading);
                form.handleSubmit(handleSubmit)(e);
              }}
              disabled={!selectedMascot || !form.formState.isValid || isLoading}
              className="gradient-primary"
              data-testid="button-generate-squad"
            >
              {isLoading ? 'Generating...' : 'Generate Squad'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
