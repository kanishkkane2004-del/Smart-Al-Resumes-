import { ResumeData } from "./types";

export const INITIAL_RESUME_DATA: ResumeData = {
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
  },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  languages: [],
  hobbies: [],
  customSections: [],
  references: {
    items: [],
    availableUponRequest: false,
  },
  settings: {
    themeColor: "#1e3a8a",
    fontFamily: "Inter",
    templateId: "professional",
    fontSize: "medium",
    headerBackgroundColor: "transparent",
    headerFontFamily: "Inter",
  },
};
