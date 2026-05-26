
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Sparkles, CheckCircle2, AlertCircle, TrendingUp, RefreshCcw, ChevronDown, Info, Lightbulb, Brain, Code2, Zap } from 'lucide-react';
import { ResumeData, OptimizationResult } from '@/src/types';
import { optimizeResumeForATS } from '@/src/services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

interface ATSOptimizerProps {
  resumeData: ResumeData;
  onApplySuggestion: (suggestion: { section: string; current: string; suggested: string }) => void;
}

// Interactive Hover/Focus Tooltip to explain ATS 'importance' levels
const ImportanceTooltip = ({ importance }: { importance: 'high' | 'medium' }) => {
  const [showMobileTooltip, setShowMobileTooltip] = useState(false);
  const tooltipText = importance === 'high'
    ? "High Importance (Critical Gap): Highly critical factor. ATS parsers or screeners treat this skill as an essential prerequisite for candidate listing."
    : "Medium Importance (Strategic Value): Nice-to-have advantage. Adds contextual weight to support complex or specialized qualifications.";

  return (
    <div className="relative inline-block group">
      <span 
        onClick={(e) => {
          e.stopPropagation();
          setShowMobileTooltip(!showMobileTooltip);
        }}
        onMouseLeave={() => setShowMobileTooltip(false)}
        className={cn(
          "text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider cursor-help select-none transition-all duration-155 hover:scale-[1.03] flex items-center gap-1 shrink-0",
          importance === 'high' 
            ? "bg-red-600 hover:bg-red-700 text-white shadow-xs" 
            : "bg-amber-500 hover:bg-amber-600 text-white shadow-xs"
        )}
      >
        {importance}
        <Info className="w-2.5 h-2.5 opacity-80" />
      </span>

      {/* Tooltip Card Bubble */}
      <div className={cn(
        "absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-3 bg-slate-900 border border-slate-800 text-white text-[10px] rounded-xl shadow-xl pointer-events-none transition-all duration-200 z-50 text-left font-normal flex flex-col gap-1 leading-relaxed",
        showMobileTooltip ? "opacity-100 scale-100 block" : "opacity-0 scale-95 md:group-hover:opacity-100 md:group-hover:scale-100 md:group-hover:pointer-events-auto hidden md:block"
      )}>
        <div className="font-extrabold border-b border-slate-800 pb-1 mr-1 text-slate-200 flex items-center gap-1.5 uppercase tracking-wider text-[8.5px]">
          {importance === 'high' ? (
            <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
          ) : (
            <Info className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          )}
          {importance === 'high' ? "ATS Deal-Breaker" : "ATS Bonus Criteria"}
        </div>
        <span className="text-slate-300 font-medium">{tooltipText}</span>
        {/* Triangle arrow */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-t-slate-900 border-x-transparent border-b-transparent" />
      </div>
    </div>
  );
};

// Accordion-styled Card for grouping each AI Suggestion elegantly
const SuggestionCard = ({ 
  suggestion, 
  onApply, 
  index 
}: { 
  suggestion: OptimizationResult['improvementSuggestions'][0]; 
  onApply: (suggestion: any) => void;
  index: number;
}) => {
  const [isOpen, setIsOpen] = useState(index === 0); // Expand first suggestion by default

  return (
    <div className={cn(
      "border rounded-2xl bg-white transition-all overflow-hidden duration-250 shadow-xs",
      isOpen ? "border-blue-200 ring-4 ring-blue-50/30" : "border-slate-100 hover:border-slate-250 hover:shadow-sm"
    )}>
      {/* Accordion Trigger Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left select-none cursor-pointer hover:bg-slate-50/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs shrink-0 font-mono">
            #{index + 1}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-slate-800 tracking-tight">
                Enhance <span className="text-blue-600 underline decoration-indigo-200 decoration-2 underline-offset-2 capitalize">{suggestion.section}</span>
              </span>
              <Badge variant="outline" className="text-[9px] bg-indigo-50/55 text-indigo-700 border-indigo-100 uppercase h-5 font-black shrink-0">
                ✨ Improved Context
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 line-clamp-1 max-w-xl font-medium">
              {suggestion.suggested}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Button 
            type="button"
            size="sm" 
            variant="outline"
            className="hidden sm:flex text-blue-600 border-blue-100 hover:bg-blue-50 text-[10px] h-7 px-3 rounded-lg font-black cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onApply(suggestion);
            }}
          >
            Apply Direct
          </Button>
          <div className={cn(
            "p-1 rounded-lg bg-slate-100 text-slate-500 transition-transform",
            isOpen ? "rotate-180 bg-blue-50 text-blue-600" : ""
          )}>
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
      </button>

      {/* Accordion Content Panel */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 pt-0 border-t border-slate-100 bg-slate-50/30 space-y-4">
              
              {/* Proposed Text Layout */}
              <div className="space-y-2 mt-4">
                <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block">Proposed Wording Draft</span>
                <div className="bg-white border border-slate-150 p-3.5 rounded-xl shadow-inner relative group">
                  <p className="text-xs text-slate-800 leading-relaxed font-semibold pr-8 select-all">
                    "{suggestion.suggested}"
                  </p>
                  <Button
                    type="button"
                    size="xs"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard.writeText(suggestion.suggested);
                    }}
                    className="absolute bottom-2 right-2 text-[9px] h-6 px-2 text-slate-400 hover:text-slate-800 border border-slate-100 bg-slate-50/80 rounded cursor-pointer"
                  >
                    Copy Draft
                  </Button>
                </div>
              </div>

              {/* Grid of strategic explanation items */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="bg-amber-50/20 border border-amber-100/50 p-3.5 rounded-xl space-y-1.5 text-left">
                  <span className="text-[9.5px] font-black text-amber-700 uppercase tracking-tighter flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Focus Motivation
                  </span>
                  <p className="text-[11px] text-amber-900 leading-relaxed italic font-normal">
                    {suggestion.reason}
                  </p>
                </div>

                <div className="bg-green-50/20 border border-green-100/50 p-3.5 rounded-xl space-y-1.5 text-left">
                  <span className="text-[9.5px] font-black text-green-700 uppercase tracking-tighter flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-green-500 shrink-0" /> ATS Screen Impact
                  </span>
                  <p className="text-[11px] text-green-900 leading-relaxed font-semibold">
                    {suggestion.impact}
                  </p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100/60 mt-2">
                <span className="text-[10px] text-slate-400 italic font-medium">
                  Direct injection will automatically configure the respective field in your resume.
                </span>
                <Button 
                  type="button"
                  size="sm" 
                  className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs h-9 px-4 rounded-xl gap-1.5 shadow-sm self-end sm:self-auto cursor-pointer"
                  onClick={() => onApply(suggestion)}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Apply Direct to Resume Section
                </Button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Simple Progress component if shadcn didn't add it (it wasn't in my list)
const ProgressBar = ({ value }: { value: number }) => (
  <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
    <div 
      className="bg-primary h-full transition-all duration-1000 ease-out" 
      style={{ width: `${value}%` }} 
    />
  </div>
);

const KeywordItem = ({ kwObj }: { kwObj: OptimizationResult['missingKeywords'][0] }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={cn(
      "p-3 rounded-xl space-y-2 transition-all border",
      kwObj.importance === 'high' ? "bg-red-50/30 border-red-100" : "bg-amber-50/30 border-amber-100"
    )}>
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-2">
            <ImportanceTooltip importance={kwObj.importance} />
            <span className="text-[11px] font-bold text-slate-800">
              {kwObj.keyword}
            </span>
            <Badge variant="outline" className="text-[9px] uppercase h-5 font-semibold">
              {kwObj.category}
            </Badge>
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-[10px] text-blue-500 font-bold hover:underline flex items-center gap-1 ml-2 cursor-pointer"
            >
              <Info className="w-3 h-3" />
              {isExpanded ? "Hide Details" : "Why is this important?"}
            </button>
         </div>
         {kwObj.importance === 'high' ? (
           <AlertCircle className="w-4 h-4 text-red-400" />
         ) : (
           <Info className="w-4 h-4 text-amber-400" />
         )}
      </div>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden space-y-3"
          >
            <div className="bg-white/70 p-3 rounded-lg border border-slate-100 space-y-2">
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Strategic Impact</span>
                <p className="text-[11px] text-slate-700 leading-relaxed font-normal">
                  {kwObj.explanation}
                </p>
              </div>
              <div className="space-y-1 pt-2 border-t border-slate-50">
                <span className="text-[9px] font-bold text-blue-400 uppercase tracking-tighter">✨ Natural Incorporation Tip</span>
                <p className="text-[11px] text-blue-800 font-medium bg-blue-50/30 p-2 rounded">
                  {kwObj.placementSuggestion}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const ATSOptimizer: React.FC<ATSOptimizerProps> = ({ resumeData, onApplySuggestion }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleOptimize = async () => {
    if (!jobDescription.trim()) return;
    setIsLoading(true);
    try {
      const optimization = await optimizeResumeForATS(resumeData, jobDescription);
      setResult(optimization);
    } catch (error) {
      console.error('Optimization failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-sm bg-white overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg font-bold">ATS Optimization</CardTitle>
          <CardDescription>
            Target specific job requirements with AI guidance.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea 
            placeholder="Paste Job Description here..." 
            className="input-box min-h-[150px] bg-slate-50/50"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
          <Button 
            className="w-full gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-[10px] h-12" 
            onClick={handleOptimize}
            disabled={isLoading || !jobDescription.trim()}
          >
            {isLoading ? (
              <>
                <RefreshCcw className="w-4 h-4 animate-spin" />
                Optimizing...
              </>
            ) : (
              <>
                <TrendingUp className="w-4 h-4" />
                Run ATS Audit
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Score Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-none shadow-sm bg-white p-6 flex flex-col items-center justify-center">
                <div className="stat-circle-custom mb-3">
                  <span className="stat-value text-slate-900">{result.atsScore}</span>
                  <span className="stat-label">Score</span>
                </div>
                <div className="text-center">
                  <div className={cn(
                      "text-[10px] font-bold uppercase tracking-wider",
                      result.atsScore >= 80 ? "text-green-500" : "text-amber-500"
                  )}>
                      {result.atsScore >= 80 ? "Highly Competitive" : "Needs Optimization"}
                  </div>
                </div>
              </Card>

              {/* JD Analysis Card */}
              <Card className="md:col-span-2 border-none shadow-sm bg-white p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <CardTitle className="text-sm font-extrabold text-slate-900 tracking-tight">
                          Employer Requirements Profile
                        </CardTitle>
                        <p className="text-[10px] text-slate-500 font-medium">
                          Extracted semantics from your targeted job description.
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-[9px] bg-slate-50 font-black text-slate-400 border-slate-200">
                      AI Extracted
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Key Skills */}
                    <div className="bg-blue-50/15 border border-blue-100/40 p-3.5 rounded-2xl flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-black text-blue-700 uppercase tracking-wider flex items-center gap-1.5">
                            <Brain className="w-3.5 h-3.5 text-blue-500 shrink-0" /> Key Skills
                          </span>
                          <Badge className="bg-blue-100 text-blue-800 text-[9px] h-5 rounded-full px-2 font-bold shrink-0">
                            {result.analysis.keySkills.length} items
                          </Badge>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-normal font-medium">
                          Strategic competencies, methodologies, and expertise areas targeted.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {result.analysis.keySkills.length > 0 ? (
                          result.analysis.keySkills.map((s, i) => (
                            <Badge key={i} variant="secondary" className="text-[9.5px] font-bold px-2 py-0.5 bg-blue-50/80 text-blue-800 border border-blue-100/30 hover:bg-blue-100 transition-colors">
                              {s}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">None detected</span>
                        )}
                      </div>
                    </div>

                    {/* Tech Stack */}
                    <div className="bg-indigo-50/15 border border-indigo-100/40 p-3.5 rounded-2xl flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-black text-indigo-700 uppercase tracking-wider flex items-center gap-1.5">
                            <Code2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> Tech Stack
                          </span>
                          <Badge className="bg-indigo-100 text-indigo-800 text-[9px] h-5 rounded-full px-2 font-bold shrink-0">
                            {result.analysis.technologies.length} items
                          </Badge>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-normal font-medium">
                          Essential languages, libraries, databases, and platform tools.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {result.analysis.technologies.length > 0 ? (
                          result.analysis.technologies.map((t, i) => (
                            <Badge key={i} variant="secondary" className="text-[9.5px] font-bold px-2 py-0.5 bg-indigo-50/80 text-indigo-800 border border-indigo-100/30 hover:bg-indigo-100 transition-colors">
                              {t}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">None detected</span>
                        )}
                      </div>
                    </div>

                    {/* Action Verbs */}
                    <div className="bg-emerald-50/15 border border-emerald-100/40 p-3.5 rounded-2xl flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-black text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                            <Zap className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Action Verbs
                          </span>
                          <Badge className="bg-emerald-100 text-emerald-800 text-[9px] h-5 rounded-full px-2 font-bold shrink-0">
                            {result.analysis.actionVerbs.length} items
                          </Badge>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-normal font-medium">
                          High-impact action terms to state accomplishments actively.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {result.analysis.actionVerbs.length > 0 ? (
                          result.analysis.actionVerbs.map((v, i) => (
                            <Badge key={i} variant="secondary" className="text-[9.5px] font-bold px-2 py-0.5 bg-emerald-50/80 text-emerald-800 border border-emerald-100/30 hover:bg-emerald-100 transition-colors">
                              {v}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">None detected</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <Separator className="bg-slate-100" />

            {/* Keywords Section */}
            <div className="space-y-4">
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-slate-900 px-1">Keywords Found</h4>
                <div className="flex flex-wrap gap-2">
                  {result.matchingKeywords.map((kw, i) => (
                    <span key={i} className="text-[11px] font-bold px-3 py-1 bg-green-100 text-green-800 rounded-full">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-slate-900 px-1">Missing Keywords</h4>
                
                <div className="space-y-6">
                  {/* High Importance */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-red-500 uppercase px-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> High Importance (Critical)
                    </span>
                    <div className="grid grid-cols-1 gap-2">
                      {result.missingKeywords.filter(k => k.importance === 'high').map((kwObj, i) => (
                        <KeywordItem key={i} kwObj={kwObj} />
                      ))}
                    </div>
                  </div>

                  {/* Medium Importance */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-amber-500 uppercase px-1 flex items-center gap-1">
                      <Info className="w-3 h-3" /> Medium Importance (Nice to have)
                    </span>
                    <div className="grid grid-cols-1 gap-2">
                      {result.missingKeywords.filter(k => k.importance === 'medium').map((kwObj, i) => (
                        <KeywordItem key={i} kwObj={kwObj} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Separator className="bg-slate-100" />

            {/* AI Recommendations */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1 pb-1">
                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5 uppercase tracking-tight">
                    <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
                    Visually Grouped AI Recommendations
                  </h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Expand each proposal to preview explanations, expect impact levels, and apply direct sync.
                  </p>
                </div>
                <Badge variant="secondary" className="bg-indigo-50/60 text-indigo-700 hover:bg-indigo-100 font-black uppercase text-[10px] px-2.5 py-1 rounded-xl border border-indigo-100/30 self-start sm:self-auto shrink-0">
                  {result.improvementSuggestions.length} Suggestions
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {result.improvementSuggestions.map((suggestion, i) => (
                  <SuggestionCard
                    key={i}
                    suggestion={suggestion}
                    onApply={onApplySuggestion}
                    index={i}
                  />
                ))}
              </div>
            </div>

            <div className="pt-4">
                <Button className="w-full bg-slate-900 text-white font-bold h-12 rounded-[10px]">Export Analysis Report</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
