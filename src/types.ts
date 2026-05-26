
export interface ResumeData {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    website?: string;
    photo?: string;
  };
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
  certifications: string[];
  languages: string[];
  hobbies: string[];
  customSections: CustomSection[];
  references: {
    items: Reference[];
    availableUponRequest: boolean;
  };
  settings: {
    themeColor: string;
    fontFamily: string;
    templateId: string;
    fontSize: "small" | "medium" | "large";
    headerBackgroundColor?: string;
    headerFontFamily?: string;
  };
}

export interface Skill {
  id: string;
  name: string;
  level: number; // 1-5 or 0-100
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  yearsOfExperience?: string;
  description: string;
}

export interface Education {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  link?: string;
}

export interface CustomSection {
  id: string;
  title: string;
  content: string;
}

export interface Reference {
  id: string;
  name: string;
  position: string;
  company: string;
  contact: string;
}

export interface OptimizationResult {
  atsScore: number;
  analysis: {
    keySkills: string[];
    technologies: string[];
    actionVerbs: string[];
  };
  matchingKeywords: string[];
  missingKeywords: {
    keyword: string;
    explanation: string;
    importance: "high" | "medium";
    category: "skill" | "technology" | "action-verb";
    placementSuggestion: string; // suggest where to put it
  }[];
  improvementSuggestions: {
    section: string;
    current: string;
    suggested: string;
    reason: string;
    impact: string;
  }[];
}
