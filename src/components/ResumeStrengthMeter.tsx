import React from 'react';
import { ResumeData } from '@/src/types';
import { CheckCircle2, Circle, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface ResumeStrengthMeterProps {
  data: ResumeData;
}

export const ResumeStrengthMeter: React.FC<ResumeStrengthMeterProps> = ({ data }) => {
  const checkPoints = [
    { label: 'Basic Info', score: data.personalInfo.fullName && data.personalInfo.email ? 15 : 0 },
    { label: 'Professional Summary', score: data.summary.length > 50 ? 15 : (data.summary.length > 0 ? 5 : 0) },
    { label: 'Work Experience', score: data.experience.length > 0 ? 25 : 0 },
    { label: 'Education History', score: data.education.length > 0 ? 15 : 0 },
    { label: 'Proven Skills', score: data.skills.length >= 5 ? 15 : (data.skills.length > 0 ? 5 : 0) },
    { label: 'Projects/Portfolio', score: data.projects.length > 0 ? 10 : 0 },
    { label: 'Extras (Hobbies/Langs)', score: data.hobbies.length > 0 || data.languages.length > 0 ? 5 : 0 },
  ];

  const totalScore = checkPoints.reduce((acc, curr) => acc + curr.score, 0);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-500";
    if (score >= 50) return "text-amber-500";
    return "text-rose-500";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-emerald-500";
    if (score >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="space-y-6">
      <div className="relative pt-6">
        <div className="flex items-end justify-between mb-2">
          <div>
            <h3 className="text-2xl font-black tracking-tighter text-slate-900 leading-none">
              {totalScore}%
            </h3>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">Resume Strength</p>
          </div>
          <div className={cn("p-2 rounded-xl bg-opacity-10", getScoreColor(totalScore).replace('text-', 'bg-'))}>
            <Trophy className={cn("w-5 h-5", getScoreColor(totalScore))} />
          </div>
        </div>
        
        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${totalScore}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={cn("h-full transition-colors duration-500", getScoreBg(totalScore))}
          />
        </div>
      </div>

      <div className="space-y-3">
        {checkPoints.map((point, i) => (
          <div key={i} className="flex items-center justify-between text-sm group">
            <div className="flex items-center gap-2">
              {point.score > 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <Circle className="w-4 h-4 text-slate-200" />
              )}
              <span className={cn(
                "transition-colors",
                point.score > 0 ? "text-slate-700 font-medium" : "text-slate-400"
              )}>
                {point.label}
              </span>
            </div>
            {point.score > 0 && (
              <span className="text-[10px] font-bold text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
                +{point.score}
              </span>
            )}
          </div>
        ))}
      </div>

      {totalScore < 100 && (
        <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
          <p className="text-[11px] text-blue-700 font-medium leading-relaxed">
             ✨ <span className="font-bold">Next Milestone:</span> {
               checkPoints.find(p => p.score === 0)?.label || "Perfect Score!"
             }
          </p>
        </div>
      )}
    </div>
  );
};
