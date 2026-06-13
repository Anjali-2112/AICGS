import json
import os
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="CareerPathAI Backend API",
    description="API for recommending career paths and semestral roadmaps to college students.",
    version="1.0.0"
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In development, allow all. In production, configure specifically.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic schemas
class IntakeRequest(BaseModel):
    major: str
    favorite_subject: str
    hobby: str
    work_environment: str

class CourseItem(BaseModel):
    semester: str
    courses: List[str]

class CertificationItem(BaseModel):
    name: str
    provider: str
    url: str

class RoadmapSchema(BaseModel):
    semesters: List[CourseItem]
    certifications: List[CertificationItem]

class CareerRecommendation(BaseModel):
    id: str
    title: str
    path_type: str
    description: str
    ideal_environment: str
    match_reason: str
    roadmap: RoadmapSchema

class RecommendationResponse(BaseModel):
    direct_path: CareerRecommendation
    pivot_path: CareerRecommendation
    wildcard_path: CareerRecommendation

# Major Normalization Mapping
MAJOR_MAP = {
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
}

# Theme/Domain Keywords to map hobbies & subjects to major disciplines
DOMAIN_KEYWORDS = {
    "Computer Science": ["code", "programming", "computer", "software", "gaming", "game", "tech", "web", "algorithm", "data"],
    "Arts": ["art", "design", "creative", "paint", "draw", "illustration", "visual", "music", "photo", "typography"],
    "Biology": ["science", "biology", "genetics", "health", "nature", "gardening", "plant", "medical", "clinical"],
    "Business": ["business", "finance", "investing", "economics", "management", "marketing", "sales", "product", "strategy"],
    "Psychology": ["psychology", "mind", "human", "behavior", "volunteering", "social", "counseling", "mental", "people"]
}

def load_knowledge_base():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    kb_path = os.path.join(base_dir, "knowledge_base.json")
    try:
        with open(kb_path, "r", encoding="utf-8") as f:
            return json.load(f)
    except FileNotFoundError:
        raise HTTPException(status_code=500, detail=f"Knowledge base file not found at {kb_path}")
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Error parsing knowledge base JSON.")

def normalize_major(major_input: str) -> str:
    cleaned = major_input.strip().lower()
    return MAJOR_MAP.get(cleaned, major_input)

def detect_domains(text: str) -> List[str]:
    """Detects which major disciplines/domains are mentioned in a free text input (hobby or subject)"""
    detected = []
    text_lower = text.lower()
    for domain, keywords in DOMAIN_KEYWORDS.items():
        if any(keyword in text_lower for keyword in keywords):
            detected.append(domain)
    return detected

@app.post("/recommend", response_model=RecommendationResponse)
def get_recommendations(request: IntakeRequest):
    kb = load_knowledge_base()
    careers = kb.get("careers", [])
    
    # 1. Normalize major input
    user_major = normalize_major(request.major)
    
    # Detect domains of interest from hobby and subject
    interest_domains = detect_domains(request.favorite_subject) + detect_domains(request.hobby)
    # Remove duplicates
    interest_domains = list(set(interest_domains))
    
    # 2. Match Direct Path
    # The direct path matches the user's major directly and has path_type = "Direct"
    direct_candidates = [
        c for c in careers 
        if c["path_type"] == "Direct" and user_major in c.get("majors", [])
    ]
    
    # Fallback to any direct career if none matches the major
    if not direct_candidates:
        direct_candidates = [c for c in careers if c["path_type"] == "Direct"]
        
    direct_career = direct_candidates[0]
    
    # 3. Match Pivot Path
    # Combines major + hobby/subject. Find a pivot career aligning with their major
    pivot_candidates = [
        c for c in careers 
        if c["path_type"] == "Pivot" and user_major in c.get("majors", [])
    ]
    
    # Score candidates based on how well they match user's other interests/domains
    best_pivot = None
    if pivot_candidates:
        best_score = -1
        for candidate in pivot_candidates:
            score = 0
            # A pivot career has multiple majors. Find the *other* major(s) than the user's major
            other_majors = [m for m in candidate["majors"] if m != user_major]
            # If the other major overlaps with the user's interest domains, give it high points
            for om in other_majors:
                if om in interest_domains:
                    score += 5
            # Give point if description has keywords
            for keyword in interest_domains:
                if keyword.lower() in candidate["description"].lower():
                    score += 2
                    
            if score > best_score:
                best_score = score
                best_pivot = candidate
    
    # Fallback if no matching pivot found
    if not best_pivot:
        # Just grab any pivot that matches the major
        if pivot_candidates:
            best_pivot = pivot_candidates[0]
        else:
            # Absolute fallback
            all_pivots = [c for c in careers if c["path_type"] == "Pivot"]
            best_pivot = all_pivots[0]
            
    # 4. Match Wildcard Path
    # Based on environment and soft skills, ignoring major (but filtering out direct/pivot ids)
    wildcard_candidates = [
        c for c in careers 
        if c["path_type"] == "Wildcard" 
        and c["id"] != direct_career["id"] 
        and c["id"] != best_pivot["id"]
    ]
    
    best_wildcard = None
    best_w_score = -1
    for candidate in wildcard_candidates:
        score = 0
        # Environment match (very important for wildcard)
        if candidate.get("ideal_environment", "").lower() == request.work_environment.lower():
            score += 10
            
        # Give points if this wildcard is associated with any of their interest domains
        for domain in interest_domains:
            if domain in candidate.get("majors", []):
                score += 3
                
        if score > best_w_score:
            best_w_score = score
            best_wildcard = candidate
            
    if not best_wildcard:
        best_wildcard = wildcard_candidates[0]

    # Helper to build response structures with match explanations
    def build_recommendation(career, path_type):
        if path_type == "Direct":
            reason = f"Matches your major in {user_major} directly, aligning with standard industry paths."
        elif path_type == "Pivot":
            other_majors = [m for m in career["majors"] if m != user_major]
            other_major_str = f" and {other_majors[0]}" if other_majors else ""
            reason = f"Bridges your academic background in {user_major} with your interests in {request.favorite_subject or request.hobby} (connecting to {career['title']})."
        else: # Wildcard
            reason = f"Selected for you because you prefer a {request.work_environment} working environment and have soft skills that match client, communication, and strategy dynamics."
            
        return CareerRecommendation(
            id=career["id"],
            title=career["title"],
            path_type=career["path_type"],
            description=career["description"],
            ideal_environment=career["ideal_environment"],
            match_reason=reason,
            roadmap=RoadmapSchema(
                semesters=[CourseItem(semester=s["semester"], courses=s["courses"]) for s in career["roadmap"]["semesters"]],
                certifications=[CertificationItem(name=c["name"], provider=c["provider"], url=c["url"]) for c in career["roadmap"]["certifications"]]
            )
        )

    return RecommendationResponse(
        direct_path=build_recommendation(direct_career, "Direct"),
        pivot_path=build_recommendation(best_pivot, "Pivot"),
        wildcard_path=build_recommendation(best_wildcard, "Wildcard")
    )

@app.get("/health")
def health_check():
    return {"status": "healthy"}
