'use client';

import * as React from 'react';
import { Loader2, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  analyzeDiversityAction,
  generateRationaleAction,
  rankCandidatesAction,
} from '@/app/actions';
import type { Candidate, RankedCandidate } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CandidateCard } from './candidate-card';
import { TeamSidebar } from './team-sidebar';

interface TeamAssemblerClientProps {
  initialCandidates: Candidate[];
}

const TEAM_SIZE = 5;

export default function TeamAssemblerClient({
  initialCandidates,
}: TeamAssemblerClientProps) {
  const { toast } = useToast();
  const [candidates, setCandidates] = React.useState<RankedCandidate[]>(
    initialCandidates.map(c => ({...c, rankingScore: 0}))
  );
  const [team, setTeam] = React.useState<RankedCandidate[]>([]);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [sortBy, setSortBy] = React.useState('ranking');
  const [isRanked, setIsRanked] = React.useState(false);

  const [isLoadingRank, setIsLoadingRank] = React.useState(false);
  const [isLoadingDiversity, setIsLoadingDiversity] = React.useState(false);
  const [isLoadingRationale, setIsLoadingRationale] = React.useState(false);

  const [diversityAnalysis, setDiversityAnalysis] = React.useState('');
  const [hiringRationale, setHiringRationale] = React.useState('');

  const handleRankCandidates = async () => {
    setIsLoadingRank(true);
    const { rankedCandidates, error } = await rankCandidatesAction(candidates);
    if (error || !rankedCandidates) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error,
      });
    } else {
      setCandidates(rankedCandidates);
      setIsRanked(true);
      toast({
        title: 'Success',
        description: 'Candidates have been ranked by AI.',
      });
    }
    setIsLoadingRank(false);
  };

  const handleAnalyzeDiversity = async () => {
    if (team.length === 0) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please select a team first.' });
      return;
    }
    setIsLoadingDiversity(true);
    setDiversityAnalysis('');
    const { analysis, error } = await analyzeDiversityAction(team);
    if (error || !analysis) {
      toast({ variant: 'destructive', title: 'Error', description: error });
    } else {
      setDiversityAnalysis(analysis.diversityAnalysis);
    }
    setIsLoadingDiversity(false);
  };
  
  const handleGenerateRationale = async () => {
    if (team.length === 0) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please select a team first.' });
      return;
    }
    setIsLoadingRationale(true);
    setHiringRationale('');
    const { rationale, error } = await generateRationaleAction(team);
    if (error || !rationale) {
      toast({ variant: 'destructive', title: 'Error', description: error });
    } else {
      setHiringRationale(rationale.rationale);
    }
    setIsLoadingRationale(false);
  };

  const toggleTeamMember = (candidate: RankedCandidate) => {
    setTeam(prevTeam => {
      const isInTeam = prevTeam.some(member => member.id === candidate.id);
      if (isInTeam) {
        return prevTeam.filter(member => member.id !== candidate.id);
      } else {
        if (prevTeam.length < TEAM_SIZE) {
          return [...prevTeam, candidate];
        } else {
          toast({
            variant: 'destructive',
            title: 'Team is full',
            description: `You can only select ${TEAM_SIZE} members.`,
          });
          return prevTeam;
        }
      }
    });
  };
  
  const getSalary = (c: RankedCandidate) => {
    const salaryStr = c.annual_salary_expectation?.['full-time'] ?? '0';
    return parseInt(salaryStr.replace(/[$,]/g, ''));
  }

  const filteredAndSortedCandidates = React.useMemo(() => {
    const lowerSearchTerm = searchTerm.toLowerCase();
    
    const filtered = candidates.filter(c => 
      c.name.toLowerCase().includes(lowerSearchTerm) ||
      c.location.toLowerCase().includes(lowerSearchTerm) ||
      c.skills.some(s => s.toLowerCase().includes(lowerSearchTerm)) ||
      c.work_experiences.some(w => 
        w.company.toLowerCase().includes(lowerSearchTerm) || 
        w.roleName.toLowerCase().includes(lowerSearchTerm)
      )
    );

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'ranking':
          return (b.rankingScore ?? 0) - (a.rankingScore ?? 0);
        case 'salary-asc':
          return getSalary(a) - getSalary(b);
        case 'salary-desc':
          return getSalary(b) - getSalary(a);
        case 'name-asc':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });
  }, [candidates, searchTerm, sortBy]);

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-8 items-start">
        <div className="lg:col-span-2 xl:col-span-3">
          <div className="bg-card p-4 rounded-lg shadow-sm border mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-center">
              <div className="relative lg:col-span-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search candidates..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-4 items-center justify-start md:justify-end">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-muted-foreground" />
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ranking" disabled={!isRanked}>Ranking Score</SelectItem>
                      <SelectItem value="salary-asc">Salary (Low to High)</SelectItem>
                      <SelectItem value="salary-desc">Salary (High to Low)</SelectItem>
                      <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleRankCandidates} disabled={isLoadingRank} className="bg-primary hover:bg-primary/90">
                  {isLoadingRank ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="mr-2 h-4 w-4" />
                  )}
                  Rank Candidates
                </Button>
              </div>
            </div>
          </div>
          
          {isLoadingRank && !isRanked && (
             <div className="text-center p-8">
                <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">AI is ranking candidates. This may take a moment...</p>
             </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAndSortedCandidates.map(candidate => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                onToggleTeam={toggleTeamMember}
                isSelected={team.some(m => m.id === candidate.id)}
                isTeamFull={team.length >= TEAM_SIZE}
                isRanked={isRanked}
              />
            ))}
          </div>
        </div>
        <div className="lg:col-span-1 xl:col-span-1">
          <TeamSidebar
            team={team}
            onRemoveMember={toggleTeamMember}
            onAnalyzeDiversity={handleAnalyzeDiversity}
            onGenerateRationale={handleGenerateRationale}
            diversityAnalysis={diversityAnalysis}
            hiringRationale={hiringRationale}
            isLoadingDiversity={isLoadingDiversity}
            isLoadingRationale={isLoadingRationale}
            teamSize={TEAM_SIZE}
          />
        </div>
      </div>
    </div>
  );
}
