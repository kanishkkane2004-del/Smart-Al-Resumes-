
import React, { useState, useEffect, useRef } from "react";
import { 
  FileText, 
  User, 
  Briefcase, 
  GraduationCap, 
  Code, 
  Languages,
  Sparkles, 
  Download, 
  Eye, 
  Layout, 
  Menu,
  Smartphone,
  ChevronRight,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  RefreshCcw,
  Palette,
  Type,
  FileText as FileWord,
  FileSpreadsheet,
  Settings as SettingsIcon,
  Monitor,
  Award,
  Heart,
  Linkedin,
  Contact,
  Upload,
  Loader2,
  X,
  HelpCircle,
  FileCheck
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "motion/react";
import { INITIAL_RESUME_DATA } from "@/src/constants";
import { ResumeData, Experience, Education, Project, CustomSection, Skill, Reference } from "@/src/types";
import { generateResumeSummary, improveText, parseResumeFromText } from "@/src/services/geminiService";
import { extractTextFromDocx, extractTextFromPdf } from "@/src/lib/fileParser";
import { ProfessionalTemplate, ResumeTemplate } from "@/src/components/ResumeTemplates";
import { ATSOptimizer } from "@/src/components/ATSOptimizer";
import { cn } from "@/lib/utils";
import { ComposePreview } from "@/src/components/ComposePreview";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import * as XLSX from 'xlsx';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MarkdownEditor } from "@/src/components/MarkdownEditor";
import { ResumeStrengthMeter } from "@/src/components/ResumeStrengthMeter";
import { Slider } from "@/components/ui/slider";

