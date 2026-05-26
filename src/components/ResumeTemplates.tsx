
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { ResumeData, Skill } from '@/src/types';
import { cn } from '@/lib/utils';

interface TemplateProps {
  data: ResumeData;
}

export const ResumeTemplate: React.FC<TemplateProps> = ({ data }) => {
  const { templateId } = data.settings;

  switch (templateId) {
    case 'creative':
      return <CreativeTemplate data={data} />;
    case 'modern':
      return <ModernTemplate data={data} />;
    case 'minimal':
      return <MinimalTemplate data={data} />;
    case 'professional':
    default:
      return <ProfessionalTemplate data={data} />;
  }
};

const getFontSize = (size: string) => {
  switch (size) {
    case 'small': return '11px';
    case 'large': return '14px';
    case 'medium':
    default: return '12.5px';
  }
};

const calculateDuration = (start: string, end: string, isCurrent: boolean) => {
  if (!start) return "";
  
  const parseDate = (dateStr: string) => {
    if (!dateStr || dateStr.toLowerCase() === 'present') return new Date();
    // Try to parse common formats
    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) return date;
    
    // Fallback for formats like "Jan 2021"
    const parts = dateStr.split(" ");
    if (parts.length === 2) {
      return new Date(`${parts[0]} 01, ${parts[1]}`);
    }
    return null;
  };

  const startDate = parseDate(start);
  const endDate = isCurrent ? new Date() : parseDate(end);

  if (!startDate || !endDate) return "";

  let years = endDate.getFullYear() - startDate.getFullYear();
  let months = endDate.getMonth() - startDate.getMonth();

  if (months < 0) {
    years--;
    months += 12;
  }

  // Include the starting month in the calculation
  months += 1;
  if (months >= 12) {
    years++;
    months -= 12;
  }

  const yearStr = years > 0 ? `${years} yr${years > 1 ? 's' : ''}` : "";
  const monthStr = months > 0 ? `${months} mo${months > 1 ? 's' : ''}` : "";

  return [yearStr, monthStr].filter(Boolean).join(" ");
};

