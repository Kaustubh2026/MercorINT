'use server';

/**
 * @fileOverview Analyzes the diversity of a team based on location, education, and skills.
 *
 * - analyzeTeamDiversity - A function that analyzes the diversity of a candidate pool.
 * - AnalyzeTeamDiversityInput - The input type for the analyzeTeamDiversity function.
 * - AnalyzeTeamDiversityOutput - The return type for the analyzeTeamDiversity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CandidateSchema = z.object({
  name: z.string(),
  email: z.string().email(),
  phone: z.string(),
  location: z.string(),
  submitted_at: z.string(),
  work_availability: z.array(z.string()),
  annual_salary_expectation: z.object({ 'full-time': z.string().optional(), 'part-time': z.string().optional() }).optional(),
  work_experiences: z.array(z.object({
    company: z.string(),
    roleName: z.string(),
  })),
  education: z.object({
    highest_level: z.string(),
    degrees: z.array(z.object({
      degree: z.string(),
      subject: z.string(),
      school: z.string(),
      gpa: z.string().optional(),
      startDate: z.string(),
      endDate: z.string(),
      originalSchool: z.string(),
      isTop50: z.boolean(),
    })),
  }),
  skills: z.array(z.string()),
});

export type Candidate = z.infer<typeof CandidateSchema>;

const AnalyzeTeamDiversityInputSchema = z.object({
  candidates: z.array(CandidateSchema).describe('The list of candidate profiles to analyze.'),
});

export type AnalyzeTeamDiversityInput = z.infer<typeof AnalyzeTeamDiversityInputSchema>;

const AnalyzeTeamDiversityOutputSchema = z.object({
  diversityAnalysis: z.string().describe('An analysis of the team diversity across location, education, and skills.'),
});

export type AnalyzeTeamDiversityOutput = z.infer<typeof AnalyzeTeamDiversityOutputSchema>;

export async function analyzeTeamDiversity(input: AnalyzeTeamDiversityInput): Promise<AnalyzeTeamDiversityOutput> {
  return analyzeTeamDiversityFlow(input);
}

const analyzeTeamDiversityPrompt = ai.definePrompt({
  name: 'analyzeTeamDiversityPrompt',
  input: {schema: AnalyzeTeamDiversityInputSchema},
  output: {schema: AnalyzeTeamDiversityOutputSchema},
  prompt: `You are an expert in diversity and inclusion.

Analyze the diversity of the following team of candidates based on their location, education, and skills.
Provide a summary of the diversity of the team.

Candidates: {{{JSON.stringify(candidates)}}}`,
});

const analyzeTeamDiversityFlow = ai.defineFlow(
  {
    name: 'analyzeTeamDiversityFlow',
    inputSchema: AnalyzeTeamDiversityInputSchema,
    outputSchema: AnalyzeTeamDiversityOutputSchema,
  },
  async input => {
    const {output} = await analyzeTeamDiversityPrompt(input);
    return output!;
  }
);