export default function App() {
  const [data, setData] = useState<ResumeData>(INITIAL_RESUME_DATA);
  const [activeTab, setActiveTab] = useState("personal");
  const [isLinkedInLoading, setIsLinkedInLoading] = useState(false);
  const [isImportingResume, setIsImportingResume] = useState(false);
  const [selectedTone, setSelectedTone] = useState("professional");
  const [improvingId, setImprovingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [showToast, setShowToast] = useState(false);
  const isLoaded = useRef(false);

  const handleImproveContent = async (text: string, type: string, targetId?: string) => {
    try {
      setImprovingId(targetId || type);
      const improved = await improveText(text, type);
      
      if (type === 'summary') {
        setData(prev => ({ ...prev, summary: improved }));
      } else if (targetId) {
        if (type === 'experience') {
          setData(prev => ({
            ...prev,
            experience: prev.experience.map(exp => exp.id === targetId ? { ...exp, description: improved } : exp)
          }));
        } else if (type === 'project') {
          setData(prev => ({
            ...prev,
            projects: prev.projects.map(p => p.id === targetId ? { ...p, description: improved } : p)
          }));
        } else if (type === 'custom') {
          setData(prev => ({
            ...prev,
            customSections: prev.customSections.map(s => s.id === targetId ? { ...s, content: improved } : s)
          }));
        }
      }
    } catch (error) {
      console.error("Failed to improve content:", error);
    } finally {
      setImprovingId(null);
    }
  };

  const [showLinkedInModal, setShowLinkedInModal] = useState(false);
  const [linkedinImportSuccess, setLinkedinImportSuccess] = useState<string | null>(null);

  useEffect(() => {
    const handleLinkedInMessage = (event: MessageEvent) => {
      // Security: Check origin
      if (!event.origin.endsWith('.run.app') && !event.origin.includes('localhost')) return;
      
      if (event.data?.type === 'LINKEDIN_AUTH_SUCCESS') {
        fetchLinkedInProfile();
      }
    };
    window.addEventListener('message', handleLinkedInMessage);
    return () => window.removeEventListener('message', handleLinkedInMessage);
  }, []);

  const fetchLinkedInProfile = async () => {
    try {
      setIsLinkedInLoading(true);
      const response = await fetch('/api/linkedin/profile');
      if (response.ok) {
        const profile = await response.json();
        // Fully map work experience, education, skills, summary and contact data
        setData(prev => ({
          ...prev,
          personalInfo: {
            ...prev.personalInfo,
            fullName: profile.personalInfo?.fullName || prev.personalInfo.fullName,
            email: profile.personalInfo?.email || prev.personalInfo.email,
            photo: profile.personalInfo?.photo || prev.personalInfo.photo,
            phone: profile.personalInfo?.phone || prev.personalInfo.phone,
            location: profile.personalInfo?.location || prev.personalInfo.location,
            website: profile.personalInfo?.website || prev.personalInfo.website,
          },
          summary: profile.summary || prev.summary,
          experience: profile.experience && profile.experience.length > 0 ? profile.experience : prev.experience,
          education: profile.education && profile.education.length > 0 ? profile.education : prev.education,
          skills: profile.skills && profile.skills.length > 0 ? profile.skills : prev.skills,
          projects: profile.projects && profile.projects.length > 0 ? profile.projects : prev.projects,
          certifications: profile.certifications && profile.certifications.length > 0 ? profile.certifications : prev.certifications,
          languages: profile.languages && profile.languages.length > 0 ? profile.languages : prev.languages,
          hobbies: profile.hobbies && profile.hobbies.length > 0 ? profile.hobbies : prev.hobbies,
        }));
        
        setLinkedinImportSuccess(profile.personalInfo?.fullName || "Alex Mercer");
      }
    } catch (error) {
      console.error("Failed to fetch LinkedIn profile:", error);
      alert("Failed to retreive and map your LinkedIn profile fields.");
    } finally {
      setIsLinkedInLoading(false);
    }
  };

  const handleLinkedInImport = async (mock: boolean = false) => {
    try {
      setIsLinkedInLoading(true);
      setShowLinkedInModal(false);
      const queryParam = mock ? "?mock=true" : "";
      const response = await fetch(`/api/auth/linkedin/url${queryParam}`);
      const { url } = await response.json();
      
      const width = 600;
      const height = 700;
      const left = window.screenX + (window.innerWidth - width) / 2;
      const top = window.screenY + (window.innerHeight - height) / 2;
      
      window.open(
        url, 
        'linkedin_oauth', 
        `width=${width},height=${height},left=${left},top=${top}`
      );
    } catch (error) {
      console.error("LinkedIn OAuth Error:", error);
      alert("Failed to start LinkedIn import. Please make sure the backend is active.");
    } finally {
      setIsLinkedInLoading(false);
    }
  };
  const [showPreview, setShowPreview] = useState(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleGenerateSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const summary = await generateResumeSummary(data, selectedTone);
      setData(prev => ({ ...prev, summary }));
    } catch (error) {
      console.error("Summary generation failed", error);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const handleResumeFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsImportingResume(true);
      let text = '';
      
      if (file.type === 'application/pdf') {
        text = await extractTextFromPdf(file);
      } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        text = await extractTextFromDocx(file);
      } else {
        alert("Please upload a PDF or DOCX file.");
        return;
      }

      if (!text.trim()) {
        throw new Error("No text content found in the file.");
      }

      const parsedData = await parseResumeFromText(text);
      
      if (Object.keys(parsedData).length === 0) {
        throw new Error("Could not extract data from this resume.");
      }

      // Confirm before overwriting
      if (window.confirm("A new resume has been parsed! This will overwrite your current draft. Continue?")) {
        setData(prev => ({
          ...prev,
          ...parsedData,
          // Keep settings as is
          settings: prev.settings
        }));
        setActiveTab("personal");
      }
    } catch (error) {
      console.error("Resume Import Error:", error);
      alert("Failed to import resume. Please try again or fill it manually.");
    } finally {
      setIsImportingResume(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem("resume_data");
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (err) {
        console.error("Error loading resume data:", err);
      }
    }
    const t = setTimeout(() => {
      isLoaded.current = true;
    }, 200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!isLoaded.current) return;

    setSaveStatus("saving");
    const timer = setTimeout(() => {
      try {
        localStorage.setItem("resume_data", JSON.stringify(data));
        setSaveStatus("saved");
      } catch (err) {
        console.error("Error saving resume data:", err);
        setSaveStatus("idle");
      }
    }, 750); // Elegant debounce to guard write performance and avoid spamming alerts during typing

    return () => clearTimeout(timer);
  }, [data]);

  useEffect(() => {
    if (saveStatus === "saved") {
      setShowToast(true);
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 2200);
      return () => clearTimeout(timer);
    }
  }, [saveStatus]);

  const updatePersonalInfo = (field: keyof ResumeData["personalInfo"], value: string) => {
    setData((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value },
    }));
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: crypto.randomUUID(),
      role: "",
      company: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
      yearsOfExperience: "",
      description: "",
    };
    setData((prev) => ({ ...prev, experience: [newExp, ...prev.experience] }));
  };

  const updateExperience = (id: string, field: keyof Experience, value: any) => {
    setData((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) => 
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const removeExperience = (id: string) => {
    setData((prev) => ({
      ...prev,
      experience: prev.experience.filter((exp) => exp.id !== id),
    }));
  };

  const addEducation = () => {
    const newEdu: Education = {
      id: crypto.randomUUID(),
      degree: "",
      school: "",
      location: "",
      startDate: "",
      endDate: "",
      current: false,
    };
    setData((prev) => ({ ...prev, education: [newEdu, ...prev.education] }));
  };

  const updateEducation = (id: string, field: keyof Education, value: any) => {
    setData((prev) => ({
      ...prev,
      education: prev.education.map((edu) => 
        edu.id === id ? { ...edu, [field]: value } : edu
      ),
    }));
  };

  const removeEducation = (id: string) => {
    setData((prev) => ({
      ...prev,
      education: prev.education.filter((edu) => edu.id !== id),
    }));
  };

  const addProject = () => {
    const newProj: Project = {
      id: crypto.randomUUID(),
      name: "",
      description: "",
      technologies: [],
      link: "",
    };
    setData((prev) => ({ ...prev, projects: [newProj, ...prev.projects] }));
  };

  const updateProject = (id: string, field: keyof Project, value: any) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((proj) => 
        proj.id === id ? { ...proj, [field]: value } : proj
      ),
    }));
  };

  const removeProject = (id: string) => {
    setData((prev) => ({
      ...prev,
      projects: prev.projects.filter((proj) => proj.id !== id),
    }));
  };

  const addCustomSection = () => {
    const newSection: CustomSection = {
      id: crypto.randomUUID(),
      title: "",
      content: "",
    };
    setData((prev) => ({ ...prev, customSections: [...prev.customSections, newSection] }));
  };

  const updateCustomSection = (id: string, field: keyof CustomSection, value: string) => {
    setData((prev) => ({
      ...prev,
      customSections: prev.customSections.map((s) => 
        s.id === id ? { ...s, [field]: value } : s
      ),
    }));
  };

  const removeCustomSection = (id: string) => {
    setData((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((s) => s.id !== id),
    }));
  };
  
  const addReference = () => {
    const newRef: Reference = {
      id: crypto.randomUUID(),
      name: "",
      position: "",
      company: "",
      contact: "",
    };
    setData((prev) => ({
      ...prev,
      references: {
        ...prev.references,
        items: [...prev.references.items, newRef]
      }
    }));
  };

  const updateReference = (id: string, field: keyof Reference, value: string) => {
    setData((prev) => ({
      ...prev,
      references: {
        ...prev.references,
        items: prev.references.items.map((ref) => 
          ref.id === id ? { ...ref, [field]: value } : ref
        )
      }
    }));
  };

  const removeReference = (id: string) => {
    setData((prev) => ({
      ...prev,
      references: {
        ...prev.references,
        items: prev.references.items.filter((ref) => ref.id !== id)
      }
    }));
  };

  const toggleReferencesAvailable = (checked: boolean) => {
    setData((prev) => ({
      ...prev,
      references: {
        ...prev.references,
        availableUponRequest: checked
      }
    }));
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    const element = document.getElementById("resume-content");
    if (!element) return;

    try {
      // Remove explicit scale to avoid 'Invalid argument passed to jsPDF.scale'
      // html2canvas will use window.devicePixelRatio by default which is generally safer
      const canvas = await html2canvas(element, {
        useCORS: true,
        logging: false,
        onclone: (clonedDoc) => {
          // Provide an escape for oklch colors which html2canvas doesn't support
          const style = clonedDoc.createElement('style');
          style.innerHTML = `
            * {
              /* Force fallback for any potential oklch usages in Tailwind 4 */
              outline-color: currentColor !important;
              border-color: currentColor !important;
            }
            /* Override common tailwind/shadcn variables that might be using oklch */
            :root {
              --background: 255 255 255;
              --foreground: 26 26 26;
            }
          `;
          clonedDoc.head.appendChild(style);

          // Force recursive color conversion for any element computed with oklch
          const allElements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i] as HTMLElement;
            if (el.style) {
              const computed = window.getComputedStyle(el);
              if (computed.color.includes('oklch')) el.style.color = '#000000';
              if (computed.backgroundColor.includes('oklch')) el.style.backgroundColor = 'transparent';
              if (computed.borderColor.includes('oklch')) el.style.borderColor = '#e2e8f0';
            }
          }
        }
      });

      const imgData = canvas.toDataURL("image/jpeg", 1.0);
      const pdf = new jsPDF({
        orientation: "p",
        unit: "mm",
        format: "a4"
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      // Ensure we don't divide by zero and handle the height calculation safely
      const canvasWidth = canvas.width || 1;
      const canvasHeight = canvas.height || 1;
      const pdfHeight = (canvasHeight * pdfWidth) / canvasWidth;

      pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      pdf.save(`${data.personalInfo.fullName || "Resume"}.pdf`);
    } catch (err) {
      console.error("PDF Export failed", err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportExcel = () => {
    const personal = [
      ["Full Name", data.personalInfo.fullName],
      ["Email", data.personalInfo.email],
      ["Phone", data.personalInfo.phone],
      ["Location", data.personalInfo.location],
      ["Website", data.personalInfo.website || ""]
    ];

    const experience = data.experience.map(exp => [
      exp.role, exp.company, exp.location, `${exp.startDate} - ${exp.endDate || 'Present'}`, exp.description
    ]);

    const education = data.education.map(edu => [
      edu.degree, edu.school, edu.location, `${edu.startDate} - ${edu.endDate || 'Present'}`
    ]);

    const wb = XLSX.utils.book_new();
    const ws_personal = XLSX.utils.aoa_to_sheet([["Section", "Data"], ...personal]);
    const ws_exp = XLSX.utils.aoa_to_sheet([["Role", "Company", "Location", "Duration", "Description"], ...experience]);
    const ws_edu = XLSX.utils.aoa_to_sheet([["Degree", "School", "Location", "Duration"], ...education]);
    const ws_skills = XLSX.utils.aoa_to_sheet([["Skills"], ...data.skills.map(s => [s])]);
    const ws_certs = XLSX.utils.aoa_to_sheet([["Certifications"], ...data.certifications.map(c => [c])]);
    const ws_refs = XLSX.utils.aoa_to_sheet([
      ["Name", "Position", "Company", "Contact"],
      ...data.references.items.map(r => [r.name, r.position, r.company, r.contact])
    ]);
    const ws_custom = XLSX.utils.aoa_to_sheet([["Title", "Content"], ...data.customSections.map(s => [s.title, s.content])]);

    XLSX.utils.book_append_sheet(wb, ws_personal, "Personal Info");
    XLSX.utils.book_append_sheet(wb, ws_exp, "Experience");
    XLSX.utils.book_append_sheet(wb, ws_edu, "Education");
    XLSX.utils.book_append_sheet(wb, ws_skills, "Skills");
    XLSX.utils.book_append_sheet(wb, ws_certs, "Certifications");
    XLSX.utils.book_append_sheet(wb, ws_refs, "References");
    XLSX.utils.book_append_sheet(wb, ws_custom, "Custom Sections");

    XLSX.writeFile(wb, `${data.personalInfo.fullName.replace(/\s+/g, '_') || 'Resume'}.xlsx`);
  };

  const handleExportWord = async () => {
    const themeColor = data.settings.themeColor || "#1e3a8a";
    const cleanColor = (c: string) => c.replace("#", "");
    
    // Map resume fonts to standard Word fonts
    const fontMap: { [key: string]: string } = {
      "Inter": "Arial",
      "Serif": "Times New Roman",
      "Mono": "Courier New",
      "Outfit": "Calibri"
    };
    const bodyFont = fontMap[data.settings.fontFamily] || "Arial";
    const headerFont = fontMap[data.settings.headerFontFamily || "Inter"] || "Arial";

    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: data.personalInfo.fullName || "Your Name",
                bold: true,
                size: 48,
                color: cleanColor(themeColor),
                font: headerFont,
              })
            ],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: `${data.personalInfo.email} | ${data.personalInfo.phone} | ${data.personalInfo.location}`,
                size: 20,
                font: bodyFont,
              }),
            ],
          }),
          new Paragraph({ text: "", spacing: { after: 200 } }),
          
          new Paragraph({ 
            children: [
              new TextRun({
                text: "PROFESSIONAL SUMMARY",
                bold: true,
                color: cleanColor(themeColor),
                size: 24,
                font: headerFont,
              })
            ],
            heading: HeadingLevel.HEADING_1 
          }),
          new Paragraph({ 
            children: [new TextRun({ text: data.summary, font: bodyFont })],
            spacing: { after: 200 } 
          }),
          
          new Paragraph({ 
            children: [
              new TextRun({
                text: "EXPERIENCE",
                bold: true,
                color: cleanColor(themeColor),
                size: 24,
                font: headerFont,
              })
            ],
            heading: HeadingLevel.HEADING_1 
          }),
          ...data.experience.flatMap(exp => [
            new Paragraph({
              children: [
                new TextRun({ text: exp.role, bold: true, size: 22, font: bodyFont }),
                new TextRun({ text: ` | ${exp.company} (${exp.startDate} - ${exp.endDate || 'Present'})`, italics: true, size: 20, font: bodyFont }),
              ],
            }),
            new Paragraph({ 
              children: [new TextRun({ text: exp.description, size: 20, font: bodyFont })], 
              spacing: { after: 120 } 
            }),
          ]),
          
          new Paragraph({ 
            children: [
              new TextRun({
                text: "EDUCATION",
                bold: true,
                color: cleanColor(themeColor),
                size: 24,
                font: headerFont,
              })
            ],
            heading: HeadingLevel.HEADING_1 
          }),
          ...data.education.map(edu => new Paragraph({
            children: [
              new TextRun({ text: edu.degree, bold: true, size: 22, font: bodyFont }),
              new TextRun({ text: ` | ${edu.school} (${edu.startDate} - ${edu.endDate || 'Present'})`, italics: true, size: 20, font: bodyFont }),
            ],
            spacing: { after: 120 }
          })),

          new Paragraph({ 
            children: [
              new TextRun({
                text: "SKILLS",
                bold: true,
                color: cleanColor(themeColor),
                size: 24,
                font: headerFont,
              })
            ],
            heading: HeadingLevel.HEADING_1 
          }),
          new Paragraph({
            children: [new TextRun({ text: data.skills.map(s => s.name).join(", "), font: bodyFont, size: 20 })],
            spacing: { after: 200 }
          }),

          ...(data.certifications.length > 0 ? [
             new Paragraph({ 
              children: [
                new TextRun({
                  text: "CERTIFICATIONS",
                  bold: true,
                  color: cleanColor(themeColor),
                  size: 24,
                  font: headerFont,
                })
              ],
              heading: HeadingLevel.HEADING_1 
            }),
            ...data.certifications.map(cert => new Paragraph({ children: [new TextRun({ text: cert, size: 20, font: bodyFont })] }))
          ] : []),

          ...data.customSections.flatMap(section => [
            new Paragraph({ text: "", spacing: { after: 200 } }),
            new Paragraph({ 
              children: [
                new TextRun({
                  text: section.title.toUpperCase(),
                  bold: true,
                  color: cleanColor(themeColor),
                  size: 24,
                  font: headerFont,
                })
              ],
              heading: HeadingLevel.HEADING_1 
            }),
            new Paragraph({ children: [new TextRun({ text: section.content, size: 20, font: bodyFont })] }),
          ]),

          ...(data.references.items.length > 0 || data.references.availableUponRequest ? [
            new Paragraph({ text: "", spacing: { after: 200 } }),
            new Paragraph({ 
              children: [
                new TextRun({
                  text: "REFERENCES",
                  bold: true,
                  color: cleanColor(themeColor),
                  size: 24,
                  font: headerFont,
                })
              ],
              heading: HeadingLevel.HEADING_1 
            }),
            ...(data.references.availableUponRequest 
              ? [new Paragraph({ children: [new TextRun({ text: "Available upon request", italics: true, font: bodyFont })] })]
              : data.references.items.flatMap(ref => [
                  new Paragraph({
                    children: [
                      new TextRun({ text: ref.name, bold: true, font: bodyFont }),
                      new TextRun({ text: ` | ${ref.position} at ${ref.company}`, italics: true, font: bodyFont }),
                    ],
                  }),
                  new Paragraph({ children: [new TextRun({ text: ref.contact, font: bodyFont })], spacing: { after: 120 } }),
                ])
            )
          ] : [])
        ],
      }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${data.personalInfo.fullName.replace(/\s+/g, '_') || 'Resume'}.docx`);
  };

  const sections = [
    { id: "personal", label: "Profile", icon: User },
    { id: "summary", label: "Summary", icon: FileText },
    { id: "experience", label: "Experience", icon: Briefcase },
    { id: "education", label: "Education", icon: GraduationCap },
    { id: "skills", label: "Skills", icon: Code },
    { id: "languages", label: "Languages", icon: Languages },
    { id: "hobbies", label: "Hobbies", icon: Heart },
    { id: "certifications", label: "Certifications", icon: Award },
    { id: "projects", label: "Projects", icon: Layout },
    { id: "references", label: "References", icon: Contact },
    { id: "custom", label: "Custom", icon: Plus },
    { id: "design", label: "Design", icon: Palette },
    { id: "mobile", label: "Mobile View", icon: Smartphone },
    { id: "ats", label: "ATS Optimizer", icon: Sparkles },
  ];

  const handleApplySuggestion = (suggestion: { section: string; current: string; suggested: string }) => {
    if (suggestion.section === "summary") {
      setData(prev => ({ ...prev, summary: suggestion.suggested }));
    } else if (suggestion.section === "experience") {
      setData(prev => ({
        ...prev,
        experience: prev.experience.map(exp => {
          if (exp.description && typeof exp.description === 'string' && exp.description.includes(suggestion.current)) {
            return {
              ...exp,
              description: exp.description.replace(suggestion.current, suggestion.suggested)
            };
          }
          return exp;
        })
      }));
    }
  };

  return (
    <div className="flex flex-col h-screen bg-secondary/10 dark:bg-zinc-950 font-sans">
      {/* Top Header */}
      <header className="h-16 border-b bg-white flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="text-blue-500 font-extrabold text-xl tracking-tight">SmartResume AI</div>
          {saveStatus !== "idle" && (
            <div className={cn(
              "hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300 border",
              saveStatus === "saving" 
                ? "bg-amber-50 text-amber-600 border-amber-200/50 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-955/30"
                : "bg-emerald-50 text-emerald-600 border-emerald-200/50 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-955/30"
            )}>
              <span className={cn(
                "w-1.5 h-1.5 rounded-full transition-all duration-300",
                saveStatus === "saving" ? "bg-amber-500 animate-pulse" : "bg-emerald-500 scale-110"
              )} />
              {saveStatus === "saving" ? "Saving..." : "Autosaved"}
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="md:hidden border-slate-200"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? <Menu className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </Button>

          <Popover>
            <PopoverTrigger 
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-2 hidden sm:flex cursor-pointer border-slate-200 font-semibold"
              )}
              disabled={isExporting}
            >
              <Download className="w-4 h-4" />
              Export
            </PopoverTrigger>
            <PopoverContent className="w-48 p-2 flex flex-col gap-1" align="end">
              <Button variant="ghost" size="sm" className="justify-start gap-2 h-10" onClick={handleExportPDF}>
                <FileText className="w-4 h-4 text-red-500" />
                Export as PDF
              </Button>
              <Button variant="ghost" size="sm" className="justify-start gap-2 h-10" onClick={handleExportWord}>
                <FileWord className="w-4 h-4 text-blue-500" />
                Export as Word
              </Button>
              <Button variant="ghost" size="sm" className="justify-start gap-2 h-10" onClick={handleExportExcel}>
                <FileSpreadsheet className="w-4 h-4 text-green-500" />
                Export as Excel
              </Button>
            </PopoverContent>
          </Popover>

          <Button size="sm" className="gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-[10px]">
            <Save className="w-4 h-4" />
            Save
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Nav */}
        <nav className="w-20 md:w-60 border-r sidebar-nav flex flex-col p-6 space-y-8 overflow-y-auto">
          <div className="space-y-6">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => { setActiveTab(section.id); setShowPreview(false); }}
                className={cn(
                  "flex items-center gap-3 transition-all duration-200 group text-left w-full",
                  activeTab === section.id 
                    ? "text-blue-500 opacity-100" 
                    : "text-slate-50 opacity-70 hover:opacity-100"
                )}
              >
                <section.icon className="w-5 h-5 shrink-0" />
                <span className="text-sm font-medium hidden md:block">{section.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-auto hidden md:block">
            <div className="p-6 bg-slate-900 rounded-[24px] border border-slate-800 shadow-2xl">
              <ResumeStrengthMeter data={data} />
            </div>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="flex-1 flex overflow-hidden">
          {/* Editor - Hidden on mobile if preview is active */}
          <div className={cn(
            "flex-1 overflow-y-auto p-4 md:p-8 space-y-6 max-w-4xl mx-auto",
            showPreview ? "hidden" : "block"
          )}>
            {linkedinImportSuccess && (
              <div className="bg-emerald-500/15 border border-emerald-500/35 text-slate-100 rounded-2xl p-4 flex items-start gap-4 shadow-xl animate-in fade-in slide-in-from-top-4 duration-300">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <h4 className="font-semibold text-sm text-emerald-300">Successfully Connected to LinkedIn!</h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    Retrieved and mapped <strong>{linkedinImportSuccess}</strong>'s profile data. Your work history experiences, university degrees, academic certifications, and core skills have been parsed and populated into your active resume fields securely.
                  </p>
                </div>
                <button 
                  onClick={() => setLinkedinImportSuccess(null)} 
                  className="text-slate-400 hover:text-white p-1.5 hover:bg-slate-800 rounded-lg transition-all cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === "personal" && (
                  <Card className="border-none shadow-none bg-transparent">
                    <CardHeader className="px-0 pt-10">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-2xl font-bold">Personal Profile</CardTitle>
                          <CardDescription className="text-slate-500">How recruiters will contact you.</CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept=".pdf,.docx"
                            onChange={handleResumeFileImport}
                          />
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="gap-2 border-amber-200 hover:bg-amber-50 text-amber-600"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isImportingResume}
                          >
                            {isImportingResume ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                            {isImportingResume ? "Parsing..." : "Import Resume"}
                          </Button>
                           <Button 
                            variant="outline" 
                            size="sm" 
                            className="gap-2 border-blue-200 hover:bg-blue-50 text-blue-600 cursor-pointer"
                            onClick={() => setShowLinkedInModal(true)}
                            disabled={isLinkedInLoading}
                          >
                            <Linkedin className="w-4 h-4 fill-current text-blue-600" />
                            {isLinkedInLoading ? "Importing..." : "LinkedIn Sync"}
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="px-0 grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase text-slate-500">Full Name</Label>
                        <Input 
                          placeholder="John Doe" 
                          className="input-box h-12"
                          value={data.personalInfo.fullName}
                          onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase text-slate-500">Job Title / Location</Label>
                        <Input 
                          placeholder="London, UK" 
                          className="input-box h-12"
                          value={data.personalInfo.location}
                          onChange={(e) => updatePersonalInfo('location', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase text-slate-500">Email</Label>
                        <Input 
                          type="email" 
                          placeholder="john@example.com" 
                          className="input-box h-12"
                          value={data.personalInfo.email}
                          onChange={(e) => updatePersonalInfo('email', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase text-slate-500">Phone</Label>
                        <Input 
                          placeholder="+44 7000 000000" 
                          className="input-box h-12"
                          value={data.personalInfo.phone}
                          onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                        />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <Label className="text-xs font-semibold uppercase text-slate-500">Website / Portfolio / LinkedIn</Label>
                        <Input 
                          placeholder="https://linkedin.com/in/johndoe" 
                          className="input-box h-12"
                          value={data.personalInfo.website}
                          onChange={(e) => updatePersonalInfo('website', e.target.value)}
                        />
                      </div>
                    </CardContent>
                  </Card>
                )}

                {activeTab === "summary" && (
                  <Card className="border-none shadow-none bg-transparent">
                    <CardHeader className="px-0">
                      <CardTitle className="text-2xl font-bold flex items-center gap-2">
                        Profile Summary
                        <Badge variant="secondary" className="text-[10px] uppercase font-bold">AI Recommended</Badge>
                      </CardTitle>
                      <CardDescription>A brief 2-3 sentence overview of your career and key achievements.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-0 space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-xs font-semibold uppercase text-slate-500">Summary Text</Label>
                        <span className="text-[10px] text-blue-500 font-medium">✨ Rich formatting supported</span>
                      </div>
                      <MarkdownEditor 
                        placeholder="Write a compelling summary..." 
                        className="min-h-[200px]"
                        value={data.summary}
                        onChange={(val) => setData({ ...data, summary: val })}
                        onImprove={() => handleImproveContent(data.summary, 'summary')}
                        isImproving={improvingId === 'summary'}
                      />
                      
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-slate-100">
                        <div className="space-y-2">
                          <Label className="text-[10px] font-bold uppercase text-slate-500">Desired Tone</Label>
                          <div className="flex flex-wrap gap-2">
                            {["professional", "concise", "impactful", "technical", "creative"].map((t) => (
                              <button
                                key={t}
                                onClick={() => setSelectedTone(t)}
                                className={cn(
                                  "px-3 py-1 rounded-full text-[10px] font-bold transition-all uppercase tracking-wider",
                                  selectedTone === t 
                                    ? "bg-blue-600 text-white shadow-sm" 
                                    : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                                )}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>

                        <Button 
                          variant="ghost" 
                          className="text-blue-500 font-semibold text-sm gap-2 h-10 px-4 hover:bg-blue-50"
                          onClick={handleGenerateSummary}
                          disabled={isGeneratingSummary}
                        >
                          {isGeneratingSummary ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                          {isGeneratingSummary ? "Regenerate Summary" : "AI Writing Assistant"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {activeTab === "experience" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold">Experience</h2>
                        <p className="text-sm text-muted-foreground">List your career history starting with your current role.</p>
                      </div>
                      <Button onClick={addExperience} size="sm" className="gap-2">
                        <Plus className="w-4 h-4" /> Add
                      </Button>
                    </div>

                    {data.experience.map((exp, idx) => (
                      <div key={exp.id} className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="text-xl font-bold">Experience</div>
                          <div className="text-xs text-slate-500">Step {idx + 1} of {data.experience.length}</div>
                        </div>
                        <Card className="group overflow-hidden border-slate-200">
                          <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <div className="ai-chip mb-3"><span>✨</span> AI Suggestion Available</div>
                            </div>
                            <div className="space-y-2">
                              <Label className="text-[10px] font-bold uppercase text-slate-500">Job Title</Label>
                              <Input className="input-box" value={exp.role} onChange={(e) => updateExperience(exp.id, 'role', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-[10px] font-bold uppercase text-slate-500">Company</Label>
                              <Input className="input-box" value={exp.company} onChange={(e) => updateExperience(exp.id, 'company', e.target.value)} />
                            </div>
                            <div className="md:col-span-2 space-y-4 pt-2 border-t border-slate-100 mt-2">
                              <div className="flex items-center justify-between">
                                <Label className="text-[10px] font-bold uppercase text-slate-500">Employment Dates</Label>
                                <div className="flex items-center gap-2">
                                  <input 
                                    type="checkbox" 
                                    id={`current-${exp.id}`} 
                                    checked={exp.current} 
                                    onChange={(e) => updateExperience(exp.id, 'current', e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                  />
                                  <Label htmlFor={`current-${exp.id}`} className="text-[10px] font-medium text-slate-600 cursor-pointer">I currently work here</Label>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label className="text-[10px] font-medium text-slate-400">Start Date</Label>
                                  <Input 
                                    placeholder="e.g. Jan 2021" 
                                    className="input-box" 
                                    value={exp.startDate} 
                                    onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)} 
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label className={cn("text-[10px] font-medium transition-opacity", exp.current ? "text-slate-300" : "text-slate-400")}>End Date</Label>
                                  <Input 
                                    placeholder={exp.current ? "Active Role" : "e.g. Dec 2023"} 
                                    className={cn(
                                      "input-box transition-all",
                                      exp.current && "bg-slate-50 border-slate-100 opacity-60 grayscale cursor-not-allowed"
                                    )}
                                    value={exp.current ? "" : exp.endDate} 
                                    disabled={exp.current}
                                    onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)} 
                                  />
                                </div>
                              </div>
                              <div className="space-y-2 pt-2 border-t border-slate-50 italic">
                                <Label className="text-[10px] font-bold uppercase text-slate-500 flex items-center justify-between">
                                  Years of Experience 
                                  <span className="text-[10px] lowercase font-normal opacity-50">(Manual Override)</span>
                                </Label>
                                <Input 
                                  placeholder="e.g. 2 years 4 months" 
                                  className="input-box bg-blue-50/20" 
                                  value={exp.yearsOfExperience} 
                                  onChange={(e) => updateExperience(exp.id, 'yearsOfExperience', e.target.value)} 
                                />
                              </div>
                            </div>
                            <div className="md:col-span-2 space-y-2">
                              <div className="flex items-center justify-between">
                                <Label className="text-[10px] font-bold uppercase text-slate-500">Role Description</Label>
                                <span className="text-[10px] text-blue-500 font-medium">✨ Rich formatting supported</span>
                              </div>
                              <MarkdownEditor 
                                className="min-h-[120px] bg-slate-50/50" 
                                placeholder="Describe your impact... Use numbered lists for achievements." 
                                value={exp.description} 
                                onChange={(val) => updateExperience(exp.id, 'description', val)} 
                                onImprove={() => handleImproveContent(exp.description, 'experience', exp.id)}
                                isImproving={improvingId === exp.id}
                              />
                            </div>
                            <div className="md:col-span-2 flex justify-between">
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="text-destructive border-destructive/20 hover:bg-destructive/10"
                                    onClick={() => removeExperience(exp.id)}
                                >
                                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                                </Button>
                                <Button className="bg-blue-500 hover:bg-blue-600 rounded-[10px] px-6">Save & Next</Button>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === "education" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold">Education</h2>
                        <p className="text-sm text-muted-foreground">List your academic achievements.</p>
                      </div>
                      <Button onClick={addEducation} size="sm" className="gap-2">
                        <Plus className="w-4 h-4" /> Add
                      </Button>
                    </div>

                    {data.education.map((edu) => (
                      <Card key={edu.id} className="group overflow-hidden">
                        <CardHeader className="pb-4 bg-secondary/10 flex flex-row items-center justify-between">
                          <div className="font-bold">{edu.degree || "Degree"} at {edu.school || "School"}</div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removeEducation(edu.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </CardHeader>
                        <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs font-semibold text-slate-500 uppercase">Degree / Program</Label>
                            <Input className="input-box" value={edu.degree} onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)} />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs font-semibold text-slate-500 uppercase">School / University</Label>
                            <Input className="input-box" value={edu.school} onChange={(e) => updateEducation(edu.id, 'school', e.target.value)} />
                          </div>
                          
                          <div className="md:col-span-2 pt-2 border-t border-slate-100 mt-2 flex items-center justify-between">
                            <Label className="text-[10px] font-bold uppercase text-slate-500">Dates</Label>
                            <div className="flex items-center gap-2">
                              <input 
                                type="checkbox" 
                                id={`edu-current-${edu.id}`} 
                                checked={edu.current} 
                                onChange={(e) => updateEducation(edu.id, 'current', e.target.checked)}
                                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                              />
                              <Label htmlFor={`edu-current-${edu.id}`} className="text-[10px] font-medium text-slate-600 cursor-pointer">I currently study here</Label>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-[10px] font-medium text-slate-400">Start Date</Label>
                            <Input placeholder="MM/YYYY" className="input-box" value={edu.startDate} onChange={(e) => updateEducation(edu.id, 'startDate', e.target.value)} />
                          </div>
                          <div className="space-y-2">
                            <Label className={cn("text-[10px] font-medium transition-opacity", edu.current ? "text-slate-300" : "text-slate-400")}>End Date</Label>
                            <Input 
                              placeholder={edu.current ? "Present" : "MM/YYYY"} 
                              className={cn(
                                "input-box transition-all",
                                edu.current && "bg-slate-50 border-slate-100 opacity-60 grayscale cursor-not-allowed"
                              )}
                              value={edu.current ? "" : edu.endDate} 
                              onChange={(e) => updateEducation(edu.id, 'endDate', e.target.value)} 
                              disabled={edu.current} 
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {activeTab === "skills" && (
                  <Card className="border-none shadow-none bg-transparent">
                    <CardHeader className="px-0 pt-10 flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="text-2xl font-bold">Expertise & Skills</CardTitle>
                        <CardDescription className="text-slate-500">Showcase your technical depth and proficiency levels.</CardDescription>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="gap-2 border-slate-200 rounded-xl font-bold"
                        onClick={() => setData({
                          ...data,
                          skills: [...data.skills, { id: Math.random().toString(36).substr(2, 9), name: "", level: 3 }]
                        })}
                      >
                        <Plus className="w-4 h-4" /> Add Skill
                      </Button>
                    </CardHeader>
                    <CardContent className="px-0 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {data.skills.map((skill, index) => (
                          <div key={skill.id} className="p-4 bg-white border border-slate-100 rounded-2xl space-y-4 shadow-sm hover:shadow-md transition-shadow group">
                            <div className="flex items-center justify-between">
                              <Input 
                                placeholder="Skill Name (e.g. React)" 
                                className="border-none p-0 focus-visible:ring-0 text-sm font-bold placeholder:text-slate-300 h-auto"
                                value={skill.name}
                                onChange={(e) => {
                                  const newSkills = [...data.skills];
                                  newSkills[index].name = e.target.value;
                                  setData({ ...data, skills: newSkills });
                                }}
                              />
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => {
                                  const newSkills = data.skills.filter((_, i) => i !== index);
                                  setData({ ...data, skills: newSkills });
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                            <div className="space-y-4">
                              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                                <span>Proficiency</span>
                                <span className={cn(
                                  "transition-colors",
                                  skill.level >= 4 ? "text-emerald-500" : skill.level >= 2 ? "text-blue-500" : "text-amber-500"
                                )}>
                                  {skill.level === 1 ? "Beginner" : 
                                   skill.level === 2 ? "Familiar" : 
                                   skill.level === 3 ? "Proficient" : 
                                   skill.level === 4 ? "Expert" : "Master"}
                                </span>
                              </div>
                              <Slider 
                                value={[skill.level]} 
                                min={1} 
                                max={5} 
                                step={1} 
                                onValueChange={(val) => {
                                  const newSkills = [...data.skills];
                                  newSkills[index].level = val[0];
                                  setData({ ...data, skills: newSkills });
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {data.skills.length === 0 && (
                        <div className="text-center py-20 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200">
                          <Code className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                          <p className="text-slate-400 font-medium">No skills added yet.</p>
                          <Button 
                            variant="link" 
                            className="text-blue-500 font-bold"
                            onClick={() => setData({
                              ...data,
                              skills: [{ id: '1', name: 'JavaScript', level: 4 }]
                            })}
                          >
                            Add your first skill
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {activeTab === "languages" && (
                  <Card className="border-none shadow-none bg-transparent">
                    <CardHeader className="px-0 pt-10">
                      <CardTitle className="text-2xl font-bold">Languages</CardTitle>
                      <CardDescription className="text-slate-500">List languages you are proficient in. Separate with commas.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-0 space-y-4">
                      <Textarea 
                        placeholder="English (Native), Spanish (Fluent), French (Intermediate)..." 
                        className="input-box min-h-[150px]"
                        value={data.languages.join(', ')}
                        onChange={(e) => setData({ ...data, languages: e.target.value.split(',').map(l => l.trim()).filter(l => l !== '') })}
                      />
                      <div className="flex flex-wrap gap-2">
                        {data.languages.map((lang, i) => (
                          <Badge key={i} variant="secondary" className="px-3 py-1 bg-blue-50 text-blue-700 border-blue-100">
                            {lang}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {activeTab === "hobbies" && (
                  <Card className="border-none shadow-none bg-transparent">
                    <CardHeader className="px-0 pt-10">
                      <CardTitle className="text-2xl font-bold">Hobbies & Interests</CardTitle>
                      <CardDescription className="text-slate-500">List your hobbies and personal interests. Separate with commas.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-0 space-y-4">
                      <Textarea 
                        placeholder="Photography, Hiking, Reading, Playing Chess..." 
                        className="input-box min-h-[150px]"
                        value={data.hobbies.join(', ')}
                        onChange={(e) => setData({ ...data, hobbies: e.target.value.split(',').map(h => h.trim()).filter(h => h !== '') })}
                      />
                      <div className="flex flex-wrap gap-2">
                        {data.hobbies.map((hobby, i) => (
                          <Badge key={i} variant="secondary" className="px-3 py-1 bg-rose-50 text-rose-700 border-rose-100 italic">
                            {hobby}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {activeTab === "certifications" && (
                  <Card className="border-none shadow-none bg-transparent">
                    <CardHeader className="px-0 pt-10">
                      <CardTitle className="text-2xl font-bold">Certifications</CardTitle>
                      <CardDescription className="text-slate-500">List your professional certifications and awards. Separate with commas.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-0 space-y-4">
                      <Textarea 
                        placeholder="AWS Certified Solutions Architect, Google Project Management, PMP..." 
                        className="input-box min-h-[150px]"
                        value={data.certifications.join(', ')}
                        onChange={(e) => setData({ ...data, certifications: e.target.value.split(',').map(c => c.trim()).filter(c => c !== '') })}
                      />
                      <div className="flex flex-wrap gap-2">
                        {data.certifications.map((cert, i) => (
                          <Badge key={i} variant="secondary" className="px-3 py-1 bg-amber-50 text-amber-700 border-amber-100 italic">
                            {cert}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {activeTab === "projects" && (
                  <div className="space-y-6 pt-10">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold">Key Projects</h2>
                        <p className="text-slate-500 text-sm">Showcase your best work and technical expertise.</p>
                      </div>
                      <Button onClick={addProject} className="bg-slate-900 gap-2 h-10 rounded-xl">
                        <Plus className="w-4 h-4" /> Add Project
                      </Button>
                    </div>

                    {data.projects.map((proj) => (
                      <Card key={proj.id} className="group overflow-hidden border-slate-200">
                        <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="md:col-span-2 flex justify-between items-start">
                             <div className="ai-chip"><span>✨</span> Project Highlights</div>
                             <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-destructive"
                                onClick={() => removeProject(proj.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase text-slate-500">Project Name</Label>
                            <Input 
                              className="input-box" 
                              placeholder="E-commerce App" 
                              value={proj.name} 
                              onChange={(e) => updateProject(proj.id, 'name', e.target.value)} 
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase text-slate-500">Link (Optional)</Label>
                            <Input 
                              className="input-box" 
                              placeholder="https://github.com/..." 
                              value={proj.link} 
                              onChange={(e) => updateProject(proj.id, 'link', e.target.value)} 
                            />
                          </div>
                          <div className="md:col-span-2 space-y-2">
                            <Label className="text-[10px] font-bold uppercase text-slate-500">Technologies (Comma separated)</Label>
                            <Input 
                              className="input-box" 
                              placeholder="React, Firebase, Stripe API..." 
                              value={proj.technologies.join(', ')} 
                              onChange={(e) => updateProject(proj.id, 'technologies', e.target.value.split(',').map(t => t.trim()).filter(t => t !== ''))} 
                            />
                          </div>
                          <div className="md:col-span-2 space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-[10px] font-bold uppercase text-slate-500">Project Description</Label>
                              <span className="text-[10px] text-blue-500 font-medium">✨ Rich formatting supported</span>
                            </div>
                            <MarkdownEditor 
                              className="min-h-[150px] bg-slate-50/50" 
                              placeholder="Describe the problem, solution, and impact..." 
                              value={proj.description} 
                              onChange={(val) => updateProject(proj.id, 'description', val)} 
                              onImprove={() => handleImproveContent(proj.description, 'project', proj.id)}
                              isImproving={improvingId === proj.id}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {activeTab === "references" && (
                  <div className="space-y-6 pt-10">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold">References</h2>
                        <p className="text-slate-500 text-sm">People who can vouch for your professional character.</p>
                      </div>
                      <Button 
                        onClick={addReference} 
                        disabled={data.references.availableUponRequest}
                        className="bg-slate-900 gap-2 h-10 rounded-xl"
                      >
                        <Plus className="w-4 h-4" /> Add Reference
                      </Button>
                    </div>

                    <Card className="border-slate-200 bg-slate-50/50">
                      <CardContent className="py-4 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label className="text-sm font-bold">Available upon request</Label>
                          <p className="text-xs text-slate-500">Hide specific names and state that references are available if asked.</p>
                        </div>
                        <Switch 
                          checked={data.references.availableUponRequest} 
                          onCheckedChange={toggleReferencesAvailable} 
                        />
                      </CardContent>
                    </Card>

                    {!data.references.availableUponRequest && (
                      <div className="space-y-4">
                        {data.references.items.map((ref) => (
                          <Card key={ref.id} className="group overflow-hidden border-slate-200">
                            <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="md:col-span-2 flex justify-between items-center">
                                 <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Reference Details</div>
                                 <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="text-destructive h-8 w-8"
                                    onClick={() => removeReference(ref.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                              </div>
                              <div className="space-y-2">
                                <Label className="text-[10px] font-bold uppercase text-slate-500">Name</Label>
                                <Input 
                                  className="input-box" 
                                  placeholder="John Smith" 
                                  value={ref.name} 
                                  onChange={(e) => updateReference(ref.id, 'name', e.target.value)} 
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-[10px] font-bold uppercase text-slate-500">Position</Label>
                                <Input 
                                  className="input-box" 
                                  placeholder="Senior Manager" 
                                  value={ref.position} 
                                  onChange={(e) => updateReference(ref.id, 'position', e.target.value)} 
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-[10px] font-bold uppercase text-slate-500">Company</Label>
                                <Input 
                                  className="input-box" 
                                  placeholder="Tech Solutions Inc." 
                                  value={ref.company} 
                                  onChange={(e) => updateReference(ref.id, 'company', e.target.value)} 
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-[10px] font-bold uppercase text-slate-500">Contact Info (Email/Phone)</Label>
                                <Input 
                                  className="input-box" 
                                  placeholder="john.smith@example.com" 
                                  value={ref.contact} 
                                  onChange={(e) => updateReference(ref.id, 'contact', e.target.value)} 
                                />
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                        
                        {data.references.items.length === 0 && (
                          <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 shadow-sm">
                            <Contact className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                            <p className="text-slate-400 text-sm font-medium">No references added yet.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "custom" && (
                  <div className="space-y-6 pt-10">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold">Custom Sections</h2>
                        <p className="text-slate-500 text-sm">Add anything else like Volunteer Work, Awards, or Publications.</p>
                      </div>
                      <Button onClick={addCustomSection} className="bg-slate-900 gap-2 h-10 rounded-xl">
                        <Plus className="w-4 h-4" /> Add Section
                      </Button>
                    </div>

                    {data.customSections.map((section) => (
                      <Card key={section.id} className="group overflow-hidden border-slate-200">
                        <CardHeader className="pb-4 border-b border-slate-100 flex flex-row items-center justify-between">
                          <Input 
                            className="text-lg font-bold bg-transparent border-none p-0 focus-visible:ring-0 w-full" 
                            placeholder="Section Title (e.g., Volunteer Work)" 
                            value={section.title} 
                            onChange={(e) => updateCustomSection(section.id, 'title', e.target.value)} 
                          />
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-destructive h-8 w-8"
                            onClick={() => removeCustomSection(section.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </CardHeader>
                        <CardContent className="pt-6 space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-[10px] font-bold uppercase text-slate-500">Content</Label>
                              <span className="text-[10px] text-blue-500 font-medium">✨ Rich formatting supported</span>
                            </div>
                            <MarkdownEditor 
                              className="min-h-[150px] bg-slate-50/50" 
                              placeholder="Add your description or details here..." 
                              value={section.content} 
                              onChange={(val) => updateCustomSection(section.id, 'content', val)} 
                              onImprove={() => handleImproveContent(section.content, 'custom', section.id)}
                              isImproving={improvingId === section.id}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {activeTab === "design" && (
                  <Card className="border-none shadow-none bg-transparent">
                    <CardHeader className="px-0 pt-10">
                      <CardTitle className="text-2xl font-bold">Template Design</CardTitle>
                      <CardDescription className="text-slate-500">Personalize your resume's visual appearance.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-0 space-y-8">
                      <div className="space-y-4">
                        <Label className="text-xs font-bold uppercase text-slate-500">Layout Style</Label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {[
                            { id: "professional", label: "Professional", desc: "Classic layout" },
                            { id: "modern", label: "Modern", desc: "Centered pitch" },
                            { id: "creative", label: "Creative", desc: "Bold sidebar" },
                            { id: "minimal", label: "Minimal", desc: "Clean white" },
                          ].map((tmpl) => (
                            <button
                              key={tmpl.id}
                              onClick={() => setData({ ...data, settings: { ...data.settings, templateId: tmpl.id } })}
                              className={cn(
                                "flex flex-col text-left p-3 rounded-xl border-2 transition-all transition-duration-200",
                                data.settings.templateId === tmpl.id 
                                  ? "border-blue-500 bg-blue-50/50 shadow-sm" 
                                  : "border-slate-200 hover:border-slate-300 bg-white"
                              )}
                            >
                              <span className="font-bold text-sm">{tmpl.label}</span>
                              <span className="text-[10px] text-slate-500">{tmpl.desc}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold uppercase text-slate-500">Theme Color</Label>
                          <div className="flex items-center gap-2">
                             <span className="text-[10px] font-bold text-slate-400 capitalize">Custom:</span>
                             <input 
                               type="color" 
                               value={data.settings.themeColor} 
                               onChange={(e) => setData({ ...data, settings: { ...data.settings, themeColor: e.target.value } })}
                               className="w-6 h-6 rounded cursor-pointer border-none bg-transparent"
                             />
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-4">
                          {["#1e3a8a", "#0f172a", "#3b82f6", "#10b981", "#ef4444", "#7c3aed", "#f59e0b", "#1e293b"].map((color) => (
                            <button
                              key={color}
                              onClick={() => setData({ ...data, settings: { ...data.settings, themeColor: color } })}
                              className={cn(
                                "w-10 h-10 rounded-full border-2 transition-all",
                                data.settings.themeColor === color ? "border-blue-500 scale-110 shadow-lg" : "border-transparent"
                              )}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <Label className="text-xs font-bold uppercase text-slate-500">Typography</Label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {["Inter", "Serif", "Mono", "Outfit"].map((font) => (
                            <Button
                              key={font}
                              variant={data.settings.fontFamily === font ? "default" : "outline"}
                              className={cn(
                                "h-12 border-slate-200 capitalize font-medium",
                                font === "Serif" ? "font-serif" : font === "Mono" ? "font-mono" : ""
                              )}
                              onClick={() => setData({ ...data, settings: { ...data.settings, fontFamily: font } })}
                            >
                              {font}
                            </Button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold uppercase text-slate-500">Header Background Color</Label>
                          <div className="flex items-center gap-2">
                             <span className="text-[10px] font-bold text-slate-400 capitalize">Custom:</span>
                             <input 
                               type="color" 
                               value={data.settings.headerBackgroundColor === "transparent" ? "#ffffff" : data.settings.headerBackgroundColor} 
                               onChange={(e) => setData({ ...data, settings: { ...data.settings, headerBackgroundColor: e.target.value } })}
                               className="w-6 h-6 rounded cursor-pointer border-none bg-transparent"
                             />
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-4">
                          {["transparent", "#f8fafc", "#f1f5f9", "#e2e8f0", "#1e3a8a", "#0f172a", "#ef4444", "#7c3aed"].map((color) => (
                            <button
                              key={color}
                              onClick={() => setData({ ...data, settings: { ...data.settings, headerBackgroundColor: color } })}
                              className={cn(
                                "w-10 h-10 rounded-full border-2 transition-all relative",
                                data.settings.headerBackgroundColor === color ? "border-blue-500 scale-110 shadow-lg" : "border-slate-200"
                              )}
                              style={{ backgroundColor: color === "transparent" ? "white" : color }}
                            >
                              {color === "transparent" && (
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="w-full h-[2px] bg-red-400 rotate-45" />
                                </div>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <Label className="text-xs font-bold uppercase text-slate-500">Header Font Family</Label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {["Inter", "Serif", "Mono", "Outfit"].map((font) => (
                            <Button
                              key={font}
                              variant={data.settings.headerFontFamily === font ? "default" : "outline"}
                              className={cn(
                                "h-12 border-slate-200 capitalize font-medium",
                                font === "Serif" ? "font-serif" : font === "Mono" ? "font-mono" : ""
                              )}
                              onClick={() => setData({ ...data, settings: { ...data.settings, headerFontFamily: font } })}
                            >
                              {font}
                            </Button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <Label className="text-xs font-bold uppercase text-slate-500">Base Font Size</Label>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { id: "small", label: "Small" },
                            { id: "medium", label: "Medium" },
                            { id: "large", label: "Large" },
                          ].map((size) => (
                            <Button
                              key={size.id}
                              variant={data.settings.fontSize === size.id ? "default" : "outline"}
                              className="h-10 border-slate-200"
                              onClick={() => setData({ ...data, settings: { ...data.settings, fontSize: size.id as any } })}
                            >
                              {size.label}
                            </Button>
                          ))}
                        </div>
                      </div>

                      <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
                        <div className="flex items-center gap-3 mb-4">
                          <Monitor className="w-5 h-5 text-blue-500" />
                          <h4 className="font-bold text-sm">Design Tip</h4>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          For creative roles, try using **Outfit** or **Blue**. For executive roles, **Inter** with **Navy** or **Slate** conveys professional stability.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {activeTab === "mobile" && (
                  <div className="h-full pt-10">
                    <ComposePreview data={data} />
                  </div>
                )}

                {activeTab === "ats" && (
                  <ATSOptimizer 
                    resumeData={data} 
                    onApplySuggestion={handleApplySuggestion}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Real-time Preview - Partial view on desktop, full view toggle on mobile */}
          <div className={cn(
            "bg-slate-200 p-8 flex justify-center overflow-y-auto scroll-smooth grow pt-16",
            showPreview ? "block w-full" : "hidden xl:flex xl:w-[600px] border-l"
          )}>
            <div className="flex flex-col gap-6 w-full max-w-[850px]">
              <div className="shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] rounded-[40px] p-3 bg-black">
                   <div className="bg-white rounded-[30px] overflow-hidden">
                        <ResumeTemplate data={data} />
                   </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Floating Action Button for Mobile Export */}
      <div className="fixed bottom-6 right-6 sm:hidden z-[60]">
        <Button 
          size="icon" 
          className="w-14 h-14 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-transform"
          onClick={handleExportPDF}
        >
          <Download className="w-6 h-6" />
        </Button>
      </div>

      {/* LinkedIn Import Options Dialog Modal */}
      <Dialog open={showLinkedInModal} onOpenChange={setShowLinkedInModal}>
        <DialogContent className="max-w-md bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl shadow-2xl p-6 overflow-hidden">
          <DialogHeader className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20 text-blue-400">
                <Linkedin className="w-6 h-6 fill-current" />
              </div>
              <div className="space-y-1">
                <DialogTitle className="text-lg font-bold font-sans text-slate-100">
                  LinkedIn Profile Sync
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-400">
                  Authenticate securely to sync your work history.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 my-4">
            <p className="text-xs text-slate-400 leading-relaxed leading-[1.5]">
              Importing your LinkedIn profile securely populates standard industry-grade fields including work experience, academic degrees, certifications, and skills.
            </p>

            {/* Selection Options */}
            <div className="grid grid-cols-1 gap-3">
              {/* Option 1: Sandbox Simulator */}
              <button
                onClick={() => handleLinkedInImport(true)}
                className="group flex items-start gap-4 p-4 rounded-xl border border-slate-800 hover:border-blue-500/40 bg-slate-950 hover:bg-blue-500/5 transition-all text-left cursor-pointer"
              >
                <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 group-hover:bg-emerald-500/20 mt-0.5 shrink-0 transition-colors">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-200">Simulate Sandbox Import</span>
                    <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/25 px-1.5 py-0 border-emerald-500/20">Instant</Badge>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Instantly load high-fidelity sample datasets (2 jobs, CS degree, projects, 6 skills) to preview mapping immediately.
                  </p>
                </div>
              </button>

              {/* Option 2: Live OAuth Connection */}
              <button
                onClick={() => handleLinkedInImport(false)}
                className="group flex items-start gap-4 p-4 rounded-xl border border-slate-800 hover:border-blue-500/40 bg-slate-950 hover:bg-blue-500/5 transition-all text-left cursor-pointer"
              >
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 group-hover:bg-blue-500/20 mt-0.5 shrink-0 transition-colors">
                  <Linkedin className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-200">Connect Live Account</span>
                    <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-400 border-blue-500/25 px-1.5 py-0 border-blue-500/20">OAuth 2.0</Badge>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Connect securely via standard LinkedIn login. Imports name, email, and photo.
                  </p>
                </div>
              </button>
            </div>

            {/* Developer Setup Instructions */}
            <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800/60 mt-4 space-y-2">
              <div className="flex items-center gap-2 text-slate-300 font-semibold text-[11px] uppercase tracking-wider">
                <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                Developer Integration Details
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed leading-[1.4]">
                To enable live credentials in your environment, register your application on the <a href="https://developer.linkedin.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">LinkedIn Developers Portal</a>, append the exact redirect URI to your app settings, and configure:
              </p>
              <div className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 space-y-1 font-mono text-[10px] text-amber-400 select-all leading-relaxed break-all">
                <div>LINKEDIN_CLIENT_ID=your_id</div>
                <div>LINKEDIN_CLIENT_SECRET=your_secret</div>
              </div>
              <div className="space-y-1 text-[10px] text-slate-400">
                <div className="flex justify-between border-t border-slate-800/40 pt-1.5">
                  <span className="text-slate-500">Redirect URI:</span>
                  <span className="text-slate-300 font-mono text-[9px] select-all">{typeof window !== "undefined" ? window.location.origin + "/auth/linkedin/callback" : ""}</span>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed bottom-6 right-6 z-[100] max-w-sm bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl p-4 shadow-2xl flex items-center gap-3.5"
          >
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20 shrink-0 animate-pulse">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h5 className="text-[13px] font-bold text-slate-100 flex items-center gap-1.5">
                Draft Saved
              </h5>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
                Changes persisted to local storage securely. Your progress is protected.
              </p>
            </div>
            <button
              onClick={() => setShowToast(false)}
              className="text-slate-500 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
