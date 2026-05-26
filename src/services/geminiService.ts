import { GoogleGenAI, Type } from "@google/genai";
import { ResumeData, OptimizationResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function optimizeResumeForATS(
  resumeData: ResumeData,
  jobDescription: string
): Promise<OptimizationResult> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `
    You are an expert ATS (Applicant Tracking System) optimizer and professional resume writer.
    Your task is to analyze a user's resume data against a provided job description.
    
    You must identify:
    1. An ATS Score (0-100) based on how well the resume matches the job description.
    2. Analysis: Extract the most frequently mentioned or critical Key Skills, Technologies, and Action Verbs from the job description.
    3. Matching Keywords: Important terms from the job description that ARE in the resume.
    4. Missing Keywords: Crucial terms/verbs from the job description that ARE NOT in the resume. 
       - For each, categorize as 'skill', 'technology', or 'action-verb'.
       - Rate importance as 'high' (deal-breaker) or 'medium' (plus point).
       - Provide a detailed, in-depth explanation (2-3 sentences) of *why* this specific keyword is critical.
       - Provide a 'placementSuggestion' on how to naturally incorporate it into specific sections (Summary, Experience, or Skills).
    5. Improvement Suggestions: Specific, actionable changes to existing bullet points or the summary to better incorporate keywords or show impact. 
       - Record the section, current text, the suggested replacement, the linguistic reason for the change, and the expected impact on the recruiter/ATS.
    
    Be objective and helpful. Focus on action verbs and quantifiable achievements.
  `;

  const prompt = `
    RESUME DATA:
    ${JSON.stringify(resumeData, null, 2)}
    
    JOB DESCRIPTION:
    ${jobDescription}
    
    Analyze the resume against this job description and provide structured optimization feedback.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          atsScore: { type: Type.NUMBER },
          analysis: {
            type: Type.OBJECT,
            properties: {
              keySkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
              actionVerbs: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["keySkills", "technologies", "actionVerbs"]
          },
          matchingKeywords: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          missingKeywords: {
            type: Type.ARRAY,
            items: { 
              type: Type.OBJECT,
              properties: {
                keyword: { type: Type.STRING },
                explanation: { type: Type.STRING, description: "Why this keyword is critical for this role" },
                importance: { type: Type.STRING, enum: ["high", "medium"] },
                category: { type: Type.STRING, enum: ["skill", "technology", "action-verb"] },
                placementSuggestion: { type: Type.STRING, description: "How to incorporate it naturally" }
              },
              required: ["keyword", "explanation", "importance", "category", "placementSuggestion"]
            }
          },
          improvementSuggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                section: { type: Type.STRING },
                current: { type: Type.STRING },
                suggested: { type: Type.STRING },
                reason: { type: Type.STRING },
                impact: { type: Type.STRING, description: "How this improves the resume's effectiveness or recruiter perception" }
              },
              required: ["section", "current", "suggested", "reason", "impact"]
            }
          }
        },
        required: ["atsScore", "matchingKeywords", "missingKeywords", "improvementSuggestions"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  return result as OptimizationResult;
}

export async function generateResumeSummary(
  resumeData: Partial<ResumeData>,
  tone: string = "professional"
): Promise<string> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Generate a compelling professional resume summary for the following profile:
    ${JSON.stringify(resumeData)}
    
    Tone: ${tone}
    Length: 2-3 sentences.
    Focus on key skills and years of experience.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt
  });

  return response.text || "";
}

export async function improveText(text: string, context: string = "resume bullet point"): Promise<string> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    As a professional resume writer, rewrite the following ${context} to be more impactful, using action verbs and quantifying achievements where possible. 
    Keep it concise and professional. Use markdown for any formatting if needed.
    
    Original: ${text}
    
    Revised:
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt
  });

  return response.text?.trim() || text;
}

export async function parseResumeFromText(text: string): Promise<Partial<ResumeData>> {
  const model = "gemini-3.1-pro-preview"; // Using Pro for better extraction
  
  const systemInstruction = `
    You are a world-class resume parser. Your task is to extract structured information from a raw resume text and return it in a specific JSON format.
    
    Return ONLY the JSON object. Do not include any introductory or concluding text.
    
    If a field is not found, leave it empty (empty string, empty array, or null as appropriate).
    Map the data to the following ResumeData structure:
    - personalInfo: { fullName, email, phone, location, website }
    - summary: professional summary string
    - experience: array of { id (generate uuid), role, company, location, startDate, endDate, current (boolean), description }
    - education: array of { id (generate uuid), degree, school, location, startDate, endDate, current (boolean), description }
    - skills: array of { id (generate uuid), name, level (1-5 default 3) }
    - projects: array of { id (generate uuid), name, description, technologies (array of strings), link }
    - certifications: array of strings
    - languages: array of strings
    - hobbies: array of strings
    - references: { items: [], availableUponRequest: false }
  `;

  const prompt = `
    Extract resume data from the following text:
    
    ${text}
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
    }
  });

  try {
    const result = JSON.parse(response.text || "{}");
    return result;
  } catch (error) {
    console.error("Failed to parse resume JSON:", error);
    return {};
  }
}
