import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Smartphone, 
  Code, 
  MessageSquare,
  Layers,
  Lightbulb,
  Sparkles,
  User, 
  MapPin, 
  Mail, 
  Phone, 
  Link as LinkIcon, 
  Briefcase, 
  GraduationCap, 
  Wrench,
  ChevronLeft,
  Settings,
  Battery,
  Wifi,
  Signal,
  Copy,
  Terminal,
  Database,
  Play,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
  Info,
  HelpCircle,
  FileText,
  ThumbsUp,
  Sliders,
  Share2
} from 'lucide-react';
import { ResumeData } from '@/src/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ComposePreviewProps {
  data: ResumeData;
}

export const ComposePreview: React.FC<ComposePreviewProps> = ({ data }) => {
  // Navigation Tabs for App Sandbox mode
  const [activeTool, setActiveTool] = useState<'matcher' | 'cover_letter'>('matcher');
  const [viewMode, setViewMode] = useState<'preview' | 'mvvm' | 'prompts'>('preview');
  
  // Selected Code/Prompt file tab
  const [activeCodeTab, setActiveCodeTab] = useState<'viewModel' | 'screen' | 'api'>('viewModel');
  const [activePromptTab, setActivePromptTab] = useState<'system' | 'user'>('system');

  // Interactive Simulation States
  const [simulationState, setSimulationState] = useState<'idle' | 'analyzing' | 'completed'>('idle');
  const [jdInput, setJdInput] = useState('');
  const [coverLetterTone, setCoverLetterTone] = useState<'confident' | 'enthusiastic' | 'balanced'>('confident');
  
  // Matcher Specific States
  const [simulatedScore, setSimulatedScore] = useState(65);
  const [contentLengthMode, setContentLengthMode] = useState<'standard' | 'lengthy'>('standard');
  const [activeAnalysisStep, setActiveAnalysisStep] = useState(0);

  const sampleJDs = [
    {
      title: "Google: Lead Android Engineer",
      text: "Requirements: 5+ years of experience building high-performance modern Android applications. Expert knowledge of Jetpack Compose, state flow management (MVI/MVVM), Kotlin Coroutines, Dependency Injection with Dagger-Hilt or Koin, and custom layouts. Experience with high-throughput network syncing, local offline caching with Room DB, and unit/instrumented UI testing. Strong understanding of material design guideline implementations and app performance tuning (profiler analysis)."
    },
    {
      title: "Spotify: Staff Client Engineer (Audio)",
      text: "We are looking for a Staff Engineer specializing in mobile audio delivery. Must have extensive hands-on expertise building scalable native architectures. Key tech: asynchronous concurrency, reactive programming, ExoPlayer integration, audio synchronization. Ideal experience includes deep developer optimization of system resources, performance measuring, automated CI pipelines, and writing robust Compose interfaces that render seamlessly under intensive playback rendering loads."
    }
  ];

  const matcherSteps = [
    "Reading Job Description keywords...",
    "Analyzing structure of " + (data.personalInfo.fullName || "Candidate's Resume"),
    "Calculating vector alignment overlap...",
    "Synthesizing customized AI placement tips..."
  ];

  const coverLetterSteps = [
    "Reading candidates core profile metrics...",
    "Extracting top education achievements from " + (data.education[0]?.school || "background"),
    "Selecting top matching skills: " + (data.skills[0]?.name || "Android development"),
    "Drafting persuasive customized paragraphs...",
    "Applying " + coverLetterTone + " tone parameters..."
  ];

  const activeSteps = activeTool === 'matcher' ? matcherSteps : coverLetterSteps;

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (simulationState === 'analyzing') {
      setActiveAnalysisStep(0);
      const runTimeline = () => {
        timer = setTimeout(() => {
          setActiveAnalysisStep((prev) => {
            if (prev < activeSteps.length - 1) {
              return prev + 1;
            } else {
              setSimulationState('completed');
              if (activeTool === 'matcher') {
                let score = 55;
                const lowercaseResume = JSON.stringify(data).toLowerCase();
                if (lowercaseResume.includes("compose")) score += 10;
                if (lowercaseResume.includes("coroutines") || lowercaseResume.includes("flow")) score += 10;
                if (lowercaseResume.includes("dagger") || lowercaseResume.includes("hilt")) score += 10;
                if (lowercaseResume.includes("room") || lowercaseResume.includes("sql")) score += 10;
                if (lowercaseResume.includes("testing") || lowercaseResume.includes("junit")) score += 5;
                setSimulatedScore(Math.min(score, 100));
              }
              return prev;
            }
          });
        }, 1100);
      };
      runTimeline();
    }
    return () => clearTimeout(timer);
  }, [simulationState, activeAnalysisStep, activeTool]);

  // Handle auto-updating fields when JD is clicked
  const handleSelectSampleD = (text: string) => {
    setJdInput(text);
    setSimulationState('idle');
  };

  // Switch tools easily and reset
  const handleSwitchTool = (tool: 'matcher' | 'cover_letter') => {
    setActiveTool(tool);
    setSimulationState('idle');
  };

  // SIMULATED EXPERTISE TEXT GENERATORS FOR DISPLAY INSIDE CARDS
  const getSimulatedKeywords = () => {
    const isGoogle = jdInput.toLowerCase().includes('google') || jdInput.toLowerCase().includes('lead');
    if (isGoogle) {
      return [
        {
          keyword: "Jetpack Compose Optimization",
          category: "Tech Stack",
          importance: "high",
          explain: "Google core criteria focus extensively on frame pacing, custom Layout bounds, and minimizing Compose recompositions.",
          tip: "Under top experience, state: 'Analyzed layouts utilizing the Layout Inspector to reduce recompositions by 35% using Jetpack Compose Optimization strategies.'"
        },
        {
          keyword: "MVI Architecture Flow",
          category: "Methodology",
          importance: "high",
          explain: "MVI standardizes state handling, securing uni-directional data loops against edge-case multi-threading anomalies.",
          tip: "Add to Summary: 'Proficient in designing decoupled mobile apps powered by MVI Architecture Flow and StateFlow systems.'"
        },
        {
          keyword: "Profiler Performance Tuning",
          category: "Methodology",
          importance: "medium",
          explain: "Demonstrates capability to inspect memory leak allocations, background thread issues, and CPU starvation issues.",
          tip: "Add to Projects: 'Conducted Profiler Performance Tuning to eliminate a critical memory leak.'"
        }
      ];
    } else {
      return [
        {
          keyword: "High-Throughput Streaming Cache",
          category: "Tech Stack",
          importance: "high",
          explain: "Relies on robust local pre-buffering pipelines to prevent consumer streaming stutter periods.",
          tip: "Draft as a bullet: 'Engineered a local file management daemon using Room database and High-Throughput Streaming Cache mechanisms.'"
        },
        {
          keyword: "Asynchronous Reactive Streams",
          category: "Methodology",
          importance: "high",
          explain: "Managing real-time telemetry inputs without blocking primary main execution layouts.",
          tip: "Add to profile: 'Expert in processing multi-layered asynchronous reactive streams with Coroutines and flows.'"
        },
        {
          keyword: "CI/CD Instrumentation Profiling",
          category: "Soft Skill",
          importance: "medium",
          explain: "Guarantees test coverage validation before packaging mobile release binaries.",
          tip: "Add to Skills block: 'Specialized in automated CI/CD Instrumentation Profiling rules.'"
        }
      ];
    }
  };

  const getSimulatedCoverLetter = () => {
    const fullName = data.personalInfo.fullName || "Candidate Name";
    const email = data.personalInfo.email || "candidate@email.com";
    const phone = data.personalInfo.phone || "(555) 123-4567";
    const location = data.personalInfo.location || "San Francisco, CA";
    const topExpCompany = data.experience[0]?.company || "Top Tech Corp";
    const topExpRole = data.experience[0]?.role || "Native Systems Software Engineer";
    const topSkill = data.skills[0]?.name || "Jetpack Compose";
    const isGoogle = jdInput.toLowerCase().includes('google') || jdInput.toLowerCase().includes('lead');
    const targetCompany = isGoogle ? "Google Android Engineering Unit" : "Native Platforms Team";

    const hookParagraphs = {
      confident: `I am writing to express my strong interest in the Lead Native Engineer opening at ${targetCompany}. With a proven track record of designing high-scale mobile applications and deploying state-of-the-art UI architectures, I am confident in my ability to immediately elevate your platform metrics and lead core development circles on day one.`,
      enthusiastic: `I was absolutely thrilled to learn about the Lead Native Engineer opening at ${targetCompany}! As someone who has logged thousands of hours writing declarative layouts and optimizing asynchronous stream architectures, the opportunity to combine my native engineering craftsmanship with your product's incredible mission feels like a perfect alignment of values.`,
      balanced: `I am writing to formally apply for the Lead Native Engineer position advertised by ${targetCompany}. My engineering background combines robust architectural framework designs, native reactive rendering pipelines, and rigorous performance-profiling methodologies that align directly with your current product scaling phase.`
    };

    const expParagraph = `At my previous tenure serving at ${topExpCompany} as a ${topExpRole}, I dedicated substantial focus to optimizing our Kotlin multi-threading routines, resulting in a dramatic reduction in crash frequencies. Over my career, I have prioritized modular patterns, asynchronous state flow isolation, and custom rendering elements utilizing ${topSkill}. This hands-on background guarantees I can drive clean Compose migrations and state architecture standards without introducing regressions.`;

    const closeParagraph = `I welcome the opportunity to discuss my structural design philosophies and how my expertise can support ${targetCompany}'s future vision. Thank you for your review and consideration.`;

    return `
Date: May 21, 2026

${fullName}
${location} | ${phone} | ${email}

To: Hiring Committee
${targetCompany}

Dear Hiring Team,

${hookParagraphs[coverLetterTone]}

${expParagraph}

${closeParagraph}

Sincerely,

${fullName}
`.trim();
  };

  // KOTLIN CODE ARCHITECTURES FOR MVVM DEMONSTRATIONS
  const getKotlinCode = () => {
    if (activeTool === 'matcher') {
      if (activeCodeTab === 'viewModel') {
        return `
package com.builder.resumeai.presentation.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.builder.resumeai.data.model.OptimizationResult
import com.builder.resumeai.data.repository.ResumeAtsRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

// STATE DECLARATION
sealed class AtsUiState {
    object Idle : AtsUiState()
    object Loading : AtsUiState()
    data class Success(val data: OptimizationResult) : AtsUiState()
    data class Error(val message: String) : AtsUiState()
}

// VIEWMODEL STATE CONTAINER
class ResumeAtsViewModel(private val repository: ResumeAtsRepository) : ViewModel() {
    private val _uiState = MutableStateFlow<AtsUiState>(AtsUiState.Idle)
    val uiState: StateFlow<AtsUiState> = _uiState.asStateFlow()

    fun optimizeResume(resumeJson: String, jdText: String) {
        viewModelScope.launch {
            _uiState.value = AtsUiState.Loading
            repository.analyzeResume(resumeJson, jdText)
                .onSuccess { data -> 
                    _uiState.value = AtsUiState.Success(data) 
                }
                .onFailure { err -> 
                    _uiState.value = AtsUiState.Error(err.localizedMessage ?: "Analysis failed") 
                }
        }
    }
}
`.trim();
      } else if (activeCodeTab === 'screen') {
        return `
package com.builder.resumeai.presentation.ui

import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.builder.resumeai.data.model.KeywordSuggestion

@Composable
fun AtsOptimizationScreen(
    score: Int,
    missingKeywords: List<KeywordSuggestion>,
    modifier: Modifier = Modifier
) {
    LazyColumn(
        modifier = modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            AtsHeaderCard(score = score)
        }
        
        item {
            Text(
                text = "Missing Keywords & Tips",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold
            )
        }

        // Adaptive scrolling list utilizing Compose layout bounds
        items(missingKeywords) { kw ->
            KeywordRow(kw = kw)
        }
    }
}

@Composable
fun KeywordRow(kw: KeywordSuggestion) {
    var expanded by remember { mutableStateOf(false) }

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .animateContentSize() // Re-shapes heights dynamically for elegant Compose layout
            .clickable { expanded = !expanded },
        shape = RoundedCornerShape(12.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(kw.keyword, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            if (expanded) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(kw.explanation, style = MaterialTheme.typography.bodyMedium)
                Spacer(modifier = Modifier.height(8.dp))
                Text("RECOMMENDED INCORPORATION:", style = MaterialTheme.typography.labelSmall)
                Text(kw.placementSuggestion, style = MaterialTheme.typography.bodySmall)
            }
        }
    }
}
`.trim();
      } else {
        return `
package com.builder.resumeai.data.api

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.Headers
import retrofit2.http.POST
import okhttp3.ResponseBody

interface OpenAiApiService {
    @Headers("Content-Type: application/json")
    @POST("v1/chat/completions")
    suspend fun requestKeywordGapAnalysis(
        @Body requestBody: Map<String, Any>
    ): Response<ResponseBody>
}
`.trim();
      }
    } else {
      // Cover Letter Generator Code
      if (activeCodeTab === 'viewModel') {
        return `
package com.builder.resumeai.presentation.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.builder.resumeai.data.repository.CoverLetterRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed class CoverLetterUiState {
    object Idle : CoverLetterUiState()
    object Generating : CoverLetterUiState()
    data class Success(val generatedLetter: String) : CoverLetterUiState()
    data class Failure(val message: String) : CoverLetterUiState()
}

class CoverLetterViewModel(
    private val repository: CoverLetterRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow<CoverLetterUiState>(CoverLetterUiState.Idle)
    val uiState = _uiState.asStateFlow()

    fun triggerCoverLetterGeneration(
        resumeJson: String,
        jobDescription: String,
        tone: String
    ) {
        viewModelScope.launch {
            _uiState.value = CoverLetterUiState.Generating
            repository.requestTailoredCoverLetter(resumeJson, jobDescription, tone)
                .onSuccess { output ->
                    _uiState.value = CoverLetterUiState.Success(output)
                }
                .onFailure { error ->
                    _uiState.value = CoverLetterUiState.Failure(error.localizedMessage ?: "Generation failed")
                }
        }
    }
}
`.trim();
      } else if (activeCodeTab === 'screen') {
        return `
package com.builder.resumeai.presentation.ui

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

@Composable
fun CoverLetterGeneratorView(
    viewModel: CoverLetterViewModel,
    modifier: Modifier = Modifier
) {
    val uiState by viewModel.uiState.collectAsState()
    var targetJd by remember { mutableStateOf("") }
    var selectedTone by remember { mutableStateOf("Confident") }

    Column(
        modifier = modifier
            .fillMaxSize()
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Cover Letter Builder", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)

        OutlinedTextField(
            value = targetJd,
            onValueChange = { targetJd = it },
            label = { Text("Pasted Job Description") },
            modifier = Modifier.fillMaxWidth().height(150.dp)
        )

        Text("Select Formulation Tone", style = MaterialTheme.typography.labelMedium)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("Confident", "Enthusiastic", "Balanced").forEach { tone ->
                FilterChip(
                    selected = selectedTone == tone,
                    onClick = { selectedTone = tone },
                    label = { Text(tone) }
                )
            }
        }

        Button(
            onClick = { viewModel.triggerCoverLetterGeneration("resume_data", targetJd, selectedTone) },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Tailor Cover Letter")
        }

        when (val state = uiState) {
            is CoverLetterUiState.Generating -> CircularProgressIndicator()
            is CoverLetterUiState.Success -> {
                Card(modifier = Modifier.fillMaxWidth()) {
                    Text(
                        text = state.generatedLetter,
                        modifier = Modifier.padding(16.dp),
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
            is CoverLetterUiState.Failure -> {
                Text("Error: \${state.message}", color = MaterialTheme.colorScheme.error)
            }
            else -> {}
        }
    }
}
`.trim();
      } else {
        return `
package com.builder.resumeai.data.repository

import com.builder.resumeai.data.api.OpenAiApiService
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject

class CoverLetterRepository(private val apiService: OpenAiApiService) {

    suspend fun requestTailoredCoverLetter(
        resumeJson: String,
        jobDescription: String,
        tone: String
    ): Result<String> = withContext(Dispatchers.IO) {
        try {
            val payload = mapOf(
                "model" to "gpt-4o",
                "messages" to listOf(
                    mapOf("role" to "system", "content" to "You write expert business correspondence."),
                    mapOf("role" to "user", "content" to "Tone: $tone\\nResume: $resumeJson\\nJD: $jobDescription")
                )
            )
            val response = apiService.requestKeywordGapAnalysis(payload)
            if (response.isSuccessful && response.body() != null) {
                val responseString = response.body()!!.string()
                val parsedText = JSONObject(responseString)
                    .getJSONArray("choices")
                    .getJSONObject(0)
                    .getJSONObject("message")
                    .getString("content")
                Result.success(parsedText)
            } else {
                Result.failure(Exception("Network Response Failure"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
`.trim();
      }
    }
  };

  // SYSTEM PROMPT BUILDER DETAILS
  const getPromptCode = () => {
    if (activeTool === 'matcher') {
      if (activePromptTab === 'system') {
        return `
// =========================================================================
// SYSTEM PROMPT: KEYWORD MATCHING GAP ANALYSIS Engine
// =========================================================================

You are a robust ATS Matcher engine. Your role is strict, objective analysis.
Given a Resume JSON object and a Job Description text block, analyze they overlap.

INSTRUCTIONS:
1. Conduct keyword intersection mapping across technologies, standards, methodologies.
2. Formulate 3 specific missing items. Make sure they fit the candidate's existing capabilities.
3. Keep the JSON output strictly bounded inside the target schema bounds. Do not add markdown quotes.
`.trim();
      } else {
        return `
// =========================================================================
// USER PROMPT: VARIABLE CHIPS REPLACEMENT TEMPLATE
// =========================================================================

RESUME_DATA_REGISTER:
${JSON.stringify({
  candidate: data.personalInfo.fullName || "John Doe",
  location: data.personalInfo.location || "Default",
  summary: data.summary || "",
  skills: data.skills.map(s => s.name),
  experienceCount: data.experience.length
}, null, 2)}

TARGET_JD_JOB_REQUIREMENTS:
"${jdInput || "Pasted job descriptions goes here..."}"

Analyze variables and generate standard alignment arrays:
`.trim();
      }
    } else {
      // Cover letter prompts
      if (activePromptTab === 'system') {
        return `
// =========================================================================
// SYSTEM PROMPT: COWORKER & COVER LETTER ARCHITECT
// =========================================================================

You are an expert Executive Career Specialist. Your task is to draft a clean, 
persuasive, highly tailored cover letter mapping the user's resume records 
directly with target job demands.

GUIDELINES:
1. Contact Details block: Standard formal structure.
2. Alignment: Highlight 2 exact career intersections from their top position.
3. Pitch tone instruction: Strictly follow user-selected tone (Confident vs Enthusiastic vs Balanced).
4. Length range: Keep letter complete but fully bounded within 250-320 words to fit typical single-screen mobile layouts comfortably.
`.trim();
      } else {
        return `
// =========================================================================
// USER PROMPT: TAILORED COVER LETTER REQUEST VARIABLES
// =========================================================================

CANDIDATE PROFILE VALUES:
- Name: ${data.personalInfo.fullName || "Candidate Name"}
- Top Skills: ${data.skills.slice(0, 3).map(s => s.name).join(', ') || "Native Android Development"}
- Prime Experience: ${data.experience[0]?.role || "Systems Architect"} at ${data.experience[0]?.company || "Tech Lab"}
- Top School: ${data.education[0]?.school || "Engineering Univ"}

TARGET JOB DESCRIPTION:
"${jdInput || "Paste target job requirements here..."}"

TONE SPECIFIED: "${coverLetterTone.toUpperCase()}"

Generate tailored Cover Letter with crisp typography and natural business flow:
`.trim();
      }
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Premium Multi-Feature App Ribbon */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-5 gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0e1726] tracking-tight flex items-center gap-2">
            <Smartphone className="w-5.5 h-5.5 text-blue-600" />
            AI Android Matcher & Assistant
          </h2>
          <p className="text-xs text-slate-500 font-semibold mt-0.5">
            Compare ATS keywords or simulate custom AI Cover Letters within an interactive Jetpack Compose sandbox.
          </p>
        </div>
        
        {/* Main Feature Toggle Picker */}
        <div className="bg-slate-100 p-1 rounded-2xl flex self-start md:self-auto shadow-inner border border-slate-250/20">
          <button
            onClick={() => handleSwitchTool('matcher')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer",
              activeTool === 'matcher' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <Sparkles className="w-3.5 h-3.5" />
            ATS Keyword Gap
          </button>
          <button
            onClick={() => handleSwitchTool('cover_letter')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer",
              activeTool === 'cover_letter' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <FileText className="w-3.5 h-3.5" />
            AI Cover Letter
          </button>
        </div>
      </div>

      {/* Code vs UI Segment controllers */}
      <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-150/40">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
          <Info className="w-4 h-4 text-blue-500" />
          <span>Active View Mode:</span>
          <span className="text-slate-800 capitalize font-extrabold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-lg border border-blue-100/50">
            {viewMode === 'preview' ? 'Jetpack Compose Simulated UI' : viewMode === 'mvvm' ? 'Kotlin Architecture (MVVM)' : 'OpenAI Prompt Strategy'}
          </span>
        </div>

        <div className="bg-slate-200/60 p-1 rounded-xl flex gap-1">
          <button
            onClick={() => setViewMode('preview')}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer",
              viewMode === 'preview' ? "bg-white text-blue-600 shadow-xs" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <Smartphone className="w-3.5 h-3.5" />
            Simulated Phone
          </button>
          <button
            onClick={() => setViewMode('mvvm')}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer",
              viewMode === 'mvvm' ? "bg-white text-blue-600 shadow-xs" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <Database className="w-3.5 h-3.5" />
            Kotlin MVVM
          </button>
          <button
            onClick={() => setViewMode('prompts')}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer",
              viewMode === 'prompts' ? "bg-white text-blue-600 shadow-xs" : "text-slate-500 hover:text-slate-800"
            )}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            AI Prompts
          </button>
        </div>
      </div>

      {/* Interactive Main Body Sandbox Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Dynamic Workspace Area */}
        <div className="lg:col-span-8 flex flex-col justify-between bg-white border border-slate-200 rounded-[28px] p-6 min-h-[640px] relative shadow-xs">
          <AnimatePresence mode="wait">
            
            {viewMode === 'preview' ? (
              <motion.div 
                key={`${activeTool}-simulate`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch"
              >
                {/* Physical Android Device Simulator */}
                <div className="md:col-span-5 flex justify-center items-center">
                  <div className="relative w-[295px] h-[585px] bg-[#121620] rounded-[42px] p-2.5 shadow-2xl border-4 border-slate-900 flex flex-col ring-8 ring-slate-100">
                    
                    {/* Speaker camera notch */}
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 h-4.5 w-24 bg-black rounded-full z-20 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-slate-800 ml-5 border border-slate-700" />
                    </div>

                    <div className="flex-1 bg-white rounded-[32px] overflow-hidden flex flex-col pt-4.5 relative">
                      
                      {/* Telemetry Status Bar */}
                      <div className="h-4 flex items-center justify-between px-5 text-[9px] font-black text-slate-700 select-none">
                        <span>9:41 AM UTC</span>
                        <div className="flex items-center gap-1">
                          <Signal className="w-2.5 h-2.5" />
                          <Wifi className="w-2.5 h-2.5" />
                          <Battery className="w-2.5 h-2.5 animate-pulse" />
                        </div>
                      </div>

                      {/* Header bar and back */}
                      <div className="px-3 py-2 flex items-center gap-1.5 border-b border-rose-50/10 shadow-xs">
                        <ChevronLeft className="w-4 h-4 text-slate-700 font-bold" />
                        <span className="text-[10.5px] font-extrabold text-slate-900 truncate">
                          {activeTool === 'matcher' ? 'ATS Alignment Tool' : 'AI Cover Letter Tailor'}
                        </span>
                        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      </div>

                      {/* Simulated Screen Body */}
                      <div className="flex-1 overflow-y-auto bg-slate-50/50 p-3 space-y-3 scrollbar-none text-slate-800">
                        
                        {simulationState === 'idle' ? (
                          // Idle view inside device
                          <div className="h-full flex flex-col justify-center items-center text-center p-3 space-y-3">
                            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 animate-bounce">
                              {activeTool === 'matcher' ? <Sparkles className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                {activeTool === 'matcher' ? 'ATS Keyword Scanner' : 'Letter Generator Ready'}
                              </p>
                              <p className="text-[9.5px] text-slate-500 leading-relaxed mt-1">
                                {activeTool === 'matcher'
                                  ? 'Configure target JD and click start to run Jetpack Compose view scanner...'
                                  : 'Select letter Tone parameters on the controller panel to tailor response letter.'}
                              </p>
                            </div>
                            <Button 
                              size="sm" 
                              onClick={() => {
                                setJdInput(sampleJDs[0].text);
                                setSimulationState('analyzing');
                              }}
                              className="w-full text-[9.5px] h-8 bg-blue-600 hover:bg-blue-700"
                            >
                              Run Quick Demo Pipeline
                            </Button>
                          </div>
                        ) : simulationState === 'analyzing' ? (
                          // Scanning state inside device
                          <div className="h-full flex flex-col justify-center items-center p-4 text-center space-y-4">
                            <div className="relative flex items-center justify-center">
                              <div className="animate-spin rounded-full h-11 w-11 border-2 border-slate-100 border-t-blue-600" />
                              <Terminal className="w-4 h-4 text-blue-600 absolute" />
                            </div>
                            <div className="space-y-1">
                              <span className="text-[8px] font-bold uppercase tracking-widest text-blue-600 block">AI Stream Payload Active</span>
                              <p className="text-[9.5px] text-slate-700 font-mono animate-pulse font-bold leading-tight">
                                {activeSteps[activeAnalysisStep]}
                              </p>
                            </div>
                          </div>
                        ) : (
                          // Completed State
                          <div className="space-y-3 pb-2 text-left">
                            {activeTool === 'matcher' ? (
                              <>
                                {/* Matcher UI screen simulation complete */}
                                <div className="bg-white border border-slate-100 p-3 rounded-2xl flex items-center gap-3 shadow-xs">
                                  <div className="relative w-11 h-11 flex items-center justify-center">
                                    <svg className="w-full h-full transform -rotate-90">
                                      <circle cx="22" cy="22" r="18" stroke="#f1f5f9" strokeWidth="4" fill="transparent" />
                                      <circle cx="22" cy="22" r="18" stroke={simulatedScore > 75 ? "#10b981" : "#f59e0b"} strokeWidth="4" fill="transparent"
                                        strokeDasharray={`${2 * Math.PI * 18}`}
                                        strokeDashoffset={`${2 * Math.PI * 18 * (1 - simulatedScore / 100)}`}
                                      />
                                    </svg>
                                    <span className="absolute text-[11px] font-black text-slate-800">{simulatedScore}%</span>
                                  </div>
                                  <div>
                                    <h5 className="text-[10px] font-black leading-tight">ATS Match Index</h5>
                                    <p className="text-[8px] text-slate-400">
                                      {simulatedScore > 75 ? "Excellent matching profile!" : "Needs structured additions."}
                                    </p>
                                  </div>
                                </div>

                                <div className="bg-white border border-slate-100 p-3 rounded-2xl space-y-1.5">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[9px] font-bold text-slate-400 uppercase">Adaptive Profile View</span>
                                    <span className="text-[8px] px-1 py-0.5 bg-blue-50 text-blue-600 rounded uppercase font-bold">Autofit Height</span>
                                  </div>
                                  <p className="text-[9.5px] text-slate-700 font-medium leading-relaxed bg-slate-50/50 p-2 rounded-lg italic border border-slate-100">
                                    {contentLengthMode === 'standard' 
                                      ? (data.summary || "Highly motivated native systems software engineering veteran...") 
                                      : `${data.summary || "Highly motivated native systems software engineering veteran..."} Proficient in organizing team development sprints, managing cross-functional technical stakeholders, and tuning app frame rate bottlenecks near 120Hz refresh targets using customized state containers.`}
                                  </p>
                                </div>

                                <div className="space-y-1.5">
                                  <span className="text-[8.5px] font-bold text-slate-400 uppercase tracking-wider block">Recommended Words & Tips</span>
                                  <div className="space-y-1.5">
                                    {getSimulatedKeywords().map((kw, i) => (
                                      <div key={i} className="bg-white border border-slate-100 p-2.5 rounded-xl space-y-1">
                                        <div className="flex items-center justify-between">
                                          <div className="flex items-center gap-1">
                                            <span className="font-extrabold text-[9.5px] text-slate-900">{kw.keyword}</span>
                                            <span className="text-[7.5px] font-extrabold px-1 rounded-sm bg-red-50 text-red-600 uppercase">
                                              {kw.importance}
                                            </span>
                                          </div>
                                          <span className="text-[7.5px] text-slate-400 bg-slate-50 px-1 rounded uppercase">{kw.category}</span>
                                        </div>
                                        <p className="text-[8.5px] text-slate-500 leading-normal">{kw.explain}</p>
                                        <div className="bg-blue-50/40 p-1.5 rounded border border-blue-100/30">
                                          <span className="text-[7.5px] font-extrabold text-blue-600 uppercase block">✨ INCORPORATION TIP:</span>
                                          <span className="text-[8.5px] text-blue-900 italic font-medium mt-0.5 block leading-normal">{kw.tip}</span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </>
                            ) : (
                              // Cover letter screen complete
                              <div className="space-y-3">
                                <div className="bg-blue-50 border border-blue-100/60 p-3 rounded-2xl space-y-1 text-slate-800">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[8.5px] font-bold text-blue-700 uppercase tracking-widest block">AI Tailor Success</span>
                                    <Badge className="bg-blue-600 text-[8px] h-4 uppercase">{coverLetterTone} Tone</Badge>
                                  </div>
                                  <p className="text-[9px] text-blue-800 leading-relaxed font-semibold">
                                    Generated custom paragraphs referencing your background as an expert native mobile engineer.
                                  </p>
                                </div>

                                <div className="bg-white border border-slate-100 p-3 rounded-2xl space-y-2 max-h-[300px] overflow-y-auto scrollbar-thin">
                                  <div className="flex justify-between items-center pb-1.5 border-b border-slate-100">
                                    <span className="text-[8.5px] font-bold text-slate-400 uppercase">Draft Letter Workspace</span>
                                    <span className="text-[7.5px] text-slate-400">{getSimulatedCoverLetter().split(/\s+/).length} Words</span>
                                  </div>
                                  <pre className="text-[8.5px] font-mono leading-relaxed text-slate-700 whitespace-pre-wrap font-medium">
                                    {getSimulatedCoverLetter()}
                                  </pre>
                                </div>

                                <div className="flex gap-2">
                                  <Button 
                                    size="xs" 
                                    onClick={() => navigator.clipboard.writeText(getSimulatedCoverLetter())}
                                    className="flex-1 bg-slate-100 text-slate-800 text-[8.5px] hover:bg-slate-200 border border-slate-200 h-8 rounded-xl font-bold cursor-pointer"
                                  >
                                    <Copy className="w-3 h-3 mr-1" />
                                    Copy Draft
                                  </Button>
                                  <Button 
                                    size="xs" 
                                    onClick={() => alert("Simulated: Export in PDF Format for Android Devices triggered!")}
                                    className="flex-1 bg-blue-600 text-white text-[8.5px] hover:bg-blue-700 h-8 rounded-xl font-bold cursor-pointer"
                                  >
                                    <Share2 className="w-3 h-3 mr-1" />
                                    Export PDF
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Navigation Pill indicator */}
                      <div className="h-6 flex items-center justify-center bg-slate-50 border-t border-slate-100 select-none">
                        <div className="w-20 h-1 bg-slate-800 rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side Control Workspace */}
                <div className="md:col-span-7 flex flex-col justify-between space-y-4 text-left">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Interactive Controller</span>
                      <Badge variant="secondary" className="text-[9px] bg-slate-100 text-slate-600 uppercase font-black">
                        {activeTool === 'matcher' ? 'Keyword Tool' : 'Cover Letter Generator'}
                      </Badge>
                    </div>

                    {/* Tone selector or dynamic picker */}
                    {activeTool === 'cover_letter' && (
                      <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60 shadow-xs space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-slate-700 flex items-center gap-1.5">
                            <Sliders className="w-3.5 h-3.5 text-blue-600" />
                            Tailored Writing Tone
                          </span>
                          <span className="text-[9px] text-[#4a5568] font-bold uppercase">{coverLetterTone}</span>
                        </div>
                        <p className="text-[9.5px] text-slate-500 leading-normal">
                          Decide the executive delivery style. Different tones structure the introductory hooks and action emphasis strategies.
                        </p>
                        <div className="grid grid-cols-3 gap-2 mt-2">
                          {['confident', 'enthusiastic', 'balanced'].map((tone) => (
                            <button
                              key={tone}
                              onClick={() => {
                                setCoverLetterTone(tone as any);
                                if (simulationState === 'completed') {
                                  // Live refresh complete state immediately
                                  setSimulationState('completed');
                                }
                              }}
                              className={cn(
                                "py-1.5 px-3 rounded-lg text-[9px] font-black border transition-all capitalize cursor-pointer",
                                coverLetterTone === tone 
                                  ? "bg-white text-blue-600 border-blue-200 shadow-sm" 
                                  : "bg-slate-250/20 text-slate-600 border-transparent hover:bg-slate-100"
                              )}
                            >
                              {tone}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Select Job Descriptions buttons */}
                    <div className="space-y-1.5 bg-[#f8fafc] p-4 rounded-2xl border border-slate-200/60 shadow-xxs">
                      <span className="text-[10px] font-black text-slate-700 block">Target Android Role templates</span>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {sampleJDs.map((jd, i) => (
                          <button
                            key={i}
                            onClick={() => handleSelectSampleD(jd.text)}
                            className={cn(
                              "p-2 text-left rounded-xl text-[10px] font-bold border transition-all truncate cursor-pointer",
                              jdInput === jd.text 
                                ? "bg-white text-blue-700 border-blue-200 shadow-sm font-black" 
                                : "bg-slate-100/50 hover:bg-slate-100 text-slate-600 border-slate-200/60"
                            )}
                          >
                            {jd.title}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Job Description input */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-750 block">Paste target Job Specification block</span>
                      <textarea
                        value={jdInput}
                        onChange={(e) => {
                          setJdInput(e.target.value);
                          if (simulationState === 'completed') setSimulationState('idle');
                        }}
                        placeholder="Paste full text requirement of any position you want the AI assistant to inspect or respond to..."
                        className="w-full h-32 p-3 bg-white border border-slate-250 rounded-2xl text-[11px] focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans resize-none text-slate-800"
                      />
                    </div>

                    {/* Simulator Action Trigger Buttons */}
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        onClick={() => {
                          if (!jdInput.trim()) setJdInput(sampleJDs[0].text);
                          setSimulationState('analyzing');
                        }}
                        className="bg-blue-600 hover:bg-blue-750 text-white font-bold text-[11px] h-10 gap-2 rounded-xl shadow-md cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {activeTool === 'matcher' ? 'Run ATS Scanner' : 'Generate Cover Letter'}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSimulationState('idle');
                          setJdInput('');
                          setSimulatedScore(65);
                        }}
                        className="border-slate-200 hover:bg-slate-50 text-[11px] h-10 gap-2 rounded-xl text-slate-600 font-semibold"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset Canvas
                      </Button>
                    </div>

                    {/* Show Height/Compose layout options for Matcher */}
                    {activeTool === 'matcher' && (
                      <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/50 mt-4 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[9.5px] font-black text-slate-900 flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5 text-blue-600" />
                            Reactive height re-render
                          </span>
                          <Badge variant="outline" className="text-[7.5px] bg-white text-slate-500">AutoFit</Badge>
                        </div>
                        <p className="text-[9px] text-slate-500 leading-relaxed">
                          Test how the Jetpack Compose user interface reflows memory layouts upon receiving longer paragraph data from the ViewModel.
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setContentLengthMode('standard')}
                            className={cn(
                              "flex-1 py-1 px-3 rounded-lg text-[8.5px] font-bold border transition-all cursor-pointer",
                              contentLengthMode === 'standard' 
                                ? "bg-white text-blue-600 border-blue-200 shadow-sm" 
                                : "bg-slate-200/40 text-slate-600 border-transparent hover:bg-slate-200/80"
                            )}
                          >
                            Standard Brief Description
                          </button>
                          <button
                            onClick={() => setContentLengthMode('lengthy')}
                            className={cn(
                              "flex-1 py-1 px-3 rounded-lg text-[8.5px] font-bold border transition-all cursor-pointer",
                              contentLengthMode === 'lengthy' 
                                ? "bg-white text-blue-600 border-blue-200 shadow-sm" 
                                : "bg-slate-200/40 text-slate-600 border-transparent hover:bg-slate-200/80"
                            )}
                          >
                            Extended (Scroll Simulation)
                          </button>
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              </motion.div>
            ) : viewMode === 'mvvm' ? (
              // KOTLIN CODE WORKSPACE
              <motion.div
                key={`${activeTool}-mvvm`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="w-full h-full bg-[#0a0c10] overflow-hidden flex flex-col rounded-2xl text-left"
              >
                {/* Kotlin Sandbox File Tabs */}
                <div className="flex items-center justify-between px-6 py-4 bg-[#0d1117] border-b border-slate-800">
                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1">
                    <button
                      onClick={() => setActiveCodeTab('viewModel')}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer",
                        activeCodeTab === 'viewModel' ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                      )}
                    >
                      {activeTool === 'matcher' ? 'ResumeAtsViewModel.kt' : 'CoverLetterViewModel.kt'}
                    </button>
                    <button
                      onClick={() => setActiveCodeTab('screen')}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer",
                        activeCodeTab === 'screen' ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                      )}
                    >
                      {activeTool === 'matcher' ? 'AtsOptimizationScreen.kt' : 'CoverLetterScreen.kt'}
                    </button>
                    <button
                      onClick={() => setActiveCodeTab('api')}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer",
                        activeCodeTab === 'api' ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                      )}
                    >
                      {activeTool === 'matcher' ? 'OpenAiApiService.kt' : 'CoverLetterRepository.kt'}
                    </button>
                  </div>
                  
                  <Button 
                    size="xs" 
                    variant="ghost" 
                    className="text-slate-400 hover:text-white text-[10.5px] px-2.5 h-7.5 gap-1.5 border border-slate-800 hover:bg-slate-800 cursor-pointer"
                    onClick={() => navigator.clipboard.writeText(getKotlinCode())}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy Code File
                  </Button>
                </div>
                
                {/* Scrollable code text */}
                <div className="flex-1 overflow-auto p-6 scrollbar-thin scrollbar-thumb-slate-800">
                  <pre className="text-[11px] font-mono leading-relaxed text-blue-300">
                    <code>{getKotlinCode()}</code>
                  </pre>
                </div>
              </motion.div>
            ) : (
              // OpenAI prompts
              <motion.div
                key={`${activeTool}-prompts`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="w-full h-full bg-[#0a0c10] overflow-hidden flex flex-col rounded-2xl text-left"
              >
                {/* Prompts strategy header selector */}
                <div className="flex items-center justify-between px-6 py-4 bg-[#0d1117] border-b border-slate-800">
                  <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1">
                    <button
                      onClick={() => setActivePromptTab('system')}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer",
                        activePromptTab === 'system' ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"
                      )}
                    >
                      System Prompt (Expert Guidelines)
                    </button>
                    <button
                      onClick={() => setActivePromptTab('user')}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer",
                        activePromptTab === 'user' ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200"
                      )}
                    >
                      User Prompt (Resume Data Variable Tokens)
                    </button>
                  </div>

                  <Button 
                    size="xs" 
                    variant="ghost" 
                    className="text-slate-400 hover:text-white text-[10px] px-2.5 h-7.5 gap-1.5 border border-slate-800 hover:bg-slate-800 cursor-pointer"
                    onClick={() => navigator.clipboard.writeText(getPromptCode())}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy Prompt
                  </Button>
                </div>

                {/* Prompt block body */}
                <div className="flex-1 overflow-auto p-6 scrollbar-thin scrollbar-thumb-slate-800">
                  <pre className="text-[11px] font-mono leading-relaxed text-blue-200 whitespace-pre-wrap">
                    <code>{getPromptCode()}</code>
                  </pre>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Right Side: Professional Consultation & Strategy Sidebar */}
        <div className="lg:col-span-4 flex flex-col justify-between space-y-4 text-left">
          
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Consultation Strategy</h4>
            
            {/* Tone Strategy / System Strategy tips */}
            <div className="bg-amber-50/70 border border-amber-100 p-4 rounded-3xl space-y-3">
              <div className="flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-xs font-black text-amber-900 block">AI Prompt Strategy Details</span>
                  <p className="text-[11px] text-amber-800 leading-normal">
                    {activeTool === 'matcher' 
                      ? "Using bounded JSON payloads prevents the model from injecting off-topic words, facilitating parse operations directly into Kotlin serialization values."
                      : "By passing Top Education and Experience fields into distinct string tokens, we guarantee the OpenAI API creates a cover letter targeting real resume metrics."}
                  </p>
                </div>
              </div>
              <div className="h-px bg-amber-150/50" />
              <div className="text-[10px] text-amber-800 leading-normal italic bg-white/50 p-2.5 rounded-xl border border-amber-100/40">
                {activeTool === 'matcher'
                  ? '"We enforce schema matching on response objects to protect database integrity against edge inputs."'
                  : '"Tailored tones allow candidates to adapt their presentation style effortlessly—Creative vs Serious/Executive."'}
              </div>
            </div>

            {/* Jetpack Compose UI tips */}
            <div className="bg-blue-50/70 border border-blue-150 p-4 rounded-3xl space-y-3">
              <div className="flex items-start gap-3">
                <Layers className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-xs font-black text-blue-900 block">Kotlin Compose Guidelines</span>
                  <p className="text-[11px] text-blue-800 leading-normal">
                    {activeTool === 'matcher'
                      ? "Avoid specifying static layout heights on keyword text blocks. Allow Jetpack Compose to adapt height measurements dynamically during recomposition loops."
                      : "Utilize a scrollable Card component featuring crisp Typography styling so hiring managers can review letters instantly on minimal screen aspect ratios."}
                  </p>
                </div>
              </div>
              <div className="h-px bg-blue-105" />
              <div className="text-[10px] text-blue-800 leading-normal font-sans space-y-1">
                <span className="font-bold">Key Development Checklists:</span>
                <ul className="list-disc pl-4 space-y-0.5 text-[9.5px]">
                  {activeTool === 'matcher' ? (
                    <>
                      <li>Declare dynamic heights with `animateContentSize()`.</li>
                      <li>Define StateFlow bounds inside AtsViewModel.</li>
                    </>
                  ) : (
                    <>
                      <li>Integrate `FilterChip` tone picking chips cleanly.</li>
                      <li>Map dynamic outputs to scroll states.</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="p-4 border border-slate-100 bg-slate-50 rounded-3xl space-y-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Pipeline Benchmarking</span>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-2.5 rounded-2xl border border-slate-200 text-center space-y-0.5 shadow-xxs">
                <span className="text-[9px] text-slate-500 block">Typical Latency</span>
                <span className="text-xs font-black text-green-600 block">~1.4 seconds</span>
              </div>
              <div className="bg-white p-2.5 rounded-2xl border border-slate-200 text-center space-y-0.5 shadow-xxs">
                <span className="text-[9px] text-slate-500 block">Token Cost</span>
                <span className="text-xs font-black text-blue-600 block">&lt;$0.005 / run</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
