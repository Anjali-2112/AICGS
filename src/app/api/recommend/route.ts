import { NextRequest } from "next/server";
import knowledgeBase from "./knowledge_base.json";

// Major Normalization Mapping
const MAJOR_MAP: Record<string, string> = {
  "cs": "Computer Science",
  "computer science": "Computer Science",
  "comp sci": "Computer Science",
  "biology": "Biology",
  "bio": "Biology",
  "business": "Business",
  "arts": "Arts",
  "art": "Arts",
  "fine arts": "Arts",
  "psychology": "Psychology",
  "psych": "Psychology"
};

// Theme/Domain Keywords to map hobbies & subjects to major disciplines
const DOMAIN_KEYWORDS: Record<string, string[]> = {
  "Computer Science": ["code", "programming", "computer", "software", "gaming", "game", "tech", "web", "algorithm", "data"],
  "Arts": ["art", "design", "creative", "paint", "draw", "illustration", "visual", "music", "photo", "typography"],
  "Biology": ["science", "biology", "genetics", "health", "nature", "gardening", "plant", "medical", "clinical"],
  "Business": ["business", "finance", "investing", "economics", "management", "marketing", "sales", "product", "strategy"],
  "Psychology": ["psychology", "mind", "human", "behavior", "volunteering", "social", "counseling", "mental", "people"]
};

function normalizeMajor(majorInput: string): string {
  const cleaned = majorInput.trim().toLowerCase();
  return MAJOR_MAP[cleaned] || majorInput;
}

function detectDomains(text: string): string[] {
  const detected: string[] = [];
  const textLower = text.toLowerCase();
  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS)) {
    if (keywords.some(keyword => textLower.includes(keyword))) {
      detected.push(domain);
    }
  }
  return detected;
}

export async function POST(request: NextRequest) {
  try {
    const { major, favorite_subject, hobby, work_environment } = await request.json();

    if (!major || !favorite_subject || !hobby || !work_environment) {
      return Response.json(
        { error: "Missing required fields: major, favorite_subject, hobby, work_environment" },
        { status: 400 }
      );
    }

    const userMajor = normalizeMajor(major);
    const interestDomains = Array.from(new Set([
      ...detectDomains(favorite_subject),
      ...detectDomains(hobby)
    ]));

    const careers = knowledgeBase.careers;

    // 1. Match Direct Path
    let directCandidates = careers.filter(c => 
      c.path_type === "Direct" && c.majors.includes(userMajor)
    );
    if (directCandidates.length === 0) {
      directCandidates = careers.filter(c => c.path_type === "Direct");
    }
    const directCareer = directCandidates[0];

    // 2. Match Pivot Path
    const pivotCandidates = careers.filter(c => 
      c.path_type === "Pivot" && c.majors.includes(userMajor)
    );

    let bestPivot: typeof careers[0] | null = null;
    if (pivotCandidates.length > 0) {
      let bestScore = -1;
      for (const candidate of pivotCandidates) {
        let score = 0;
        const otherMajors = candidate.majors.filter(m => m !== userMajor);
        for (const om of otherMajors) {
          if (interestDomains.includes(om)) {
            score += 5;
          }
        }
        for (const keyword of interestDomains) {
          if (candidate.description.toLowerCase().includes(keyword.toLowerCase())) {
            score += 2;
          }
        }
        if (score > bestScore) {
          bestScore = score;
          bestPivot = candidate;
        }
      }
    }

    if (!bestPivot) {
      if (pivotCandidates.length > 0) {
        bestPivot = pivotCandidates[0];
      } else {
        const allPivots = careers.filter(c => c.path_type === "Pivot");
        bestPivot = allPivots[0];
      }
    }

    // 3. Match Wildcard Path
    const wildcardCandidates = careers.filter(c => 
      c.path_type === "Wildcard" && 
      c.id !== directCareer.id && 
      c.id !== bestPivot!.id
    );

    let bestWildcard: typeof careers[0] | null = null;
    let bestWScore = -1;
    for (const candidate of wildcardCandidates) {
      let score = 0;
      if (candidate.ideal_environment.toLowerCase() === work_environment.toLowerCase()) {
        score += 10;
      }
      for (const domain of interestDomains) {
        if (candidate.majors.includes(domain)) {
          score += 3;
        }
      }
      if (score > bestWScore) {
        bestWScore = score;
        bestWildcard = candidate;
      }
    }

    if (!bestWildcard) {
      bestWildcard = wildcardCandidates[0];
    }

    const buildRecommendation = (career: typeof careers[0], pathType: string) => {
      let reason = "";
      if (pathType === "Direct") {
        reason = `Matches your major in ${userMajor} directly, aligning with standard industry paths.`;
      } else if (pathType === "Pivot") {
        reason = `Bridges your academic background in ${userMajor} with your interests in ${favorite_subject || hobby} (connecting to ${career.title}).`;
      } else {
        reason = `Selected for you because you prefer a ${work_environment} working environment and have soft skills that match client, communication, and strategy dynamics.`;
      }

      return {
        id: career.id,
        title: career.title,
        path_type: career.path_type,
        description: career.description,
        ideal_environment: career.ideal_environment,
        match_reason: reason,
        roadmap: {
          semesters: career.roadmap.semesters.map(s => ({
            semester: s.semester,
            courses: s.courses
          })),
          certifications: career.roadmap.certifications.map(c => ({
            name: c.name,
            provider: c.provider,
            url: c.url
          }))
        }
      };
    };

    return Response.json({
      direct_path: buildRecommendation(directCareer, "Direct"),
      pivot_path: buildRecommendation(bestPivot!, "Pivot"),
      wildcard_path: buildRecommendation(bestWildcard, "Wildcard")
    });

  } catch (error) {
    console.error("Error processing recommendation request:", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
