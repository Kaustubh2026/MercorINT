'use server';

import { analyzeTeamDiversity } from '@/ai/flows/analyze-team-diversity';
import type { AnalyzeTeamDiversityOutput } from '@/ai/flows/analyze-team-diversity';
import { generateHiringRationale } from '@/ai/flows/generate-hiring-rationale';
import type { GenerateHiringRationaleOutput } from '@/ai/flows/generate-hiring-rationale';
import { rankCandidates as rankCandidatesFlow } from '@/ai/flows/rank-candidates';
import type { Candidate, RankedCandidate } from '@/lib/types';

export async function rankCandidatesAction(
  candidates: Candidate[]
): Promise<{ rankedCandidates: RankedCandidate[] | null; error?: string }> {
  try {
    if (!candidates || candidates.length === 0) {
      return { rankedCandidates: [] };
    }
    // The AI flow doesn't need the `id` field we added for React keys.
    const candidatesForApi = candidates.map(({ id, ...rest }) => rest);
    const rankedCandidatesFromApi = await rankCandidatesFlow(candidatesForApi);
    
    const rankedCandidatesWithId = rankedCandidatesFromApi.map(rc => {
      const originalCandidate = candidates.find(c => c.email === rc.email);
      return { ...rc, id: originalCandidate!.id };
    });

    rankedCandidatesWithId.sort((a, b) => b.rankingScore - a.rankingScore);
    return { rankedCandidates: rankedCandidatesWithId };
  } catch (e) {
    console.error('Error ranking candidates:', e);
    return {
      rankedCandidates: null,
      error: 'An error occurred while ranking candidates. Please try again.',
    };
  }
}

export async function analyzeDiversityAction(
  candidates: Candidate[]
): Promise<{ analysis: AnalyzeTeamDiversityOutput | null; error?: string }> {
  try {
    if (!candidates || candidates.length === 0) {
      return { analysis: { diversityAnalysis: 'No candidates to analyze.' } };
    }
    const candidatesForApi = candidates.map(({ id, ...rest }) => rest);
    const analysis = await analyzeTeamDiversity({ candidates: candidatesForApi });
    return { analysis };
  } catch (e) {
    console.error('Error analyzing diversity:', e);
    return {
      analysis: null,
      error: 'An error occurred while analyzing diversity. Please try again.',
    };
  }
}

export async function generateRationaleAction(
  candidateProfiles: Candidate[]
): Promise<{ rationale: GenerateHiringRationaleOutput | null; error?: string }> {
  try {
    if (!candidateProfiles || candidateProfiles.length === 0) {
      return { rationale: { rationale: 'No candidates to generate rationale for.' } };
    }
    const candidatesForApi = candidateProfiles.map(({ id, ...rest }) => rest);
    const rationale = await generateHiringRationale({ candidateProfiles: candidatesForApi });
    return { rationale };
  } catch (e) {
    console.error('Error generating rationale:', e);
    return {
      rationale: null,
      error: 'An error occurred while generating the hiring rationale. Please try again.',
    };
  }
}