export const ProfessionalTemplate: React.FC<TemplateProps> = ({ data }) => {
  const color = data.settings.themeColor || '#1e3a8a';
  const font = data.settings.fontFamily || 'Inter';
  const fontSize = getFontSize(data.settings.fontSize);
  const headerBg = data.settings.headerBackgroundColor || 'transparent';
  const headerFont = data.settings.headerFontFamily || font;

  // Determine if header background is dark
  const isDarkBg = headerBg !== 'transparent' && ['#1e3a8a', '#0f172a', '#ef4444', '#7c3aed'].includes(headerBg);

  return (
    <div 
      className="p-8 bg-white shadow-lg min-h-[1100px] leading-relaxed"
      style={{ fontFamily: font, fontSize }}
      id="resume-content"
    >
      {/* Header */}
      <header 
        className={cn(
          "mb-6 border-b-2 pb-4 transition-all duration-300",
          headerBg !== 'transparent' ? "p-6 rounded-xl shadow-sm" : ""
        )}
        style={{ 
          borderColor: color, 
          backgroundColor: headerBg,
          fontFamily: headerFont
        }}
      >
        <h1 
          className="text-3xl font-bold uppercase tracking-wider mb-1" 
          style={{ color: isDarkBg ? 'white' : color }}
        >
          {data.personalInfo.fullName || "Your Name"}
        </h1>
        <div className={cn("flex flex-wrap gap-x-4 gap-y-1", isDarkBg ? "text-slate-200" : "text-gray-600")}>
          {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
          {data.personalInfo.phone && <span>{data.personalInfo.phone}</span>}
          {data.personalInfo.location && <span>{data.personalInfo.location}</span>}
          {data.personalInfo.website && <span className={cn(isDarkBg ? "text-blue-200 underline" : "text-blue-600 underline")}>{data.personalInfo.website}</span>}
        </div>
      </header>

      <div className="grid grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="col-span-2 space-y-6">
          {/* Summary */}
          {data.summary && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest mb-2 border-l-4 pl-2" style={{ borderLeftColor: color, color }}>
                Professional Summary
              </h2>
              <div className="text-gray-700 text-justify markdown-content">
                <ReactMarkdown>{data.summary}</ReactMarkdown>
              </div>
            </section>
          )}

          {/* Work Experience */}
          {data.experience.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest mb-4 border-l-4 pl-2" style={{ borderLeftColor: color, color }}>
                Work Experience
              </h2>
              <div className="space-y-4">
                {data.experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between font-bold text-gray-800">
                      <span>{exp.role}</span>
                      <div className="text-right">
                        <div>{exp.startDate} - {exp.current ? 'Present' : exp.endDate}</div>
                        <div className="text-[10px] font-normal opacity-60 italic">{exp.yearsOfExperience || calculateDuration(exp.startDate, exp.endDate, exp.current)}</div>
                      </div>
                    </div>
                    <div className="text-gray-600 mb-1">{exp.company}, {exp.location}</div>
                    <div className="text-gray-700 markdown-content">
                       <ReactMarkdown>{exp.description}</ReactMarkdown>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Projects */}
          {data.projects.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest mb-4 border-l-4 pl-2" style={{ borderLeftColor: color, color }}>
                Key Projects
              </h2>
              <div className="space-y-3">
                {data.projects.map((proj) => (
                  <div key={proj.id}>
                    <div className="flex justify-between items-baseline">
                      <div className="font-bold text-gray-800">{proj.name}</div>
                      {proj.link && (
                        <a 
                          href={proj.link.startsWith('http') ? proj.link : `https://${proj.link}`} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="text-[10px] text-blue-600 hover:underline"
                        >
                          View Project
                        </a>
                      )}
                    </div>
                    <p className="text-gray-700">{proj.description}</p>
                    <div className="text-[10px] text-gray-500 mt-1 uppercase">
                      {proj.technologies.join(' • ')}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Custom Sections */}
          {data.customSections.map((section) => (
            <section key={section.id}>
              <h2 className="text-sm font-bold uppercase tracking-widest mb-4 border-l-4 pl-2" style={{ borderLeftColor: color, color }}>
                {section.title || "Custom Section"}
              </h2>
              <div className="text-gray-700 markdown-content italic-support">
                 <ReactMarkdown>{section.content}</ReactMarkdown>
              </div>
            </section>
          ))}

          {/* References */}
          {(data.references.availableUponRequest || data.references.items.length > 0) && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest mb-4 border-l-4 pl-2" style={{ borderLeftColor: color, color }}>
                References
              </h2>
              {data.references.availableUponRequest ? (
                <p className="text-gray-700 italic">References available upon request</p>
              ) : (
                <div className="grid grid-cols-2 gap-6">
                  {data.references.items.map((ref) => (
                    <div key={ref.id}>
                      <div className="font-bold text-gray-800">{ref.name}</div>
                      <div className="text-gray-600 text-[11px]">{ref.position} • {ref.company}</div>
                      <div className="text-gray-500 text-[10px]">{ref.contact}</div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Skills */}
          {data.skills.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest mb-2" style={{ color }}>
                Core Competencies
              </h2>
              <div className="flex flex-wrap gap-2">
                {data.skills.map((skill) => (
                  <div key={skill.id} className="flex flex-col gap-1 bg-gray-100 p-2 rounded w-fit min-w-[80px]">
                    <span className="text-[10px] font-bold text-gray-700">{skill.name}</span>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <div 
                          key={dot} 
                          className={`w-1.5 h-1.5 rounded-full ${dot <= skill.level ? '' : 'bg-gray-300'}`}
                          style={{ backgroundColor: dot <= skill.level ? color : undefined }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          {data.education.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest mb-2" style={{ color }}>
                Education
              </h2>
              <div className="space-y-3">
                {data.education.map((edu) => (
                  <div key={edu.id}>
                    <div className="font-bold text-gray-800">{edu.degree}</div>
                    <div className="text-gray-600 italic leading-tight">{edu.school}</div>
                    <div className="text-gray-500 text-[10px]">{edu.startDate} - {edu.current ? 'Present' : edu.endDate}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Certifications */}
          {data.certifications.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest mb-2" style={{ color }}>
                Certifications
              </h2>
              <ul className="list-disc ml-4 space-y-1 text-gray-700">
                {data.certifications.map((cert, i) => (
                  <li key={i}>{cert}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Languages */}
          {data.languages.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest mb-2" style={{ color }}>
                Languages
              </h2>
              <div className="flex flex-wrap gap-x-3 text-gray-700 font-medium">
                {data.languages.map((lang, i) => (
                  <span key={i}>{lang}</span>
                ))}
              </div>
            </section>
          )}

          {/* Hobbies */}
          {data.hobbies.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-widest mb-2" style={{ color }}>
                Interests & Hobbies
              </h2>
              <div className="flex flex-wrap gap-x-3 text-gray-700 font-medium">
                {data.hobbies.map((hobby, i) => (
                  <span key={i}>{hobby}</span>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export const CreativeTemplate: React.FC<TemplateProps> = ({ data }) => {
  const color = data.settings.themeColor || '#ef4444';
  const font = data.settings.fontFamily || 'Outfit';
  const fontSize = getFontSize(data.settings.fontSize);
  const headerFont = data.settings.headerFontFamily || font;

  return (
    <div 
      className="bg-white shadow-lg min-h-[1100px] leading-relaxed flex border-t-[12px]"
      style={{ fontFamily: font, borderTopColor: color, fontSize }}
      id="resume-content"
    >
      {/* Sidebar - Bold Background */}
      <aside className="w-1/3 p-8 text-white space-y-8" style={{ backgroundColor: color }}>
        <header className="mb-8" style={{ fontFamily: headerFont }}>
          <h1 className="text-3xl font-extrabold uppercase tracking-tighter leading-none mb-4">
            {data.personalInfo.fullName || "Your Name"}
          </h1>
          <div className="space-y-2 opacity-90 text-[11px]">
            {data.personalInfo.email && <div className="break-all">{data.personalInfo.email}</div>}
            {data.personalInfo.phone && <div>{data.personalInfo.phone}</div>}
            {data.personalInfo.location && <div>{data.personalInfo.location}</div>}
          </div>
        </header>

        {/* Skills */}
        {data.skills.length > 0 && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] mb-4 border-b border-white/30 pb-2">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill) => (
                <div key={skill.id} className="bg-white/20 px-2 py-1.5 rounded text-[10px] font-medium backdrop-blur-sm flex items-center gap-2">
                  <span>{skill.name}</span>
                  <div className="w-12 h-1 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white" style={{ width: `${(skill.level / 5) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education */}
        {data.education.length > 0 && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] mb-4 border-b border-white/30 pb-2">Education</h2>
            <div className="space-y-4">
              {data.education.map((edu) => (
                <div key={edu.id}>
                  <div className="font-bold">{edu.degree}</div>
                  <div className="text-[10px] opacity-80 italic">{edu.school}</div>
                  <div className="text-[9px] opacity-60 uppercase">{edu.startDate} - {edu.endDate}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Hobbies */}
        {data.hobbies.length > 0 && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] mb-4 border-b border-white/30 pb-2">Interests</h2>
            <div className="flex flex-wrap gap-2">
              {data.hobbies.map((hobby, i) => (
                <span key={i} className="bg-white/20 px-2 py-1 rounded text-[10px] font-medium backdrop-blur-sm">
                  {hobby}
                </span>
              ))}
            </div>
          </section>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 space-y-8">
        {/* Summary */}
        {data.summary && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] mb-4" style={{ color }}>Profile</h2>
            <div className="text-gray-700 text-sm leading-relaxed markdown-content italic-support">
              <ReactMarkdown>{data.summary}</ReactMarkdown>
            </div>
          </section>
        )}

        {/* Work Experience */}
        {data.experience.length > 0 && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] mb-4" style={{ color }}>Experience</h2>
            <div className="space-y-6">
              {data.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between font-bold text-gray-900 text-sm">
                    <span>{exp.role}</span>
                    <div className="text-right">
                       <div className="font-normal opacity-60 text-xs">{exp.startDate} - {exp.current ? 'Present' : exp.endDate}</div>
                       <div className="text-[9px] font-medium italic opacity-40 uppercase tracking-tighter">{exp.yearsOfExperience || calculateDuration(exp.startDate, exp.endDate, exp.current)}</div>
                    </div>
                  </div>
                  <div className="text-xs font-bold mb-2 uppercase tracking-wide opacity-70" style={{ color }}>{exp.company}</div>
                  <div className="text-gray-700 markdown-content italic-support">
                     <ReactMarkdown>{exp.description}</ReactMarkdown>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* References */}
        {(data.references.availableUponRequest || data.references.items.length > 0) && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-[0.2em] mb-4" style={{ color }}>References</h2>
            {data.references.availableUponRequest ? (
              <p className="text-gray-700 italic text-sm">References available upon request</p>
            ) : (
              <div className="grid grid-cols-2 gap-6">
                {data.references.items.map((ref) => (
                  <div key={ref.id}>
                    <div className="font-bold text-gray-900 text-sm">{ref.name}</div>
                    <div className="text-[11px] opacity-70 mb-1">{ref.position} @ {ref.company}</div>
                    <div className="text-[10px] text-gray-500">{ref.contact}</div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export const ModernTemplate: React.FC<TemplateProps> = ({ data }) => {
  const color = data.settings.themeColor || '#0f172a';
  const font = data.settings.fontFamily || 'Outfit';
  const fontSize = getFontSize(data.settings.fontSize);
  const headerBg = data.settings.headerBackgroundColor || 'transparent';
  const headerFont = data.settings.headerFontFamily || font;
  const isDarkBg = headerBg !== 'transparent' && ['#1e3a8a', '#0f172a', '#ef4444', '#7c3aed'].includes(headerBg);

  return (
    <div 
      className="p-10 bg-white shadow-lg min-h-[1100px] leading-relaxed"
      style={{ fontFamily: font, fontSize }}
      id="resume-content"
    >
      {/* Header - Modern Centered */}
      <header 
        className={cn(
          "text-center mb-12 transition-all duration-300",
          headerBg !== 'transparent' ? "p-10 rounded-[40px]" : ""
        )}
        style={{ 
          backgroundColor: headerBg,
          fontFamily: headerFont
        }}
      >
        <h1 className="text-4xl font-black uppercase tracking-[0.05em] mb-3" style={{ color: isDarkBg ? 'white' : color }}>
          {data.personalInfo.fullName || "Your Name"}
        </h1>
        <div className={cn("flex justify-center flex-wrap gap-4 font-medium uppercase text-[10px] tracking-widest", isDarkBg ? "text-slate-300" : "text-gray-500")}>
          {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
          {data.personalInfo.phone && <span>{data.personalInfo.phone}</span>}
          {data.personalInfo.location && <span>{data.personalInfo.location}</span>}
        </div>
      </header>

      {/* Grid Layout */}
      <div className="grid grid-cols-12 gap-10">
        <div className="col-span-12 space-y-10">
          {/* Summary as a Pitch */}
          {data.summary && (
            <section className="bg-slate-50 p-8 rounded-2xl relative border-t-4" style={{ borderTopColor: color }}>
              <div className="text-slate-800 italic text-sm leading-relaxed text-center markdown-content">
                <ReactMarkdown>{data.summary}</ReactMarkdown>
              </div>
            </section>
          )}

          {/* Education & Experience in one Column */}
          <div className="space-y-10">
            {data.skills.length > 0 && (
              <section>
                <h2 className="text-xs font-black uppercase tracking-[0.3em] mb-8 border-b-2 inline-block pb-2" style={{ borderColor: color, color }}>Proficiencies</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                   {data.skills.map((skill) => (
                     <div key={skill.id} className="space-y-2">
                        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-slate-500">
                          <span>{skill.name}</span>
                          <span className="opacity-40">{Math.round((skill.level / 5) * 100)}%</span>
                        </div>
                        <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                           <div className="h-full bg-slate-900" style={{ width: `${(skill.level / 5) * 100}%`, backgroundColor: color }} />
                        </div>
                     </div>
                   ))}
                </div>
              </section>
            )}

            {data.experience.length > 0 && (
              <section>
                <h2 className="text-xs font-black uppercase tracking-[0.3em] mb-8 border-b-2 inline-block pb-2" style={{ borderColor: color, color }}>Experience</h2>
                <div className="space-y-10">
                  {data.experience.map((exp) => (
                    <div key={exp.id} className="grid grid-cols-4 gap-6">
                      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest pt-1">
                        <div>{exp.startDate} - {exp.current ? 'Present' : exp.endDate}</div>
                        <div className="text-[9px] italic font-medium opacity-70 lowercase mt-1">{exp.yearsOfExperience || calculateDuration(exp.startDate, exp.endDate, exp.current)}</div>
                      </div>
                      <div className="col-span-3">
                        <div className="font-bold text-gray-900 text-base">{exp.role}</div>
                        <div className="text-sm font-semibold mb-3 tracking-wide" style={{ color }}>{exp.company}</div>
                        <div className="text-gray-700 markdown-content italic-support">
                           <ReactMarkdown>{exp.description}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Hobbies Bento */}
            {data.hobbies.length > 0 && (
              <section>
                <h2 className="text-xs font-black uppercase tracking-[0.3em] mb-6 border-b-2 inline-block pb-2" style={{ borderColor: color, color }}>Interests</h2>
                <div className="flex flex-wrap gap-2">
                   {data.hobbies.map((hobby, i) => (
                     <span key={i} className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg text-slate-600 font-medium tracking-wide">
                        {hobby}
                     </span>
                   ))}
                </div>
              </section>
            )}

            {/* References */}
            {(data.references.availableUponRequest || data.references.items.length > 0) && (
              <section>
                <h2 className="text-xs font-black uppercase tracking-[0.3em] mb-8 border-b-2 inline-block pb-2" style={{ borderColor: color, color }}>References</h2>
                {data.references.availableUponRequest ? (
                  <p className="text-slate-600 italic text-sm">References available upon request</p>
                ) : (
                  <div className="grid grid-cols-2 gap-x-10 gap-y-6">
                    {data.references.items.map((ref) => (
                      <div key={ref.id}>
                        <div className="font-bold text-slate-900 text-sm">{ref.name}</div>
                        <div className="text-[11px] text-slate-500 mb-1 font-medium">{ref.position} • {ref.company}</div>
                        <div className="text-[10px] text-slate-400">{ref.contact}</div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const MinimalTemplate: React.FC<TemplateProps> = ({ data }) => {
  const color = data.settings.themeColor || '#1a1a1a';
  const font = data.settings.fontFamily || 'Inter';
  const fontSize = getFontSize(data.settings.fontSize);
  const headerBg = data.settings.headerBackgroundColor || 'transparent';
  const headerFont = data.settings.headerFontFamily || font;
  const isDarkBg = headerBg !== 'transparent' && ['#1e3a8a', '#0f172a', '#ef4444', '#7c3aed'].includes(headerBg);

  return (
    <div 
      className="p-16 bg-white shadow-lg min-h-[1100px] leading-relaxed"
      style={{ fontFamily: font, fontSize }}
      id="resume-content"
    >
      <header 
        className={cn(
          "mb-16 transition-all duration-300",
          headerBg !== 'transparent' ? "p-8 -mx-8 bg-slate-50" : ""
        )}
        style={{ 
          backgroundColor: headerBg,
          fontFamily: headerFont
        }}
      >
        <h1 className="text-2xl font-light tracking-[0.2em] uppercase mb-4" style={{ color: isDarkBg ? 'white' : color }}>
          {data.personalInfo.fullName || "Your Name"}
        </h1>
        <div className={cn("flex gap-6 text-[10px] tracking-widest uppercase", isDarkBg ? "text-slate-300" : "text-gray-400")}>
          {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
          {data.personalInfo.phone && <span>{data.personalInfo.phone}</span>}
          {data.personalInfo.location && <span>{data.personalInfo.location}</span>}
        </div>
      </header>

      <div className="space-y-12">
        {data.summary && (
          <section className="grid grid-cols-4 gap-8">
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-300 pt-1">Profile</div>
            <div className="col-span-3 text-gray-700 markdown-content">
              <ReactMarkdown>{data.summary}</ReactMarkdown>
            </div>
          </section>
        )}

        {data.experience.length > 0 && (
          <section className="grid grid-cols-4 gap-8">
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-300 pt-1">Work</div>
            <div className="col-span-3 space-y-8">
              {data.experience.map((exp) => (
                <div key={exp.id}>
                  <div className="font-bold flex justify-between items-baseline mb-1">
                    <span className="text-gray-900">{exp.role} / {exp.company}</span>
                    <div className="text-right">
                      <div className="text-[10px] text-gray-400 tracking-widest lowercase">{exp.startDate} - {exp.current ? 'present' : exp.endDate}</div>
                      <div className="text-[9px] text-gray-300 italic font-light">{exp.yearsOfExperience || calculateDuration(exp.startDate, exp.endDate, exp.current)}</div>
                    </div>
                  </div>
                  <div className="text-gray-600 text-[12px] markdown-content italic-support">
                    <ReactMarkdown>{exp.description}</ReactMarkdown>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.skills.length > 0 && (
          <section className="grid grid-cols-4 gap-8">
              <div className="text-[10px] font-bold uppercase tracking-widest text-gray-300 pt-1">Tools</div>
              <div className="col-span-3 grid grid-cols-2 gap-x-12 gap-y-3 font-medium">
                  {data.skills.map((skill) => (
                    <div key={skill.id} className="flex items-center justify-between group">
                      <span className="text-gray-700 text-sm">{skill.name}</span>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {[1, 2, 3, 4, 5].map((dot) => (
                          <div 
                            key={dot} 
                            className={`w-1 h-1 rounded-full ${dot <= skill.level ? 'bg-gray-900' : 'bg-gray-200'}`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
          </section>
        )}

        {data.hobbies.length > 0 && (
          <section className="grid grid-cols-4 gap-8">
              <div className="text-[10px] font-bold uppercase tracking-widest text-gray-300 pt-1">Passions</div>
              <div className="col-span-3 flex flex-wrap gap-x-8 gap-y-1 text-gray-800 italic">
                  {data.hobbies.map((hobby, i) => (
                    <span key={i}>{hobby}</span>
                  ))}
              </div>
          </section>
        )}

        {/* References */}
        {(data.references.availableUponRequest || data.references.items.length > 0) && (
          <section className="grid grid-cols-4 gap-8">
            <div className="text-[10px] font-bold uppercase tracking-widest text-gray-300 pt-1">References</div>
            <div className="col-span-3">
              {data.references.availableUponRequest ? (
                <p className="text-gray-400 italic text-[12px]">Available upon request</p>
              ) : (
                <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                  {data.references.items.map((ref) => (
                    <div key={ref.id}>
                      <div className="font-bold text-gray-900 text-sm">{ref.name}</div>
                      <div className="text-gray-400 text-[11px] mb-1">{ref.position} at {ref.company}</div>
                      <div className="text-gray-300 text-[10px]">{ref.contact}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
