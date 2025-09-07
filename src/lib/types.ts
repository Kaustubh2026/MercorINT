import type { Candidate as AiCandidate, RankCandidatesOutput } from '@/ai/flows/rank-candidates';

// The AI flow has a comprehensive schema, we can reuse it.
export type Candidate = Omit<AiCandidate, 'annual_salary_expectation' | 'education'> & { 
  id: string,
  annual_salary_expectation?: { 'full-time'?: string },
  education: Omit<AiCandidate['education'], 'degrees'> & {
    degrees: Array<Omit<AiCandidate['education']['degrees'][0], 'gpa'> & { gpa?: string }>
  }
};

// The ranked candidate adds a ranking score.
export type RankedCandidate = RankCandidatesOutput[0] & { id: string };
