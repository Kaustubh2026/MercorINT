'use server';

/**
 * @fileOverview Generates a hiring rationale for a selected team of candidates.
 *
 * - generateHiringRationale - A function that generates the hiring rationale.
 * - GenerateHiringRationaleInput - The input type for the generateHiringRationale function.
 * - GenerateHiringRationaleOutput - The return type for the generateHiringRationale function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateHiringRationaleInputSchema = z.object({
  candidateProfiles: z.array(
    z.object({
      name: z.string(),
      email: z.string().email(),
      phone: z.string(),
      location: z.string(),
      work_experiences: z.array(
        z.object({
          company: z.string(),
          roleName: z.string(),
        })
      ),
      education: z.object({
        highest_level: z.string(),
        degrees: z.array(
          z.object({
            degree: z.string(),
            subject: z.string(),
            school: z.string(),
          })
        ),
      }),
      skills: z.array(z.string()),
    })
  ).describe('An array of candidate profiles.'),
});
export type GenerateHiringRationaleInput = z.infer<typeof GenerateHiringRationaleInputSchema>;

const GenerateHiringRationaleOutputSchema = z.object({
  rationale: z.string().describe('A summary explaining why the selected team members were chosen, emphasizing diversity and skills.'),
});
export type GenerateHiringRationaleOutput = z.infer<typeof GenerateHiringRationaleOutputSchema>;

export async function generateHiringRationale(input: GenerateHiringRationaleInput): Promise<GenerateHiringRationaleOutput> {
  return generateHiringRationaleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateHiringRationalePrompt',
  input: {schema: GenerateHiringRationaleInputSchema},
  output: {schema: GenerateHiringRationaleOutputSchema},
  prompt: `You are an expert recruiter who is excellent at summarizing the strengths of a team, with a focus on diversity and skills.

  Given the following candidate profiles, generate a summary explaining why these team members were chosen. Emphasize the diversity of the team (location, education, experience, skills) and the skills that each member brings to the table.

  Candidate Profiles:
  {{#each candidateProfiles}}
  - Name: {{name}}
    Email: {{email}}
    Location: {{location}}
    Work Experience:
      {{#each work_experiences}}
      - {{roleName}} at {{company}}
      {{/each}}
    Education:
      Highest Level: {{education.highest_level}}
      {{#each education.degrees}}
      - {{degree}} in {{subject}} from {{school}}
      {{/each}}
    Skills:
      {{#each skills}}
      - {{this}}
      {{/each}}
  {{/each}}
  `,
});

const generateHiringRationaleFlow = ai.defineFlow(
  {
    name: 'generateHiringRationaleFlow',
    inputSchema: GenerateHiringRationaleInputSchema,
    outputSchema: GenerateHiringRationaleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
