'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import type { RankedCandidate } from '@/lib/types';
import { Users, FileText, Sparkles, Loader2, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface TeamSidebarProps {
  team: RankedCandidate[];
  onRemoveMember: (candidate: RankedCandidate) => void;
  onAnalyzeDiversity: () => void;
  onGenerateRationale: () => void;
  diversityAnalysis: string;
  hiringRationale: string;
  isLoadingDiversity: boolean;
  isLoadingRationale: boolean;
  teamSize: number;
}

export function TeamSidebar({
  team,
  onRemoveMember,
  onAnalyzeDiversity,
  onGenerateRationale,
  diversityAnalysis,
  hiringRationale,
  isLoadingDiversity,
  isLoadingRationale,
  teamSize,
}: TeamSidebarProps) {
  const { toast } = useToast();
  const isTeamComplete = team.length === teamSize;

  const handleGenerateRationale = () => {
    if (!isTeamComplete) {
      toast({
        variant: 'destructive',
        title: `Incomplete Team`,
        description: `Please select ${teamSize} members to generate a hiring rationale.`,
      });
      return;
    }
    onGenerateRationale();
  };

  return (
    <div className="sticky top-24 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Your Dream Team</span>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1 mb-4">
            <div className="flex justify-between text-sm font-medium">
              <span>{team.length} / {teamSize} Members</span>
              <span className={`${isTeamComplete ? 'text-green-500' : ''}`}>
                {isTeamComplete ? 'Complete!' : `${teamSize - team.length} more`}
              </span>
            </div>
            <Progress value={(team.length / teamSize) * 100} className="h-2" />
          </div>
          <ScrollArea className="h-64 pr-4">
            <div className="space-y-4">
              {team.map(member => (
                <div key={member.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={`https://i.pravatar.cc/150?u=${member.email}`} data-ai-hint="person avatar"/>
                      <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.location}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onRemoveMember(member)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              {team.length === 0 && (
                <div className="text-center text-muted-foreground py-10">
                  <div>Select candidates to build your team.</div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>AI Copilot</span>
            <Sparkles className="h-5 w-5 text-accent" />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={onAnalyzeDiversity} disabled={isLoadingDiversity || team.length === 0} className="w-full">
            {isLoadingDiversity ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Analyze Team Diversity
          </Button>
          {diversityAnalysis && (
             <Card className="bg-muted/50">
               <CardHeader><CardTitle className="text-base">Diversity Report</CardTitle></CardHeader>
               <CardContent className="prose prose-sm max-w-none text-foreground"><ReactMarkdown>{diversityAnalysis}</ReactMarkdown></CardContent>
             </Card>
          )}

          <Button onClick={handleGenerateRationale} disabled={isLoadingRationale || !isTeamComplete} className="w-full bg-primary hover:bg-primary/90">
             {isLoadingRationale ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
            Generate Hiring Rationale
          </Button>
           {hiringRationale && (
             <Card className="bg-muted/50">
               <CardHeader><CardTitle className="text-base">Hiring Rationale</CardTitle></CardHeader>
               <CardContent className="prose prose-sm max-w-none text-foreground"><ReactMarkdown>{hiringRationale}</ReactMarkdown></CardContent>
             </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
