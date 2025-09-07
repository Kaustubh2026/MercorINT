'use client';

import Image from 'next/image';
import { Briefcase, GraduationCap, MapPin, Plus, Check, DollarSign, ExternalLink, Info } from 'lucide-react';
import type { RankedCandidate } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from './ui/separator';

interface CandidateCardProps {
  candidate: RankedCandidate;
  onToggleTeam: (candidate: RankedCandidate) => void;
  isSelected: boolean;
  isTeamFull: boolean;
  isRanked: boolean;
}

const getScoreColor = (score: number) => {
  if (score >= 85) return 'bg-green-500';
  if (score >= 70) return 'bg-yellow-500';
  return 'bg-red-500';
};

export function CandidateCard({ candidate, onToggleTeam, isSelected, isTeamFull, isRanked }: CandidateCardProps) {
  const salary = candidate.annual_salary_expectation?.['full-time'] ?? 'N/A';

  return (
    <Card className="flex flex-col transition-all hover:shadow-lg hover:-translate-y-1">
      <CardHeader className="flex flex-row items-start gap-4">
         <Avatar className="h-16 w-16 border-2 border-primary/20">
          <AvatarImage src={`https://i.pravatar.cc/150?u=${candidate.email}`} alt={candidate.name} data-ai-hint="person photo"/>
          <AvatarFallback>{candidate.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <CardTitle className="text-lg">{candidate.name}</CardTitle>
          <CardDescription className="flex items-center gap-1 text-sm mt-1">
            <MapPin className="h-4 w-4" /> {candidate.location}
          </CardDescription>
          {isRanked && (
            <div className="mt-2 flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${getScoreColor(candidate.rankingScore)}`} />
              <span className="text-sm font-semibold">AI Score: {candidate.rankingScore}</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="flex flex-wrap gap-2 mb-4">
          {candidate.skills.slice(0, 3).map(skill => (
            <Badge key={skill} variant="secondary">{skill}</Badge>
          ))}
        </div>
        <div className="flex items-center text-sm text-muted-foreground">
          <DollarSign className="h-4 w-4 mr-2"/>
          Salary Expectation: <span className="font-semibold text-foreground ml-1">{salary}</span>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm"><Info className="mr-2 h-4 w-4" />View Profile</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">{candidate.name}</DialogTitle>
              <p className="text-muted-foreground flex items-center gap-2 pt-1"><MapPin size={16}/> {candidate.location}</p>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-3"><Briefcase size={20}/> Work Experience</h3>
                <div className="space-y-4">
                  {candidate.work_experiences.map((exp, i) => (
                    <div key={i}>
                      <p className="font-semibold">{exp.roleName}</p>
                      <p className="text-sm text-muted-foreground">{exp.company}</p>
                    </div>
                  ))}
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-3"><GraduationCap size={20}/> Education</h3>
                 <div className="space-y-4">
                  {candidate.education.degrees.map((edu, i) => (
                    <div key={i}>
                      <p className="font-semibold">{edu.degree} in {edu.subject}</p>
                      <p className="text-sm text-muted-foreground">{edu.school} ({edu.startDate} - {edu.endDate})</p>
                      <p className="text-xs text-muted-foreground">Original: {edu.originalSchool}</p>
                    </div>
                  ))}
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {candidate.skills.map(skill => (
                    <Badge key={skill} variant="default">{skill}</Badge>
                  ))}
                </div>
              </div>
              <Separator />
               <div>
                <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">Additional Info</h3>
                <p><strong>Work Availability:</strong> {candidate.work_availability.join(', ')}</p>
                <p><strong>Salary Expectation (Full-time):</strong> {salary}</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        <Button size="sm" onClick={() => onToggleTeam(candidate)} disabled={!isSelected && isTeamFull} className="bg-accent hover:bg-accent/90">
          {isSelected ? <Check className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
          {isSelected ? 'Selected' : 'Add to Team'}
        </Button>
      </CardFooter>
    </Card>
  );
}
