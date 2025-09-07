'use server';

import type { Candidate, RankedCandidate } from '@/lib/types';

// --- Ranking Algorithm ---
function getSkillScore(skills: string[]): number {
  const skillWeights: { [key: string]: number } = {
    // High-demand tech skills
    'machine learning': 10, 'python': 8, 'react': 8, 'typescript': 8, 'aws': 7,
    'system design': 9, 'next.js': 8, 'kubernetes': 9, 'docker': 7, 'go': 7,
    'data analysis': 8, 'tensorflow': 9, 'distributed systems': 10, 'kafka': 8,
    'scalability': 9, 'architecture': 9, 'spring boot': 7, 'microservices': 8,
    // Other valuable skills
    'user experience': 7, 'figma': 6, 'product strategy': 8, 'agile methodologies': 6,
    'market research': 6, 'test automation': 7, 'selenium': 6, 'cypress': 6,
  };
  let score = skills.reduce((acc, skill) => {
    return acc + (skillWeights[skill.toLowerCase()] || 3); // Default 3 points for any skill
  }, 0);
  return Math.min(score, 35); // Cap skill score at 35
}

function getExperienceScore(experiences: Candidate['work_experiences']): number {
  // More experiences suggest more exposure
  const experienceCount = experiences.length;
  if (experienceCount >= 3) return 30;
  if (experienceCount >= 2) return 25;
  if (experienceCount >= 1) return 15;
  return 0;
}

function getEducationScore(education: Candidate['education']): number {
  let score = 0;
  const level = education.highest_level.toLowerCase();
  
  if (level === 'phd') score += 25;
  else if (level === 'master\'s degree' || level === 'mba') score += 20;
  else if (level === 'bachelor\'s degree') score += 15;
  else if (level === 'college diploma' || level === 'diploma') score += 10;

  const hasTop50 = education.degrees.some(d => d.isTop50);
  if (hasTop50) score += 10;
  
  return Math.min(score, 35); // Cap education score at 35
}


export async function rankCandidatesAction(
  candidates: Candidate[]
): Promise<{ rankedCandidates: RankedCandidate[] | null; error?: string }> {
  try {
    if (!candidates || candidates.length === 0) {
      return { rankedCandidates: [] };
    }

    const rankedCandidates: RankedCandidate[] = candidates.map(candidate => {
      const skillScore = getSkillScore(candidate.skills);
      const experienceScore = getExperienceScore(candidate.work_experiences);
      const educationScore = getEducationScore(candidate.education);
      
      const totalScore = skillScore + experienceScore + educationScore;
      
      return {
        ...candidate,
        rankingScore: Math.round(totalScore),
      };
    });

    rankedCandidates.sort((a, b) => b.rankingScore - a.rankingScore);
    return { rankedCandidates };
  } catch (e) {
    console.error('Error ranking candidates:', e);
    return {
      rankedCandidates: null,
      error: 'An error occurred while ranking candidates. Please try again.',
    };
  }
}

// --- Diversity Analysis Algorithm ---
export async function analyzeDiversityAction(
  candidates: Candidate[]
): Promise<{ analysis: { diversityAnalysis: string } | null; error?: string }> {
  try {
    if (!candidates || candidates.length === 0) {
      return { analysis: { diversityAnalysis: 'No candidates to analyze.' } };
    }
    
    const locations = new Set(candidates.map(c => c.location.split(', ')[1])).size;
    const schools = new Set(candidates.flatMap(c => c.education.degrees.map(d => d.school))).size;
    const skills = new Set(candidates.flatMap(c => c.skills)).size;

    let analysis = `### Team Diversity Report:\n\n`;
    analysis += `This team of ${candidates.length} members shows diversity across several key areas:\n\n`;
    analysis += `- **Geographic Diversity:** Members are from **${locations}** different countries/regions, bringing a variety of global perspectives.\n`;
    analysis += `- **Educational Diversity:** The team's educational background spans **${schools}** unique institutions, ranging from top-tier universities to specialized colleges.\n`;
    analysis += `- **Skill Diversity:** There is a broad skill set with **${skills}** unique skills, covering technology, design, and product management.\n\n`;
    analysis += `This blend of backgrounds is a strong foundation for an innovative and well-rounded team.`;

    return { analysis: { diversityAnalysis: analysis } };
  } catch (e) {
    console.error('Error analyzing diversity:', e);
    return {
      analysis: null,
      error: 'An error occurred while analyzing diversity. Please try again.',
    };
  }
}


// --- Rationale Generation Algorithm ---
export async function generateRationaleAction(
  candidateProfiles: Candidate[]
): Promise<{ rationale: { rationale: string } | null; error?: string }> {
  try {
    if (!candidateProfiles || candidateProfiles.length === 0) {
      return { rationale: { rationale: 'No candidates to generate rationale for.' } };
    }

    const locations = new Set(candidateProfiles.map(c => c.location.split(', ')[1])).size;
    const skills = new Set(candidateProfiles.flatMap(c => c.skills));
    
    let rationale = `### Hiring Rationale:\n\n`;
    rationale += `This team of ${candidateProfiles.length} was selected to create a balanced, skilled, and diverse group capable of tackling complex challenges.\n\n`;
    rationale += `**Key strengths of this team include:**\n\n`;
    rationale += `- **Diverse Perspectives:** With members from **${locations}** different countries, the team benefits from a wide range of cultural and professional viewpoints.\n`;
    rationale += `- **Comprehensive Skill Set:** The team collectively possesses a powerful combination of skills including **${Array.from(skills).slice(0, 5).join(', ')}**, and more, ensuring end-to-end project coverage.\n\n`;

    rationale += `**Individual Contributions:**\n\n`;
    candidateProfiles.forEach(c => {
      rationale += `- **${c.name}:** Brings valuable expertise in **${c.skills.slice(0, 2).join(' and ')}**, strengthened by experience at ${c.work_experiences[0]?.company || 'a notable company'}.\n`;
    });

    rationale += `\nWe are confident this team has the right mix of talent and perspective to drive success.`;

    return { rationale: { rationale } };
  } catch (e) {
    console.error('Error generating rationale:', e);
    return {
      rationale: null,
      error: 'An error occurred while generating the hiring rationale. Please try again.',
    };
  }
}
