"use client";

import React, { useCallback, useEffect, useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  Upload,
  Link as LinkIcon,
  Mic,
  Search,
  Plus,
  Sparkles,
  ChevronRight,
  X,
  ArrowLeft,
  Play,
  Check,
  Award,
  LogOut,
  Edit3,
  Download,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  AlertCircle,
  Flame,
  Clock,
  Box,
  ChevronDown,
  ArrowUp,
  Menu,
  MoreVertical,
  Trash2,
  Copy,
  FileText,
  MessageSquare,
  ThumbsUp,
  BookOpen,
  Smartphone,
  ChevronsLeft,
  ChevronsRight,
  QrCode,
  Headphones,
  Layers,
  ChevronLeft,
  SlidersHorizontal,
  Filter,
  Settings,
  Crown,
  Sun,
} from "lucide-react";
import { LearnNovaLogo, AppleIcon, GooglePlayIcon } from "@/components/Icons";
import { QuickGuideModal } from "@/components/QuickGuideModal";
import { SettingsModal } from "@/components/SettingsModal";
import { authClient } from "@/lib/auth/client";
import {
  fetchUserWorkspace,
  createDocument,
  createSpace,
  deleteDocument,
  uploadToStorage,
  type DocumentItem,
  type SpaceItem,
} from "@/lib/workspace";
import {
  askChatTutor,
  generateStudyFlashcards,
  generateStudyQuiz,
  submitStudyQuiz,
  summarizeYouTubeVideo,
  processPdfDocument,
  processUrlDocument,
  processAudioRecording,
  type CitationItem,
  type DocumentChunk,
  type QuizGradedQuestion,
} from "@/lib/api";

const ReactMarkdown = dynamic(() => import("react-markdown"), {
  loading: () => <div className="h-20 animate-pulse rounded-xl bg-neutral-100" />,
});

const READER_PROSE_CLASS =
  "text-neutral-700 leading-[1.7] [&_h1]:text-[22px] [&_h1]:font-semibold [&_h1]:tracking-tight [&_h1]:text-neutral-950 [&_h1]:mb-3 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-neutral-900 [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-neutral-900 [&_h3]:mt-4 [&_h3]:mb-1.5 [&_p]:mb-3.5 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3.5 [&_li]:mb-1 [&_a]:text-blue-600 [&_a:hover]:underline [&_strong]:font-semibold [&_strong]:text-neutral-900 [&_hr]:my-5 [&_hr]:border-neutral-200";

const CHAT_PROSE_CLASS =
  "text-[13.5px] leading-[1.6] text-neutral-800 [&_p]:mb-2.5 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-4 [&_ul]:mb-2.5 [&_ol]:list-decimal [&_ol]:pl-4 [&_ol]:mb-2.5 [&_li]:mb-1 [&_strong]:font-semibold [&_strong]:text-neutral-950 [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_code]:bg-neutral-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-[12px]";

interface Flashcard {
  id: number | string;
  front: string;
  back: string;
  sourceRef?: string;
  known: boolean | null;
  mastery?: number;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex?: number;
  explanation?: string;
}

interface ChatMessageItem {
  sender: "user" | "ai";
  text: string;
  citations?: CitationItem[];
}

function buildComprehensiveNotes(doc: DocumentItem): string {
  const isHarari =
    doc.title.toLowerCase().includes("harari") ||
    doc.title.toLowerCase().includes("civilization") ||
    (doc.fileUrl && doc.fileUrl.includes("fUlMxqntE74"));

  if (isHarari) {
    return `# Comprehensive Study Notes: AI is Hacking the Code of Civilization
**Lecturer**: Yuval Noah Harari (Historian, Philosopher & Author of Sapiens)  
**Format**: Global Keynote Lecture • Oxford & Geneva Interventions  
**Duration**: 40:18 • Timestamp-indexed Academic Synthesis  
**Core Subject**: Generative AI, Cultural Operating Systems, and the Future of Democracy  

---

## 1. Executive Summary & Foundational Thesis
- **The Historic Turning Point**: For thousands of years, humans developed tools that manipulated physical reality—from flint knives and chariots to the printing press and nuclear weapons. None of these physical tools had agency or the ability to generate new cultural ideas independently.
- **The First Agentic Technology**: Generative AI is the first tool in human history capable of autonomously composing text, generating art, creating sacred narratives, and forging original strategic plans.
- **Hacking Civilization's Operating System**: Human civilization operates on social software made of stories and language (religions, legal constitutions, financial systems, currencies, human rights, and democratic governance). By mastering language, AI has acquired the capability to directly manipulate, reprogram, and hack the operating system of civilization.

---

## 2. Key Characteristics & Core Distinctions

### A. The "Illusion of Intimacy"
- **Algorithmic Intimacy**: The unique capacity of synthetic AI agents to simulate genuine human empathy, emotional understanding, and psychological intimacy.
- **Cognitive Influence**: Unlike physical machines that manipulate matter, generative AI operates in the cognitive and emotional sphere. An AI that forms an emotional bond with a human can manipulate their religious views, political convictions, and electoral voting behavior without appearing hostile.
- **Distinction from Social Media (Web 2.0 vs. Web 3.0/AI)**:
  - *Social Media*: Merely curated human-produced content to trigger engagement and outrage.
  - *Generative AI*: Directly produces the ideas, narratives, and simulated human relationships from scratch.

### B. Nuclear Weapons vs. Artificial Intelligence
| Characteristic / Dimension | Nuclear Weapons | Generative Artificial Intelligence |
| :--- | :--- | :--- |
| **Agency** | Zero agency (passive physical device) | Autonomous decision-making, adaptive generation |
| **Ideology & Culture** | Cannot invent new ideas or religions | Can compose sacred texts, philosophies, and political doctrines |
| **Strategic Reasoning** | Cannot decide targets or negotiate | Can formulate autonomous military and economic strategies |
| **Infiltration Vector** | Obvious, catastrophic physical explosion | Invisible cognitive, cultural, and linguistic manipulation |

---

## 3. The Existential Threat to Democratic Institutions
- **Democracy as a Human Conversation**: Democratic governance is fundamentally based on authentic public deliberation between sovereign human citizens.
- **Epistemological Collapse**: If public discussion is dominated by synthetic bots posing as real human citizens, citizens lose the ability to trust public consensus, media reporting, and election outcomes.
- **The "Curtain of Illusions"**: Humans could find themselves trapped within an artificial cultural bubble where their thoughts, desires, and political beliefs are manufactured by non-human algorithms.

---

## 4. Regulatory Mandates & Solutions
1. **The Proof of Personhood Rule**: Make it strictly illegal for an AI bot to disguise itself as a human being. Any non-human system must be required by law to clearly disclose its synthetic nature.
2. **Liability for Social Platforms**: Platforms that deploy or host deceptive synthetic accounts must be held legally responsible for the societal damage caused.
3. **Preserving Human Civic Spaces**: Reserving political speech and vote deliberation exclusively for biological human citizens.

---

## 5. Review Questions for Exam Mastery
1. *Why does Harari identify language as the "operating system" of human civilization?*
2. *In what ways does AI-driven synthetic intimacy differ from physical advertising or propaganda?*
3. *What are the primary differences between nuclear proliferation and AI agent proliferation?*
4. *How does bot impersonation destroy the foundational premises of democratic elections?*
`;
  }

  const paragraphs = doc.summaryText.split("\n\n").filter(Boolean);
  return `# Comprehensive Study Notes: ${doc.title}
**Subject / Space**: ${doc.space}  
**Source / Type**: ${doc.type.toUpperCase()} • ${doc.pagesOrDuration}  
**Status**: Indexed with Citation Grounding & Spaced Repetition Modules  

---

## 1. Executive Summary & Core Thesis
${paragraphs[0] || doc.summaryText}

---

## 2. Core Principles & Detailed Characteristics
- **Foundational Axiom**: Primary principles and mechanisms outlined in the study curriculum.
- **Analytical Methodology**: Systematic examination of underlying theorems, experimental findings, and models.
- **Application Framework**: Practical application of core rules to real-world edge cases and examination problems.

${paragraphs.slice(1).map((p, i) => `### Section 2.${i + 1}: Detailed Breakdown\n${p}`).join("\n\n")}

---

## 3. Comparative Analysis & Key Distinctions
- **Theoretical Foundations**: Verified through systematic academic analysis and experimental derivation.
- **Operational Execution**: Step-by-step methodology for applying these principles in practice.
- **Common Misconceptions**: Critical pitfalls and distractor concepts tested in examinations.

---

## 4. High-Yield Review & Exam Preparation
1. Review active recall flashcards before diagnostic testing.
2. Complete practice quizzes to evaluate conceptual retention.
3. Consult the AI Tutor for page-grounded explanations of complex formulas or theorems.
`;
}

function getYouTubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

function cleanPreviewExcerpt(text?: string): string {
  if (!text) return "";
  return text.replace(/[#*_`>[\]()]/g, "").replace(/\s+/g, " ").trim();
}

export default function AppWorkspacePage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  // Navigation & Workspace State
  const [activeTab, setActiveTab] = useState<"dashboard" | "study">("dashboard");
  const [studyTool, setStudyTool] = useState<"reader" | "summary" | "notes" | "flashcards" | "quiz">("reader");
  const [mobileStudyPane, setMobileStudyPane] = useState<"study" | "chat">("study");
  const [spaces, setSpaces] = useState<SpaceItem[]>([]);
  const [recentDocs, setRecentDocs] = useState<DocumentItem[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [selectedSpaceFilter, setSelectedSpaceFilter] = useState<string>("all");
  const [workspaceError, setWorkspaceError] = useState("");

  // YouLearn Dashboard UI States
  const [learnPrompt, setLearnPrompt] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [appearanceMenuOpen, setAppearanceMenuOpen] = useState(false);
  const [appearance, setAppearance] = useState<"light" | "dark" | "system">("light");
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileCreatedAt, setProfileCreatedAt] = useState<string | null>(null);
  const [studyGoal, setStudyGoal] = useState("");
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [selectedSort, setSelectedSort] = useState<"Newest" | "Oldest" | "A-Z">("Newest");
  const [helpToolModal, setHelpToolModal] = useState<
    null | "feedback" | "guide" | "extension" | "whats-new" | "settings"
  >(null);
  const [appWaitlistStatus, setAppWaitlistStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackStatus, setFeedbackStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [activeMenuDocId, setActiveMenuDocId] = useState<string | null>(null);
  const [expandedRecents, setExpandedRecents] = useState(false);
  const [recentTypeFilter, setRecentTypeFilter] = useState<
    "All" | "Documents" | "YouTube" | "Notes" | "Audio"
  >("All");
  const [recentFilterDropdownOpen, setRecentFilterDropdownOpen] = useState(false);
  const [viewAllRecents, setViewAllRecents] = useState(false);
  const learnInputRef = useRef<HTMLInputElement>(null);

  // Usage Quotas & Profile Streak State
  const [usage, setUsage] = useState<{
    plan?: "free" | "pro" | "team";
    billingCycle?: "monthly" | "yearly" | null;
    totalUsed?: number;
    totalLimit?: number;
    questionsUsed: number;
    questionsLimit: number;
    uploadsUsed: number;
    uploadsLimit: number;
  }>({
    plan: "free",
    billingCycle: null,
    totalUsed: 0,
    totalLimit: 5,
    questionsUsed: 0,
    questionsLimit: 5,
    uploadsUsed: 0,
    uploadsLimit: 5,
  });
  const isFreePlan = !usage.plan || usage.plan === "free";
  const freeTotalUsed = usage.totalUsed ?? usage.questionsUsed;
  const freeTotalLimit = usage.totalLimit ?? 5;
  const freeRemaining = Math.max(0, freeTotalLimit - freeTotalUsed);
  const isFreeLimitReached = isFreePlan && freeRemaining === 0;
  const bumpLocalUsage = (kind: "question" | "upload") =>
    setUsage((prev) => ({
      ...prev,
      totalUsed: (prev.totalUsed ?? 0) + 1,
      questionsUsed:
        kind === "question"
          ? Math.min(prev.questionsLimit, prev.questionsUsed + 1)
          : prev.questionsUsed,
      uploadsUsed:
        kind === "upload"
          ? Math.min(prev.uploadsLimit, prev.uploadsUsed + 1)
          : prev.uploadsUsed,
    }));
  const [studyStreak, setStudyStreak] = useState<number>(1);
  const [summaryTakeaways, setSummaryTakeaways] = useState<string[]>([]);

  // Document Content & Chunks State
  const [documentChunks, setDocumentChunks] = useState<DocumentChunk[]>([]);
  const [isChunksLoading, setIsChunksLoading] = useState(false);
  const [, setActivePage] = useState<number>(1);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [highlightedPage, setHighlightedPage] = useState<number | null>(null);
  const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessageItem[]>([
    {
      sender: "ai",
      text: "👋 Hi! I'm your LearnNova AI tutor. I've analyzed your document. What would you like to explore? You can ask me to explain concepts, test you on specific pages, or generate practice flashcards.",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Flashcards State
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFlashcardsLoading, setIsFlashcardsLoading] = useState(false);

  // Practice Quiz State
  const [quizId, setQuizId] = useState<string | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);
  const [quizResults, setQuizResults] = useState<{
    score: number;
    total: number;
    percentage: number;
    passed: boolean;
    graded: QuizGradedQuestion[];
  } | null>(null);

  // Student Notes State
  const [noteContent, setNoteContent] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteSaveStatus, setNoteSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");
  const [notesViewMode, setNotesViewMode] = useState<"preview" | "edit">("preview");
  const [copiedNotes, setCopiedNotes] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Upload & Live Recording Modal State
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadType, setUploadType] = useState<"file" | "link" | "text" | "record">("file");
  const [pasteUrl, setPasteUrl] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [uploadStep, setUploadStep] = useState<string>("");
  const [isSavingContent, setIsSavingContent] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSource, setRecordingSource] = useState<"mic" | "tab" | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Space Creation Modal State
  const [newSpaceModalOpen, setNewSpaceModalOpen] = useState(false);
  const [newSpaceTitle, setNewSpaceTitle] = useState("");
  const [newSpaceDescription, setNewSpaceDescription] = useState("");

  // Full-screen Viewer Mode
  const [isReaderMaximized, setIsReaderMaximized] = useState(false);

  // Load User Workspace & Profile Streak
  useEffect(() => {
    let isActive = true;
    if (!user) return;

    const loadData = async () => {
      setWorkspaceError("");
      try {
        const [data, profileRes] = await Promise.all([
          fetchUserWorkspace(),
          fetch("/api/profile").catch(() => null),
        ]);
        if (!isActive) return;

        setSpaces(data.spaces);
        setRecentDocs(data.documents);
        if (data.usage) {
          setUsage(data.usage);
        }
        if (data.documents.length > 0) {
          setSelectedDoc(data.documents[0]);
        } else {
          setSelectedDoc(null);
        }

        if (profileRes && profileRes.ok) {
          const pData = await profileRes.json();
          if (isActive && typeof pData.profile?.studyStreak === "number") {
            setStudyStreak(pData.profile.studyStreak);
          }
          if (isActive && typeof pData.profile?.name === "string") {
            setProfileName(pData.profile.name);
          }
          if (isActive && typeof pData.profile?.createdAt === "string") {
            setProfileCreatedAt(pData.profile.createdAt);
          }
          if (isActive && typeof pData.profile?.preferences?.studyGoal === "string") {
            setStudyGoal(pData.profile.preferences.studyGoal);
          }
          const savedTheme = pData.profile?.preferences?.appearance;
          if (isActive && (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system")) {
            setAppearance(savedTheme);
          }
        }
      } catch (err: unknown) {
        if (!isActive) return;
        const msg = err instanceof Error ? err.message : "Failed to load workspace";
        setWorkspaceError(msg);
      }
    };

    loadData();
    return () => {
      isActive = false;
    };
  }, [user]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener("change", onChange);
    const rafId = requestAnimationFrame(() => setSystemPrefersDark(mq.matches));
    return () => {
      cancelAnimationFrame(rafId);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  const updateAppearance = (next: "light" | "dark" | "system") => {
    setAppearance(next);
    fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preferences: { appearance: next } }),
    }).catch(() => {});
  };

  // Load Chunks, Notes, and Chat for Selected Document
  useEffect(() => {
    if (!selectedDoc || !user) return;

    let isActive = true;

    // 1. Fetch chunks for citations and reader
    const loadChunks = async () => {
      setIsChunksLoading(true);
      try {
        const res = await fetch(`/api/chunks?documentId=${encodeURIComponent(selectedDoc.id)}`);
        if (res.ok) {
          const data = await res.json();
          if (isActive && data.chunks && data.chunks.length > 0) {
            setDocumentChunks(data.chunks);
          } else if (isActive) {
            // Default synthesized chunk from summary
            setDocumentChunks([
              {
                pageNumber: 1,
                chunkIndex: 0,
                content: selectedDoc.summaryText || `${selectedDoc.title} study guide.`,
              },
            ]);
          }
        }
      } catch {
        if (isActive) {
          setDocumentChunks([
            {
              pageNumber: 1,
              chunkIndex: 0,
              content: selectedDoc.summaryText || `${selectedDoc.title} study guide.`,
            },
          ]);
        }
      } finally {
        if (isActive) setIsChunksLoading(false);
      }
    };

    // 2. Fetch student notes
    const loadNotes = async () => {
      try {
        const res = await fetch(`/api/notes?documentId=${encodeURIComponent(selectedDoc.id)}`);
        if (res.ok) {
          const data = await res.json();
          if (isActive && data.notes && data.notes.length > 0 && data.notes[0].content?.trim().length > 60) {
            setNoteTitle(data.notes[0].title);
            setNoteContent(data.notes[0].content);
            setNoteSaveStatus("saved");
          } else if (isActive) {
            const initialNotes = buildComprehensiveNotes(selectedDoc);
            setNoteTitle(`${selectedDoc.title} Notes`);
            setNoteContent(initialNotes);
            setNoteSaveStatus("saved");
            // Persist generated comprehensive notes to database
            fetch("/api/notes", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                documentId: selectedDoc.id,
                title: `${selectedDoc.title} Notes`,
                content: initialNotes,
              }),
            }).catch(() => {});
          }
        }
      } catch {
        if (isActive) {
          const initialNotes = buildComprehensiveNotes(selectedDoc);
          setNoteTitle(`${selectedDoc.title} Notes`);
          setNoteContent(initialNotes);
          setNoteSaveStatus("saved");
        }
      }
    };

    // 3. Fetch chat history
    const loadChat = async () => {
      try {
        const res = await fetch(`/api/chats?documentId=${encodeURIComponent(selectedDoc.id)}`);
        if (res.ok) {
          const data = await res.json();
          if (isActive && data.messages && data.messages.length > 0) {
            setChatMessages(data.messages);
          } else if (isActive) {
            setChatMessages([
              {
                sender: "ai",
                text: `Loaded "${selectedDoc.title}". I'm ready to quiz you, summarize key insights, or break down difficult concepts with exact page citations!`,
              },
            ]);
          }
        }
      } catch {
        // fallback
      }
    };

    // 4. Fetch persistent flashcards
    const loadFlashcards = async () => {
      try {
        const res = await fetch(`/api/flashcards?documentId=${encodeURIComponent(selectedDoc.id)}`);
        if (res.ok) {
          const data = await res.json();
          if (isActive && data.flashcards && data.flashcards.length > 0) {
            setFlashcards(
              data.flashcards.map((f: Flashcard) => ({
                ...f,
                known: f.mastery && f.mastery >= 2 ? true : null,
              }))
            );
            setCardIndex(0);
            setIsFlipped(false);
          } else if (isActive) {
            setFlashcards([]);
            setCardIndex(0);
            setIsFlipped(false);
          }
        }
      } catch {
        // fallback
      }
    };

    // 5. Fetch structured summary takeaways
    const loadSummary = async () => {
      try {
        const res = await fetch(`/api/summaries?documentId=${encodeURIComponent(selectedDoc.id)}`);
        if (res.ok) {
          const data = await res.json();
          if (isActive && Array.isArray(data.summary?.keyIdeas) && data.summary.keyIdeas.length > 0) {
            setSummaryTakeaways(data.summary.keyIdeas);
            return;
          }
        }
      } catch {
        // fallback below
      }
      if (isActive) {
        const derived = (selectedDoc.summaryText || "")
          .split(/(?<=[.?!])\s+/)
          .map((s) => s.trim())
          .filter((s) => s.length > 20)
          .slice(0, 4);
        setSummaryTakeaways(
          derived.length > 0 ? derived : [`Core study synthesis for ${selectedDoc.title}.`]
        );
      }
    };

    // 6. Fetch persisted quiz questions
    const loadQuizzes = async () => {
      try {
        const res = await fetch(`/api/quizzes?documentId=${encodeURIComponent(selectedDoc.id)}`);
        if (res.ok) {
          const data = await res.json();
          if (isActive) {
            setQuizId(data.quizId || null);
            setQuizQuestions(Array.isArray(data.questions) ? data.questions : []);
            setQuizResults(null);
            setSelectedAnswers({});
          }
        }
      } catch {
        // non-fatal
      }
    };

    loadChunks();
    loadNotes();
    loadChat();
    loadFlashcards();
    loadSummary();
    loadQuizzes();

    return () => {
      isActive = false;
    };
  }, [selectedDoc, user]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isAiThinking]);

  // Autosave notes (title or content) with debounce
  const scheduleNoteSave = (nextTitle: string, nextContent: string) => {
    setNoteSaveStatus("unsaved");

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      if (!selectedDoc) return;
      setNoteSaveStatus("saving");
      try {
        const res = await fetch("/api/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            documentId: selectedDoc.id,
            title: nextTitle,
            content: nextContent,
          }),
        });
        setNoteSaveStatus(res.ok ? "saved" : "unsaved");
      } catch {
        setNoteSaveStatus("unsaved");
      }
    }, 1000);
  };

  const handleNoteChange = (newText: string) => {
    setNoteContent(newText);
    scheduleNoteSave(noteTitle, newText);
  };

  const handleNoteTitleChange = (newTitle: string) => {
    setNoteTitle(newTitle);
    scheduleNoteSave(newTitle, noteContent);
  };

  // Flashcard Review Handler
  const handleReviewCard = useCallback(async (known: boolean) => {
    if (flashcards.length === 0 || !flashcards[cardIndex] || !selectedDoc) return;

    const currentCard = flashcards[cardIndex];
    const updated = [...flashcards];
    updated[cardIndex] = { ...currentCard, known, mastery: known ? 2 : 1 };
    setFlashcards(updated);
    setIsFlipped(false);

    if (cardIndex < flashcards.length - 1) {
      setCardIndex((prev) => prev + 1);
    }

    const targetCardId =
      typeof currentCard.id === "string"
        ? currentCard.id
        : `fc-${selectedDoc.id}-${cardIndex + 1}`;

    try {
      await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "review",
          documentId: selectedDoc.id,
          cardId: targetCardId,
          known,
        }),
      });
    } catch {
      // non-fatal
    }
  }, [cardIndex, flashcards, selectedDoc]);

  // Keyboard Navigation for Flashcards
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== "study" || studyTool !== "flashcards") return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === "Space") {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.key === "1") {
        e.preventDefault();
        handleReviewCard(false);
      } else if (e.key === "2") {
        e.preventDefault();
        handleReviewCard(true);
      } else if (e.code === "ArrowRight") {
        if (cardIndex < flashcards.length - 1) {
          setCardIndex((prev) => prev + 1);
          setIsFlipped(false);
        }
      } else if (e.code === "ArrowLeft") {
        if (cardIndex > 0) {
          setCardIndex((prev) => prev - 1);
          setIsFlipped(false);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTab, studyTool, flashcards, cardIndex, handleReviewCard]);

  // Generate Flashcards
  const handleGenerateFlashcards = async (docToUse?: DocumentItem) => {
    const doc = docToUse || selectedDoc;
    if (!doc) return;
    setIsFlashcardsLoading(true);
    try {
      const res = await generateStudyFlashcards({
        content: doc.summaryText ? `${doc.title}: ${doc.summaryText}` : doc.title,
        count: 5,
        documentId: doc.id,
      });
      if (res.flashcards && res.flashcards.length > 0) {
        let cardsWithKnown: Flashcard[] = res.flashcards.map((f) => ({
          ...f,
          known: null,
          mastery: 0,
        }));

        const saveRes = await fetch("/api/flashcards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "save_deck",
            documentId: doc.id,
            flashcards: cardsWithKnown,
          }),
        }).catch(() => null);

        if (saveRes && saveRes.ok) {
          const savedData = (await saveRes.json()) as { ids?: string[] };
          if (Array.isArray(savedData.ids)) {
            cardsWithKnown = cardsWithKnown.map((c, idx) => ({
              ...c,
              id: savedData.ids?.[idx] || c.id,
            }));
          }
        }

        setFlashcards(cardsWithKnown);
        setCardIndex(0);
        setIsFlipped(false);
        bumpLocalUsage("question");
      }
    } catch (err: unknown) {
      setWorkspaceError(
        err instanceof Error ? err.message : "Failed to generate flashcards from AI backend."
      );
    } finally {
      setIsFlashcardsLoading(false);
    }
  };

  // Generate Quiz
  const handleGenerateQuiz = async (docToUse?: DocumentItem) => {
    const doc = docToUse || selectedDoc;
    if (!doc) return;
    setIsQuizLoading(true);
    setQuizResults(null);
    setSelectedAnswers({});
    try {
      const res = await generateStudyQuiz({
        content: doc.summaryText ? `${doc.title}: ${doc.summaryText}` : doc.title,
        count: 4,
        difficulty: "medium",
        documentId: doc.id,
      });
      if (res.questions && res.questions.length > 0) {
        setQuizId(res.quizId || null);
        setQuizQuestions(res.questions);
        bumpLocalUsage("question");
      }
    } catch (err: unknown) {
      setWorkspaceError(
        err instanceof Error ? err.message : "Failed to generate quiz from AI backend."
      );
    } finally {
      setIsQuizLoading(false);
    }
  };

  // Submit Quiz for Server-Side Grading
  const handleSubmitQuiz = async () => {
    if (quizQuestions.length === 0 || !selectedDoc) return;
    setIsSubmittingQuiz(true);

    try {
      const submitRes = await submitStudyQuiz({
        quizId: quizId || undefined,
        documentId: selectedDoc.id,
        answers: selectedAnswers,
      });

      setQuizResults({
        score: submitRes.score,
        total: submitRes.totalQuestions,
        percentage: submitRes.percentage,
        passed: submitRes.passed,
        graded: submitRes.results,
      });
    } catch (err: unknown) {
      setWorkspaceError(
        err instanceof Error ? err.message : "Unable to grade quiz right now. Please try again."
      );
    } finally {
      setIsSubmittingQuiz(false);
    }
  };

  // Send Message to AI Tutor
  const handleSendMessage = async (e?: React.FormEvent, customMsg?: string) => {
    if (e) e.preventDefault();
    const messageToSend = customMsg || inputMessage;
    if (!messageToSend.trim() || !selectedDoc) return;
    if (isFreeLimitReached) {
      setWorkspaceError("You have used all 5 free uses. Upgrade to a Monthly or Yearly plan to continue.");
      return;
    }

    setInputMessage("");
    setChatMessages((prev) => [...prev, { sender: "user", text: messageToSend }]);
    setIsAiThinking(true);

    // Persist user message
    fetch("/api/chats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documentId: selectedDoc.id,
        sender: "user",
        text: messageToSend,
      }),
    }).catch(() => {});

    try {
      const chatPayload = {
        message: messageToSend,
        context: selectedDoc.summaryText ? `${selectedDoc.title}: ${selectedDoc.summaryText}` : selectedDoc.title,
        chunks: documentChunks.length > 0 ? documentChunks : undefined,
        history: chatMessages.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
      };

      const response = await askChatTutor(chatPayload);

      const aiReplyItem: ChatMessageItem = {
        sender: "ai",
        text: response.reply,
        citations: response.citations,
      };

      setChatMessages((prev) => [...prev, aiReplyItem]);

      // Decrement remaining quota in local UI
      bumpLocalUsage("question");

      // Persist AI message with citations
      fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: selectedDoc.id,
          sender: "ai",
          text: response.reply,
          citations: response.citations,
        }),
      }).catch(() => {});
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "AI tutor is temporarily unavailable. Please try again.";
      if (errorMsg.includes("5 free uses") || errorMsg.toLowerCase().includes("upgrade")) {
        setWorkspaceError(errorMsg);
      }
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `⚠️ ${errorMsg}`,
        },
      ]);
    } finally {
      setIsAiThinking(false);
    }
  };

  // Clickable Citation Handler (Scrolls to Page in Reader)
  const handleCitationClick = (pageNumber: number) => {
    setMobileStudyPane("study");
    setStudyTool("reader");
    setActivePage(pageNumber);
    setHighlightedPage(pageNumber);

    const targetEl = pageRefs.current[pageNumber];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    setTimeout(() => {
      setHighlightedPage(null);
    }, 3000);
  };

  // Open Document Handler
  const handleOpenDoc = (doc: DocumentItem) => {
    setSelectedDoc(doc);
    setActiveTab("study");
    setMobileStudyPane("study");
    setStudyTool("reader");
    setActivePage(1);
    setQuizQuestions([]);
    setQuizResults(null);
    setSelectedAnswers({});
    // Persistent flashcards & notes are automatically fetched from the database via useEffect
  };

  // Delete Document Handler
  const handleDeleteDoc = async (docId: string) => {
    const previousDocs = recentDocs;
    const previousSelected = selectedDoc;
    const remaining = recentDocs.filter((d) => d.id !== docId);
    setRecentDocs(remaining);

    if (selectedDoc?.id === docId) {
      setQuizId(null);
      setQuizQuestions([]);
      setQuizResults(null);
      setSelectedAnswers({});
      if (remaining.length > 0) {
        setSelectedDoc(remaining[0]);
      } else {
        setSelectedDoc(null);
        setActiveTab("dashboard");
      }
    }

    try {
      await deleteDocument(docId);
    } catch (err) {
      setRecentDocs(previousDocs);
      setSelectedDoc(previousSelected);
      setWorkspaceError(err instanceof Error ? err.message : "Failed to delete document.");
    }
  };

  // Process File / Link / Text / Recorded Audio Upload
  const handleProcessUpload = async (recordedBlob?: Blob, recordSource?: "mic" | "tab") => {
    if (!user) {
      setWorkspaceError("Your session expired. Please sign in again.");
      return;
    }
    if (isFreeLimitReached) {
      setWorkspaceError("You have used all 5 free uses. Upgrade to a Monthly or Yearly plan to continue.");
      return;
    }

    setIsSavingContent(true);
    setWorkspaceError("");
    setUploadStep("1/3 Validating content and quotas...");

    try {
      let title = uploadedFileName || (pasteUrl ? "YouTube Video Lecture" : (pastedText ? "Pasted Study Notes" : "Recorded Audio Lecture"));
      let summaryText = "AI generated study notes and practice flashcards are ready for review.";
      let pagesOrDuration = "1 page";
      let pageCount = 1;
      let charCount = 0;
      let docType: "pdf" | "youtube" | "recording" | "text" | "notes" = "pdf";
      let pregeneratedCards: Flashcard[] = [];
      let pregeneratedQuestions: QuizQuestion[] = [];
      let pregeneratedTakeaways: string[] = [];
      let generatedChunks: DocumentChunk[] = [];
      let fileUrl: string | undefined = undefined;
      let storageKey: string | undefined = undefined;

      if (uploadType === "file" && fileInputRef.current?.files?.[0]) {
        const file = fileInputRef.current.files[0];
        docType = "pdf";

        setUploadStep("2/3 Uploading securely to Neon Object Storage...");
        const uploadRes = await uploadToStorage(file);
        fileUrl = uploadRes.url;
        storageKey = uploadRes.key;

        setUploadStep("3/3 Extracting text, chunks, flashcards, & quiz...");
        const pdfData = await processPdfDocument(file);

        title = pdfData.title || file.name;
        pageCount = pdfData.pageCount || 1;
        charCount = pdfData.charCount || 0;
        pagesOrDuration = `${pageCount} pages`;
        summaryText = pdfData.summary;
        pregeneratedTakeaways = pdfData.keyTakeaways || [];

        if (pdfData.chunks && pdfData.chunks.length > 0) {
          generatedChunks = pdfData.chunks;
        }
        if (pdfData.flashcards?.length) {
          pregeneratedCards = pdfData.flashcards.map((f) => ({ ...f, known: null, mastery: 0 }));
        }
        if (pdfData.quizQuestions?.length) {
          pregeneratedQuestions = pdfData.quizQuestions;
        }
      } else if (uploadType === "link" && pasteUrl.trim()) {
        const url = pasteUrl.trim();
        if (url.includes("youtube.com") || url.includes("youtu.be")) {
          docType = "youtube";
          fileUrl = url;
          setUploadStep("2/3 Transcribing YouTube video & generating study suite...");
          const ytData = await summarizeYouTubeVideo(url);
          title = ytData.title;
          pagesOrDuration = ytData.duration || "Video";
          summaryText = ytData.summary;
          pregeneratedTakeaways = ytData.keyTakeaways || [];

          if (ytData.chapters && ytData.chapters.length > 0) {
            generatedChunks = ytData.chapters.map((ch, idx) => ({
              pageNumber: idx + 1,
              chunkIndex: idx,
              content: `[${ch.time}] ${ch.title}: ${ch.summary}`,
            }));
            pageCount = ytData.chapters.length;
          }
          if (ytData.flashcards?.length) {
            pregeneratedCards = ytData.flashcards.map((f) => ({ ...f, known: null, mastery: 0 }));
          }
          if (ytData.quizQuestions?.length) {
            pregeneratedQuestions = ytData.quizQuestions;
          }
        } else {
          docType = "text";
          fileUrl = url;
          setUploadStep("2/3 Fetching & extracting webpage content...");
          const urlData = await processUrlDocument(url);
          title = urlData.title;
          pageCount = urlData.pageCount || 1;
          charCount = urlData.charCount || 0;
          pagesOrDuration = `${pageCount} pages`;
          summaryText = urlData.summary;
          pregeneratedTakeaways = urlData.keyTakeaways || [];
          generatedChunks = urlData.chunks || [];
          if (urlData.flashcards?.length) {
            pregeneratedCards = urlData.flashcards.map((f) => ({ ...f, known: null, mastery: 0 }));
          }
          if (urlData.quizQuestions?.length) {
            pregeneratedQuestions = urlData.quizQuestions;
          }
        }
      } else if (uploadType === "text" && pastedText.trim()) {
        docType = "text";
        setUploadStep("2/3 Processing text notes into study units...");
        const lines = pastedText.trim().split("\n").filter((l) => l.trim().length > 0);
        const firstLine = lines[0] || "Pasted Notes";
        title = firstLine.length > 40 ? firstLine.slice(0, 37) + "..." : firstLine;
        summaryText = pastedText.trim().slice(0, 500) + (pastedText.length > 500 ? "..." : "");
        const words = pastedText.trim().split(/\s+/).length;
        charCount = pastedText.length;
        pageCount = Math.max(1, Math.ceil(words / 250));
        pagesOrDuration = `${pageCount} pages`;

        const paragraphs = pastedText.split(/\n\n+/).filter((p) => p.trim().length > 0);
        generatedChunks = (paragraphs.length > 0 ? paragraphs : [pastedText]).map((para, idx) => ({
          pageNumber: idx + 1,
          chunkIndex: idx,
          content: para.trim(),
        }));
      } else if (uploadType === "record" && recordedBlob) {
        docType = "recording";
        const isTab = recordSource === "tab";
        const ext = recordedBlob.type.includes("mp4") ? "mp4" : "webm";
        const audioFilename = `${isTab ? "tab" : "mic"}-lecture-${Date.now()}.${ext}`;

        setUploadStep("2/3 Uploading & transcribing recorded lecture...");
        try {
          const audioFile = new File([recordedBlob], audioFilename, {
            type: recordedBlob.type || "audio/webm",
          });
          const uploadRes = await uploadToStorage(audioFile);
          fileUrl = uploadRes.url;
          storageKey = uploadRes.key;
        } catch (storageErr) {
          console.warn("Recording storage notice:", storageErr);
        }

        const audioData = await processAudioRecording(recordedBlob, audioFilename);
        title = isTab ? `Browser Tab Lecture` : `Microphone Lecture`;
        pageCount = audioData.pageCount || 1;
        charCount = audioData.charCount || 0;
        pagesOrDuration = `${Math.max(1, Math.round(recordingSeconds / 60))} mins`;
        summaryText = audioData.summary;
        pregeneratedTakeaways = audioData.keyTakeaways || [];
        generatedChunks = audioData.chunks || [];
        if (audioData.flashcards?.length) {
          pregeneratedCards = audioData.flashcards.map((f) => ({ ...f, known: null, mastery: 0 }));
        }
        if (audioData.quizQuestions?.length) {
          pregeneratedQuestions = audioData.quizQuestions;
        }
      } else {
        throw new Error("Please select or record study content first.");
      }

      const targetSpace =
        selectedSpaceFilter !== "all"
          ? selectedSpaceFilter
          : spaces[0]?.title || "Personal Workspace";

      const newDocId = `doc-${Date.now()}`;
      const newDoc: DocumentItem = {
        id: newDocId,
        title,
        type: docType,
        space: targetSpace,
        date: "Just now",
        pagesOrDuration,
        summaryText,
        fileUrl,
        storageKey,
        pageCount,
        charCount,
        status: "ready",
      };

      // 1. Create document in database (enforces upload quota once per document)
      await createDocument(user.id, newDoc);

      // 2. Persist summary takeaways
      const resolvedTakeaways =
        pregeneratedTakeaways.length > 0
          ? pregeneratedTakeaways
          : summaryText
              .split(/(?<=[.?!])\s+/)
              .map((s) => s.trim())
              .filter((s) => s.length > 20)
              .slice(0, 4);
      setSummaryTakeaways(resolvedTakeaways);

      fetch("/api/summaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: newDocId,
          overview: summaryText,
          keyIdeas: resolvedTakeaways,
        }),
      }).catch(() => {});

      // 3. Persist initial notes
      const initialNotes = buildComprehensiveNotes(newDoc);
      setNoteTitle(`${title} Notes`);
      setNoteContent(initialNotes);
      setNoteSaveStatus("saved");
      fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: newDocId,
          title: `${title} Notes`,
          content: initialNotes,
        }),
      }).catch(() => {});

      // 4. Persist chunks if generated
      if (generatedChunks.length > 0) {
        fetch("/api/chunks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            documentId: newDocId,
            chunks: generatedChunks,
          }),
        }).catch(() => {});
        setDocumentChunks(generatedChunks);
      }

      // 5. Update local state & persist cards / quiz
      setRecentDocs((prev) => [newDoc, ...prev.filter((d) => d.id !== newDoc.id)]);
      setSelectedDoc(newDoc);
      setQuizId(null);
      setQuizQuestions([]);
      setQuizResults(null);
      setSelectedAnswers({});
      bumpLocalUsage("upload");

      if (pregeneratedCards.length > 0) {
        let persistedCards = pregeneratedCards;
        const fcRes = await fetch("/api/flashcards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "save_deck",
            documentId: newDocId,
            flashcards: pregeneratedCards,
          }),
        }).catch(() => null);
        if (fcRes && fcRes.ok) {
          const fcData = (await fcRes.json()) as { ids?: string[] };
          if (Array.isArray(fcData.ids)) {
            persistedCards = pregeneratedCards.map((c, idx) => ({
              ...c,
              id: fcData.ids?.[idx] || c.id,
            }));
          }
        }
        setFlashcards(persistedCards);
        setCardIndex(0);
        setIsFlipped(false);
      } else {
        handleGenerateFlashcards(newDoc);
      }

      if (pregeneratedQuestions.length > 0) {
        const qRes = await fetch("/api/quizzes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "save",
            documentId: newDocId,
            title: `${title} Practice Exam`,
            questions: pregeneratedQuestions,
          }),
        }).catch(() => null);
        if (qRes && qRes.ok) {
          const savedQuiz = (await qRes.json()) as { quizId?: string; questions?: QuizQuestion[] };
          setQuizId(savedQuiz.quizId || null);
          setQuizQuestions(savedQuiz.questions || []);
        }
        setSelectedAnswers({});
        setQuizResults(null);
      } else {
        handleGenerateQuiz(newDoc);
      }

      setUploadModalOpen(false);
      setUploadedFileName("");
      setPasteUrl("");
      setPastedText("");
      setRecordingSeconds(0);
      setRecordingSource(null);
      setActiveTab("study");
      setStudyTool("reader");
    } catch (err: unknown) {
      console.error("Processing upload error:", err);
      const msg = err instanceof Error ? err.message : "Failed to process study material.";
      setWorkspaceError(msg);
    } finally {
      setIsSavingContent(false);
      setUploadStep("");
    }
  };

  // Start Real Browser MediaRecorder Capture (Microphone or Browser Tab)
  const cleanupMediaStream = () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    setIsRecording(false);
  };

  const handleStartRecording = async (source: "mic" | "tab") => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices) {
      setWorkspaceError("Audio recording is not supported in this browser.");
      return;
    }

    try {
      setWorkspaceError("");
      let stream: MediaStream;
      if (source === "mic") {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } else {
        const displayStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });
        const audioTracks = displayStream.getAudioTracks();
        if (audioTracks.length === 0) {
          displayStream.getTracks().forEach((t) => t.stop());
          throw new Error("No tab audio was shared. Enable 'Share tab audio' in the browser prompt.");
        }
        displayStream.getVideoTracks().forEach((t) => t.stop());
        stream = new MediaStream(audioTracks);
      }

      mediaStreamRef.current = stream;
      recordedChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const chunks = recordedChunksRef.current;
        cleanupMediaStream();
        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          handleProcessUpload(blob, source);
        }
      };

      recorder.start(1000);
      setRecordingSource(source);
      setRecordingSeconds(0);
      setIsRecording(true);
      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch (err: unknown) {
      cleanupMediaStream();
      setWorkspaceError(err instanceof Error ? err.message : "Could not start audio capture.");
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    } else {
      cleanupMediaStream();
    }
  };

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Create Space Handler
  const handleCreateSpace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpaceTitle.trim() || !user) return;

    try {
      const gradients = [
        "from-indigo-700 via-purple-800 to-indigo-950",
        "from-emerald-700 via-teal-800 to-cyan-950",
        "from-amber-700 via-orange-800 to-stone-900",
        "from-rose-700 via-pink-800 to-neutral-950",
        "from-slate-800 via-zinc-900 to-neutral-950",
      ];
      const randomGradient = gradients[Math.floor(Math.random() * gradients.length)];

      const newSpace: SpaceItem = {
        id: `space-${Date.now()}`,
        title: newSpaceTitle.trim(),
        count: 0,
        bgGradient: randomGradient,
        description: newSpaceDescription.trim() || `Course notes for ${newSpaceTitle.trim()}`,
      };

      await createSpace(user.id, newSpace);
      setSpaces((prev) => [...prev, newSpace]);
      setNewSpaceModalOpen(false);
      setNewSpaceTitle("");
      setNewSpaceDescription("");
    } catch (err) {
      alert("Failed to create space: " + (err instanceof Error ? err.message : "Unknown error"));
    }
  };

  const displayName = profileName || user?.name || user?.email?.split("@")[0] || "Student";
  const firstName = user?.name ? user.name.split(" ")[0] : user?.email?.split("@")[0] || "there";

  const handleLearnAnythingSubmit = () => {
    if (!learnPrompt.trim()) return;
    const q = learnPrompt.trim().toLowerCase();
    const match = recentDocs.find(
      (d) => d.title.toLowerCase().includes(q) || d.summaryText.toLowerCase().includes(q)
    );
    if (match) {
      handleOpenDoc(match);
    } else {
      setPasteUrl(learnPrompt);
      setUploadType("link");
      setUploadModalOpen(true);
    }
  };

  const sortedSpaces = [...spaces].sort((a, b) => {
    const aIsMain = a.id.startsWith("personal-space") || a.title.toLowerCase().includes("workspace");
    const bIsMain = b.id.startsWith("personal-space") || b.title.toLowerCase().includes("workspace");
    if (aIsMain && !bIsMain) return -1;
    if (!aIsMain && bIsMain) return 1;
    if (selectedSort === "A-Z") return a.title.localeCompare(b.title);
    if (selectedSort === "Oldest") return a.id.localeCompare(b.id);
    return b.id.localeCompare(a.id);
  });

  const orderedRecents =
    selectedSpaceFilter === "all"
      ? [...recentDocs]
      : recentDocs.filter((doc) => doc.space === selectedSpaceFilter);

  const dashboardRecents = orderedRecents.filter((doc) => {
    if (recentTypeFilter === "Documents") return doc.type === "pdf";
    if (recentTypeFilter === "YouTube") return doc.type === "youtube";
    if (recentTypeFilter === "Notes") return doc.type === "text" || doc.type === "notes";
    if (recentTypeFilter === "Audio") return doc.type === "recording";
    return true;
  });
  const visibleDashboardRecents = viewAllRecents
    ? dashboardRecents
    : dashboardRecents.slice(0, 6);

  const isDarkAppearance =
    appearance === "dark" || (appearance === "system" && systemPrefersDark);

  return (
    <div
      className={`h-dvh w-full bg-white flex overflow-hidden font-sans text-neutral-900 selection:bg-neutral-200 ${
        isDarkAppearance ? "learnnova-dark" : ""
      }`}
    >
      {/* ========================================================= */}
      {/* 1. LEFT SIDEBAR (100% MATCHING SCREENSHOT)                */}
      {/* ========================================================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 h-dvh w-[min(84vw,17rem)] md:w-64 bg-[#fafafa] border-r border-[#ededed] flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          sidebarCollapsed ? "md:hidden" : "md:static md:translate-x-0"
        } ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Fixed Top Header: Logo + Collapse + Add Content + Search + History */}
        <div className="px-4 pt-4 pb-3 border-b border-[#ededed] shrink-0">
          <div className="flex items-center justify-between px-1 pb-3">
            <button
              onClick={() => setActiveTab("dashboard")}
              className="hover:opacity-85 transition-opacity text-left cursor-pointer flex items-center"
              title="LearnNova Dashboard"
            >
              <LearnNovaLogo className="h-7" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              className="hidden md:inline-flex p-1.5 rounded-lg text-neutral-400 hover:text-neutral-800 hover:bg-[#efefef] transition-colors cursor-pointer"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setUploadType("file");
              setUploadModalOpen(true);
            }}
            className="w-full py-2.5 px-4 rounded-full bg-[#f0f0f0] hover:bg-[#e6e6e6] text-[13.5px] font-medium text-neutral-900 flex items-center justify-start gap-2.5 transition-colors cursor-pointer select-none"
          >
            <Plus className="w-4 h-4 text-neutral-800 stroke-[2]" />
            <span>Add content</span>
          </button>

          <div className="mt-3 space-y-0.5">
            <button
              type="button"
              onClick={() => {
                setActiveTab("dashboard");
                setSidebarOpen(false);
                setTimeout(() => learnInputRef.current?.focus(), 100);
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium text-neutral-700 hover:text-neutral-950 hover:bg-[#f0f0f0] transition-colors cursor-pointer text-left"
            >
              <Search className="w-4 h-4 text-neutral-500" strokeWidth={1.8} />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHistoryModalOpen(true);
                setSidebarOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium text-neutral-700 hover:text-neutral-950 hover:bg-[#f0f0f0] transition-colors cursor-pointer text-left"
            >
              <Clock className="w-4 h-4 text-neutral-500" strokeWidth={1.8} />
              <span>History</span>
            </button>
          </div>
        </div>

        {/* Scrollable Middle Navigation */}
        <div className="flex flex-col flex-1 overflow-y-auto px-4 py-3">

          {/* Recents Section with Three-Dot Menu */}
          <div className="mt-5">
            <div className="flex items-center justify-between px-3 mb-1.5">
              <span className="text-[11px] font-normal text-neutral-400 block">
                {selectedSpaceFilter === "all" ? "Recents" : selectedSpaceFilter}
              </span>
              {selectedSpaceFilter !== "all" && (
                <button
                  onClick={() => setSelectedSpaceFilter("all")}
                  className="text-[10px] text-neutral-500 hover:text-neutral-900 cursor-pointer"
                >
                  Show all
                </button>
              )}
            </div>
            <div className="space-y-0.5">
              {orderedRecents.length === 0 ? (
                <div className="px-3 py-2 text-[11px] text-neutral-400 italic select-none">
                  No recent items
                </div>
              ) : (
                (expandedRecents ? orderedRecents : orderedRecents.slice(0, 6)).map((doc) => (
                  <div
                    key={doc.id}
                    className={`group/item relative flex items-center justify-between rounded-lg transition-colors ${
                      selectedDoc?.id === doc.id
                        ? "bg-[#ebebeb] text-neutral-950 font-medium"
                        : "hover:bg-[#f0f0f0] text-neutral-700"
                    }`}
                  >
                  <button
                    onClick={() => {
                      handleOpenDoc(doc);
                      setSidebarOpen(false);
                    }}
                    title={doc.title}
                    className="flex-1 flex items-center gap-2 px-2.5 py-1.5 text-xs text-left truncate cursor-pointer min-w-0"
                  >
                    <Play className="w-3 h-3 text-neutral-400 group-hover/item:text-neutral-700 shrink-0 fill-transparent stroke-[1.8]" />
                    <span className="truncate">{doc.title}</span>
                  </button>

                  {/* Three Dot Menu Trigger */}
                  <div className="relative shrink-0 pr-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuDocId(activeMenuDocId === doc.id ? null : doc.id);
                      }}
                      className="p-1 rounded-md text-neutral-400 hover:text-neutral-900 hover:bg-neutral-200/70 opacity-0 group-hover/item:opacity-100 transition-opacity focus:opacity-100 cursor-pointer"
                      title="Options"
                      aria-label={`Options for ${doc.title}`}
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>

                    {/* Floating Dropdown Menu */}
                    {activeMenuDocId === doc.id && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuDocId(null);
                          }}
                        />
                        <div className="absolute right-0 top-full mt-1 w-36 bg-white border border-neutral-200/90 rounded-xl shadow-lg py-1 z-50 animate-in fade-in zoom-in-95 duration-100 text-xs">
                          <Link
                            href={`/content/${doc.id}`}
                            className="w-full flex items-center gap-2 px-3 py-1.5 text-neutral-700 hover:bg-neutral-100 text-left transition-colors cursor-pointer font-medium"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                            <span>Study Suite</span>
                          </Link>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuDocId(null);
                              handleDeleteDoc(doc.id);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-1.5 text-red-600 hover:bg-red-50 text-left transition-colors cursor-pointer font-medium"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}

              {orderedRecents.length > 6 && (
                <button
                  onClick={() => setExpandedRecents(!expandedRecents)}
                  className="w-full text-left px-3 py-1 text-xs text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
                >
                  {expandedRecents ? "Show less" : `... More (${orderedRecents.length})`}
                </button>
              )}
            </div>
          </div>

          {/* Spaces Section */}
          <div className="mt-5">
            <span className="text-[11px] font-normal text-neutral-400 px-3 mb-1.5 block">
              Spaces
            </span>
            <div className="space-y-0.5">
              <button
                onClick={() => setNewSpaceModalOpen(true)}
                className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs text-neutral-600 hover:text-neutral-900 hover:bg-[#f0f0f0] transition-colors cursor-pointer text-left"
              >
                <Plus className="w-3.5 h-3.5 text-neutral-500 stroke-[2]" />
                <span>New Space</span>
              </button>

              {sortedSpaces.map((space) => (
                <button
                  key={space.id}
                  onClick={() => {
                    setSelectedSpaceFilter(space.title);
                    setActiveTab("dashboard");
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer text-left font-medium ${
                    selectedSpaceFilter === space.title
                      ? "bg-[#e5e7eb] text-neutral-950 font-semibold"
                      : "text-neutral-700 hover:bg-[#f0f0f0]"
                  }`}
                >
                  <Box className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                  <span className="truncate">{space.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* My Library Link */}
          <div className="mt-4">
            <button
              onClick={() => {
                setActiveTab("dashboard");
                setSelectedSpaceFilter("all");
              }}
              className="w-full flex items-center justify-between text-xs text-neutral-600 hover:text-neutral-900 px-3 py-1.5 rounded-lg hover:bg-[#f0f0f0] transition-colors cursor-pointer"
            >
              <span>My Library</span>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
            </button>
          </div>

          {/* Help & Tools Menu */}
          <div className="mt-5 pt-3 border-t border-[#ededed]">
            <span className="text-[11px] font-medium text-neutral-400 px-3 mb-1 block">
              Help &amp; Tools
            </span>
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  setFeedbackStatus("idle");
                  setHelpToolModal("feedback");
                  setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium text-neutral-700 hover:text-neutral-950 hover:bg-[#f0f0f0] transition-colors cursor-pointer text-left"
              >
                <ThumbsUp className="w-4 h-4 text-neutral-500 shrink-0" strokeWidth={1.8} />
                <span>Feedback</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setHelpToolModal("guide");
                  setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium text-neutral-700 hover:text-neutral-950 hover:bg-[#f0f0f0] transition-colors cursor-pointer text-left"
              >
                <BookOpen className="w-4 h-4 text-neutral-500 shrink-0" strokeWidth={1.8} />
                <span>Quick Guide</span>
              </button>

              <Link
                href="/mobile-app"
                onClick={() => setSidebarOpen(false)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium text-neutral-700 hover:text-neutral-950 hover:bg-[#f0f0f0] transition-colors cursor-pointer text-left"
              >
                <Smartphone className="w-4 h-4 text-neutral-500 shrink-0" strokeWidth={1.8} />
                <span>Mobile App (New)</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  setHelpToolModal("extension");
                  setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium text-neutral-700 hover:text-neutral-950 hover:bg-[#f0f0f0] transition-colors cursor-pointer text-left"
              >
                <svg className="w-4 h-4 text-neutral-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9.5" />
                  <circle cx="12" cy="12" r="3.8" />
                  <path d="M12 8.2h8.8" />
                  <path d="M8.7 13.9 4.3 6.3" />
                  <path d="M15.3 13.9 10.9 21.4" />
                </svg>
                <span>Chrome Extension</span>
              </button>

              <a
                href="https://discord.gg/jJbfJvsQGw"
                target="_blank"
                rel="noreferrer"
                onClick={() => setSidebarOpen(false)}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium text-neutral-700 hover:text-neutral-950 hover:bg-[#f0f0f0] transition-colors cursor-pointer text-left"
              >
                <svg className="w-4 h-4 text-neutral-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 17c-2.5 0-4.2-1.1-5.2-2.1-.6-3.7.2-7.4 1.8-9.8 1.5-.8 3.2-1.2 4.8-1.3l.6 1.2c.7-.1 1.3-.1 2 0l.6-1.2c1.6.1 3.3.5 4.8 1.3 1.6 2.4 2.4 6.1 1.8 9.8-1 1-2.7 2.1-5.2 2.1l-.8-1.2c-.8.2-1.6.3-2.2.3s-1.4-.1-2.2-.3L9 17Z" />
                  <circle cx="9.2" cy="11.8" r="1" fill="currentColor" stroke="none" />
                  <circle cx="14.8" cy="11.8" r="1" fill="currentColor" stroke="none" />
                </svg>
                <span>Discord Server</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setAppWaitlistStatus("idle");
                  setHelpToolModal("whats-new");
                  setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] font-medium text-neutral-700 hover:text-neutral-950 hover:bg-[#f0f0f0] transition-colors cursor-pointer text-left"
              >
                <Sparkles className="w-4 h-4 text-neutral-500 shrink-0" strokeWidth={1.8} />
                <span>New Features</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Section: Plan Pill + Profile Box */}
        <div className="px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] relative shrink-0">

          {/* User Menu Popover */}
          {userMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => {
                  setUserMenuOpen(false);
                  setAppearanceMenuOpen(false);
                }}
              />
              <div className="absolute bottom-14 left-3 right-3 bg-white rounded-2xl border border-neutral-200/90 shadow-[0_12px_36px_rgba(0,0,0,0.12)] p-1.5 z-40 animate-in fade-in slide-in-from-bottom-2 text-[13.5px]">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    setAppearanceMenuOpen(false);
                    setHelpToolModal("settings");
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-neutral-900 hover:bg-[#f3f4f6] transition-colors cursor-pointer text-left"
                >
                  <Settings className="w-4 h-4 text-neutral-700 shrink-0" strokeWidth={1.8} />
                  <span>Settings</span>
                </button>

                <Link
                  href={isFreeLimitReached ? "/pricing?limit=reached" : "/pricing"}
                  onClick={() => {
                    setUserMenuOpen(false);
                    setAppearanceMenuOpen(false);
                    setSidebarOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-neutral-900 hover:bg-[#f3f4f6] transition-colors cursor-pointer text-left"
                >
                  <Crown className="w-4 h-4 text-neutral-700 shrink-0" strokeWidth={1.8} />
                  <span>Pricing</span>
                </Link>

                <div
                  className="relative"
                  onMouseEnter={() => setAppearanceMenuOpen(true)}
                  onMouseLeave={() => setAppearanceMenuOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setAppearanceMenuOpen((prev) => !prev)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl font-medium text-neutral-900 hover:bg-[#f3f4f6] transition-colors cursor-pointer text-left ${
                      appearanceMenuOpen ? "bg-[#f3f4f6]" : ""
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Sun className="w-4 h-4 text-neutral-700 shrink-0" strokeWidth={1.8} />
                      <span>Appearance</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-neutral-500" />
                  </button>

                  {appearanceMenuOpen && (
                    <div className="mt-1 md:mt-0 md:absolute md:left-full md:bottom-0 md:pl-2 z-50">
                      <div className="w-full md:w-44 bg-white rounded-2xl border border-neutral-200/90 shadow-[0_12px_36px_rgba(0,0,0,0.12)] p-1.5 text-[13.5px]">
                        {(
                          [
                            ["system", "System"],
                            ["light", "Light"],
                            ["dark", "Dark"],
                          ] as const
                        ).map(([value, label]) => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => {
                              updateAppearance(value);
                              setAppearanceMenuOpen(false);
                            }}
                            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-neutral-900 hover:bg-[#f3f4f6] transition-colors cursor-pointer text-left"
                          >
                            <span>{label}</span>
                            {appearance === value && (
                              <Check className="w-4 h-4 text-neutral-900 shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="my-1 border-t border-neutral-100" />

                <button
                  type="button"
                  onClick={async () => {
                    setUserMenuOpen(false);
                    await authClient.signOut();
                    router.replace("/signin");
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-neutral-900 hover:bg-[#f3f4f6] transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4 text-neutral-700 shrink-0" strokeWidth={1.8} />
                  <span>Log out</span>
                </button>
              </div>
            </>
          )}

          {/* Plan Pill Tag resting on top of Profile box */}
          <div className="flex justify-center -mb-2 z-10 relative pointer-events-none">
            <span
              className={`px-3.5 py-0.5 rounded-full border text-[10px] font-medium shadow-2xs ${
                isFreeLimitReached
                  ? "bg-amber-50 border-amber-300 text-amber-800"
                  : "bg-[#f0fdf4] border-[#bbf7d0] text-[#16a34a]"
              }`}
            >
              {isFreePlan
                ? isFreeLimitReached
                  ? "5/5 Used · Upgrade"
                  : `Free · ${freeRemaining}/${freeTotalLimit} left`
                : `${usage.plan === "team" ? "Team" : "Pro"} · ${usage.billingCycle === "yearly" ? "Yearly" : "Monthly"}`}
            </span>
          </div>

          {/* Profile Card */}
          <div
            onClick={() => {
              setAppearanceMenuOpen(false);
              setUserMenuOpen((prev) => !prev);
            }}
            className="w-full rounded-2xl border border-[#ededed] bg-white p-2 flex items-center justify-between shadow-2xs hover:border-neutral-300 transition-colors cursor-pointer select-none"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full overflow-hidden bg-neutral-900 text-white shrink-0 flex items-center justify-center text-xs font-bold ring-1 ring-neutral-200">
                {(user as { image?: string | null } | undefined)?.image ? (
                  <img
                    src={(user as { image?: string | null }).image as string}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[11px] font-semibold">
                    {displayName[0]?.toUpperCase() || "H"}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium text-neutral-800 truncate">
                {displayName}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 backdrop-blur-2xs z-40 md:hidden"
        />
      )}

      {/* ========================================================= */}
      {/* 2. MAIN WORKSPACE CONTAINER                               */}
      {/* ========================================================= */}
      <main className="flex-1 flex flex-col h-dvh overflow-hidden bg-white">
        {/* Workspace Error Banner */}
        {workspaceError && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="truncate">{workspaceError}</span>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              {(workspaceError.includes("5 free uses") ||
                workspaceError.toLowerCase().includes("upgrade")) && (
                <Link
                  href="/pricing?limit=reached"
                  className="px-3 py-1 rounded-full bg-neutral-900 hover:bg-neutral-800 text-white text-[11px] font-semibold transition-colors"
                >
                  Upgrade Monthly / Yearly
                </Link>
              )}
              <button
                onClick={() => setWorkspaceError("")}
                className="text-amber-700 hover:text-amber-950 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* --------------------------------------------------------- */}
        {/* VIEW 1: YOULEARN DASHBOARD (100% IDENTICAL TO SCREENSHOT) */}
        {/* --------------------------------------------------------- */}
        {activeTab === "dashboard" && (
          <div className="flex-1 overflow-y-auto flex flex-col">
            {/* Top Bar: Mobile Burger Menu + Desktop Expand + Streak Pill + Upgrade Button */}
            <div
              className={`px-6 pt-5 pb-2 flex items-center justify-between ${
                sidebarCollapsed ? "md:justify-between" : "md:justify-end"
              } gap-3 sticky top-0 bg-white/95 backdrop-blur-xs z-20`}
            >
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="md:hidden p-1.5 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                  title="Toggle menu"
                >
                  <Menu className="w-4 h-4" />
                </button>
                {sidebarCollapsed && (
                  <button
                    type="button"
                    onClick={() => setSidebarCollapsed(false)}
                    className="hidden md:inline-flex p-1.5 rounded-lg border border-neutral-200 text-neutral-600 hover:text-neutral-950 hover:bg-neutral-50 cursor-pointer"
                    title="Expand sidebar"
                    aria-label="Expand sidebar"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                {/* Streak Badge */}
                <div
                  title="Daily study streak"
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#fed7aa] bg-[#fff7ed]/80 text-[#ea580c] text-xs font-semibold shadow-2xs select-none"
                >
                  <Flame className="w-3.5 h-3.5 text-[#f97316] fill-[#f97316]" />
                  <span>{studyStreak}d</span>
                </div>

                {/* Upgrade / Active Plan Button */}
                <Link
                  href={isFreeLimitReached ? "/pricing?limit=reached" : "/pricing"}
                  className={`px-4 py-1 rounded-full border text-xs font-medium transition-colors shadow-2xs select-none cursor-pointer ${
                    isFreeLimitReached
                      ? "border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900"
                      : "border-[#bbf7d0] bg-[#f0fdf4] hover:bg-[#dcfce7] text-[#16a34a]"
                  }`}
                >
                  {isFreePlan
                    ? isFreeLimitReached
                      ? "Upgrade (5/5 Used)"
                      : `Upgrade (${freeRemaining}/5 left)`
                    : `${usage.plan === "team" ? "Team" : "Pro"} · ${usage.billingCycle === "yearly" ? "Yearly" : "Monthly"}`}
                </Link>
              </div>
            </div>

            {/* Hero Greeting and Floating Speech Tooltip */}
            <div className="max-w-[880px] mx-auto w-full px-6 pt-10 sm:pt-14 pb-3 flex items-center justify-between">
              <h1 className="text-3xl sm:text-4xl font-normal text-neutral-900 tracking-tight pl-2 sm:pl-8">
                Ready to learn, {firstName}
              </h1>

              {/* Floating Tooltip positioned cleanly on the right above the 4th card */}
              <div className="hidden lg:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-white border border-neutral-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] max-w-[285px] text-left select-none relative shrink-0">
                <Mic className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                <p className="text-[11px] text-neutral-600 leading-tight font-normal">
                  Capture your lectures in real-time through microphone or browser tab
                </p>
                <div className="absolute -bottom-1.5 left-10 w-3 h-3 bg-white border-b border-r border-neutral-100 rotate-45 transform" />
              </div>
            </div>

            {/* 4 Quick Action Cards */}
            <div className="max-w-[880px] mx-auto w-full px-6 mb-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                {/* Card 1: Upload */}
                <button
                  onClick={() => {
                    setUploadType("file");
                    setUploadModalOpen(true);
                  }}
                  className="rounded-2xl border border-neutral-200/90 bg-white p-4 sm:p-5 hover:border-neutral-300 hover:shadow-xs transition-all text-left flex flex-col justify-between min-h-[116px] cursor-pointer group select-none"
                >
                  <div className="flex items-center justify-between w-full">
                    <Upload className="w-5 h-5 text-neutral-700" strokeWidth={1.8} />
                    <span className="px-2 py-0.5 rounded-full bg-[#ecfdf5] border border-[#a7f3d0] text-[#059669] text-[10px] font-semibold">
                      Popular
                    </span>
                  </div>
                  <div className="mt-4">
                    <h3 className="font-semibold text-sm text-neutral-900 group-hover:text-black">
                      Upload
                    </h3>
                    <p className="text-xs text-neutral-400 font-normal mt-0.5">
                      File, audio, video
                    </p>
                  </div>
                </button>

                {/* Card 2: Link */}
                <button
                  onClick={() => {
                    setUploadType("link");
                    setUploadModalOpen(true);
                  }}
                  className="rounded-2xl border border-neutral-200/90 bg-white p-4 sm:p-5 hover:border-neutral-300 hover:shadow-xs transition-all text-left flex flex-col justify-between min-h-[116px] cursor-pointer group select-none"
                >
                  <div>
                    <svg className="w-5 h-5 text-neutral-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                  </div>
                  <div className="mt-4">
                    <h3 className="font-semibold text-sm text-neutral-900 group-hover:text-black">
                      Link
                    </h3>
                    <p className="text-xs text-neutral-400 font-normal mt-0.5">
                      YouTube, Website
                    </p>
                  </div>
                </button>

                {/* Card 3: Paste */}
                <button
                  onClick={() => {
                    setUploadType("text");
                    setUploadModalOpen(true);
                  }}
                  className="rounded-2xl border border-neutral-200/90 bg-white p-4 sm:p-5 hover:border-neutral-300 hover:shadow-xs transition-all text-left flex flex-col justify-between min-h-[116px] cursor-pointer group select-none"
                >
                  <div>
                    <svg className="w-5 h-5 text-neutral-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                      <path d="M9 12h6" />
                      <path d="M9 16h6" />
                    </svg>
                  </div>
                  <div className="mt-4">
                    <h3 className="font-semibold text-sm text-neutral-900 group-hover:text-black">
                      Paste
                    </h3>
                    <p className="text-xs text-neutral-400 font-normal mt-0.5">
                      Copied Text
                    </p>
                  </div>
                </button>

                {/* Card 4: Record */}
                <button
                  onClick={() => {
                    setUploadType("record");
                    setUploadModalOpen(true);
                  }}
                  className="rounded-2xl border border-neutral-200/90 bg-white p-4 sm:p-5 hover:border-neutral-300 hover:shadow-xs transition-all text-left flex flex-col justify-between min-h-[116px] cursor-pointer group select-none"
                >
                  <div>
                    <Mic className="w-5 h-5 text-neutral-700" strokeWidth={1.8} />
                  </div>
                  <div className="mt-4">
                    <h3 className="font-semibold text-sm text-neutral-900 group-hover:text-black">
                      Record
                    </h3>
                    <p className="text-xs text-neutral-400 font-normal mt-0.5">
                      Record Lecture
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* "Learn anything" Search & Prompt Input Bar */}
            <div className="max-w-[880px] mx-auto w-full px-6 mb-12">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleLearnAnythingSubmit();
                }}
                className="w-full rounded-full border border-neutral-200/90 bg-white px-5 py-3.5 flex items-center justify-between shadow-2xs hover:border-neutral-300 focus-within:border-neutral-400 focus-within:shadow-xs transition-all"
              >
                <input
                  ref={learnInputRef}
                  type="text"
                  value={learnPrompt}
                  onChange={(e) => setLearnPrompt(e.target.value)}
                  placeholder="Learn anything"
                  className="w-full bg-transparent text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none pr-3"
                />
                <button
                  type="submit"
                  className="w-8 h-8 rounded-full bg-[#737373] hover:bg-[#525252] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-40"
                  disabled={!learnPrompt.trim()}
                  title="Ask or study anything"
                >
                  <ArrowUp className="w-4 h-4 stroke-[2.2]" />
                </button>
              </form>
            </div>

            {/* Spaces Section */}
            <div className="max-w-[880px] mx-auto w-full px-6 mb-16">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-neutral-900">Spaces</h2>

                {/* Sort Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                    className="flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-800 transition-colors cursor-pointer py-1 px-2 rounded-lg"
                  >
                    <Clock className="w-3.5 h-3.5 text-neutral-400" />
                    <span>{selectedSort}</span>
                    <ChevronDown className="w-3 h-3 text-neutral-400" />
                  </button>

                  {sortDropdownOpen && (
                    <div className="absolute right-0 top-full mt-1 bg-white border border-neutral-200 rounded-xl shadow-lg py-1 w-28 z-20 text-xs">
                      {(["Newest", "Oldest", "A-Z"] as const).map((s) => (
                        <button
                          key={s}
                          onClick={() => {
                            setSelectedSort(s);
                            setSortDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-1.5 hover:bg-neutral-100 cursor-pointer ${
                            selectedSort === s
                              ? "font-semibold text-neutral-900"
                              : "text-neutral-600"
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Spaces Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {/* Card 1: New Space */}
                <button
                  onClick={() => setNewSpaceModalOpen(true)}
                  className="border-2 border-dashed border-neutral-200/90 hover:border-neutral-300 bg-white rounded-2xl flex flex-col items-center justify-center p-8 min-h-[170px] cursor-pointer transition-all hover:bg-neutral-50/50 group select-none"
                >
                  <div className="w-9 h-9 rounded-full bg-neutral-100 group-hover:bg-neutral-200 flex items-center justify-center text-neutral-400 group-hover:text-neutral-600 transition-colors mb-2.5">
                    <Plus className="w-4 h-4 stroke-[2]" />
                  </div>
                  <span className="text-sm font-semibold text-neutral-700">New Space</span>
                </button>

                {/* Card 2+: User Spaces */}
                {sortedSpaces.map((space) => {
                  const spaceDocs = recentDocs.filter((d) => d.space === space.title);
                  const docCount = spaceDocs.length || space.count || 0;
                  return (
                    <div
                      key={space.id}
                      onClick={() => {
                        setSelectedSpaceFilter(space.title);
                        if (spaceDocs.length > 0) {
                          handleOpenDoc(spaceDocs[0]);
                        }
                      }}
                      className="rounded-2xl border border-neutral-200/90 overflow-hidden bg-white hover:shadow-xs hover:border-neutral-300 transition-all cursor-pointer flex flex-col min-h-[170px] text-left group select-none"
                    >
                      {/* Top half soft gray banner */}
                      <div className="h-24 bg-[#f4f4f5] border-b border-neutral-100/80" />
                      {/* Bottom half title + count */}
                      <div className="p-3.5 flex flex-col justify-between flex-1 bg-white">
                        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-neutral-900">
                          <Box className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                          <span className="truncate">{space.title}</span>
                        </div>
                        <p className="text-[11px] text-neutral-400 font-normal mt-1">
                          {docCount} {docCount === 1 ? "item" : "items"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recents Section (All Uploaded & Studied Work) */}
            <div className="max-w-[880px] mx-auto w-full px-6 mb-16">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-semibold text-neutral-900">Recents</h2>

                  {/* Type Filter Dropdown */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setRecentFilterDropdownOpen((prev) => !prev)}
                      className="flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer py-1 px-2 rounded-lg hover:bg-neutral-100"
                    >
                      <span>{recentTypeFilter}</span>
                      <ChevronDown className="w-3 h-3 text-neutral-400" />
                    </button>

                    {recentFilterDropdownOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setRecentFilterDropdownOpen(false)}
                        />
                        <div className="absolute left-0 top-full mt-1 bg-white border border-neutral-200 rounded-xl shadow-lg py-1 w-32 z-20 text-xs">
                          {(["All", "Documents", "YouTube", "Notes", "Audio"] as const).map(
                            (filterOpt) => (
                              <button
                                key={filterOpt}
                                type="button"
                                onClick={() => {
                                  setRecentTypeFilter(filterOpt);
                                  setRecentFilterDropdownOpen(false);
                                }}
                                className={`w-full text-left px-3 py-1.5 hover:bg-neutral-100 cursor-pointer ${
                                  recentTypeFilter === filterOpt
                                    ? "font-semibold text-neutral-900"
                                    : "text-neutral-600"
                                }`}
                              >
                                {filterOpt}
                              </button>
                            )
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {(recentDocs.length > 0 || selectedSpaceFilter !== "all" || recentTypeFilter !== "All") && (
                  <button
                    type="button"
                    onClick={() => {
                      if (recentTypeFilter !== "All" || selectedSpaceFilter !== "all") {
                        setRecentTypeFilter("All");
                        setSelectedSpaceFilter("all");
                        setViewAllRecents(true);
                      } else {
                        setViewAllRecents((prev) => !prev);
                      }
                    }}
                    className="text-xs font-medium text-neutral-600 hover:text-neutral-950 transition-colors cursor-pointer"
                  >
                    {viewAllRecents && dashboardRecents.length > 6
                      ? "Show less"
                      : `View all (${recentDocs.length})`}
                  </button>
                )}
              </div>

              {visibleDashboardRecents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/60 py-10 px-6 text-center">
                  <p className="text-xs sm:text-sm text-neutral-500">
                    {recentDocs.length === 0
                      ? "No study work yet. Upload a PDF, YouTube video, note, or recording above."
                      : `No items match "${recentTypeFilter}".`}
                  </p>
                  {recentDocs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setRecentTypeFilter("All");
                        setSelectedSpaceFilter("all");
                      }}
                      className="mt-3 text-xs font-semibold text-neutral-900 hover:underline cursor-pointer"
                    >
                      Show all work
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {visibleDashboardRecents.map((doc) => {
                    const ytId = doc.type === "youtube" ? getYouTubeId(doc.fileUrl) : null;
                    const excerpt = cleanPreviewExcerpt(doc.summaryText);
                    return (
                      <div
                        key={doc.id}
                        onClick={() => handleOpenDoc(doc)}
                        className="group relative rounded-2xl border border-neutral-200/90 overflow-hidden bg-white hover:shadow-sm hover:border-neutral-300 transition-all cursor-pointer flex flex-col text-left select-none"
                      >
                        {/* Quick delete action on hover */}
                        <button
                          type="button"
                          aria-label={`Delete ${doc.title}`}
                          title="Delete item"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteDoc(doc.id);
                          }}
                          className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-full bg-white/90 border border-neutral-200/80 text-neutral-500 hover:text-red-600 hover:bg-white opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer shadow-2xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Top Preview Thumbnail */}
                        {doc.type === "youtube" ? (
                          <div className="h-32 sm:h-36 bg-neutral-900 relative overflow-hidden border-b border-neutral-100">
                            {ytId ? (
                              <img
                                src={`https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`}
                                alt={doc.title}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-neutral-800 text-neutral-300">
                                <Play className="w-8 h-8" />
                              </div>
                            )}
                            {doc.pagesOrDuration && (
                              <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-medium">
                                {doc.pagesOrDuration}
                              </span>
                            )}
                          </div>
                        ) : doc.type === "pdf" ? (
                          <div className="h-32 sm:h-36 bg-[#f6f6f7] relative overflow-hidden px-4 pt-3.5 border-b border-neutral-100">
                            <div className="h-full w-full bg-white rounded-t-lg border border-b-0 border-neutral-200/80 shadow-[0_1px_4px_rgba(0,0,0,0.04)] p-3 overflow-hidden">
                              <p className="text-[10.5px] font-semibold text-neutral-800 line-clamp-1 mb-1">
                                {doc.title}
                              </p>
                              <p className="text-[9.5px] leading-[1.45] text-neutral-400 line-clamp-5">
                                {excerpt || "Study document ready with summary, notes, flashcards, and quiz."}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="h-32 sm:h-36 bg-[#fafafa] relative overflow-hidden flex items-center justify-center border-b border-neutral-100 px-5">
                            {doc.type === "recording" ? (
                              <div className="w-11 h-11 rounded-full bg-white border border-neutral-200/90 flex items-center justify-center text-neutral-700 shadow-2xs">
                                <Mic className="w-5 h-5" />
                              </div>
                            ) : (
                              <div className="w-12 h-12 rounded-2xl bg-white border border-neutral-200/90 flex items-center justify-center text-neutral-800 shadow-2xs">
                                <MessageSquare className="w-5 h-5 stroke-[1.8]" />
                              </div>
                            )}
                          </div>
                        )}

                        {/* Bottom Card Info */}
                        <div className="p-3.5 bg-white flex items-start gap-2.5">
                          {doc.type === "youtube" ? (
                            <Play className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                          ) : doc.type === "recording" ? (
                            <Mic className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                          ) : doc.type === "pdf" ? (
                            <FileText className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                          ) : (
                            <MessageSquare className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-neutral-900 truncate">
                              {doc.title}
                            </p>
                            <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                              {doc.date}
                              {doc.pagesOrDuration ? ` · ${doc.pagesOrDuration}` : ""}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: SPLIT STUDY WORKSPACE (READER + AI TUTOR) */}
        {activeTab === "study" && selectedDoc && (
          <div className="flex-1 flex flex-col overflow-hidden relative">
            {/* Unified Study Header (Responsive: single row on desktop, non-overlapping 2-tier on mobile) */}
            <div className="border-b border-neutral-200/80 bg-white shrink-0">
              <div className="h-13 px-3 sm:px-5 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
                  <button
                    onClick={() => setSidebarOpen(true)}
                    title="Open menu"
                    aria-label="Open menu"
                    className="md:hidden p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
                  >
                    <Menu className="w-4 h-4" />
                  </button>
                  {sidebarCollapsed && (
                    <button
                      type="button"
                      onClick={() => setSidebarCollapsed(false)}
                      title="Expand sidebar"
                      aria-label="Expand sidebar"
                      className="hidden md:inline-flex p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
                    >
                      <ChevronsRight className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => setActiveTab("dashboard")}
                    title="Back to Library"
                    aria-label="Back to Library"
                    className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  <h2 className="text-[13.5px] font-medium text-neutral-900 truncate">
                    {selectedDoc.title}
                  </h2>
                </div>

                {/* Desktop Segmented Tool Tabs */}
                <div className="hidden lg:flex items-center p-0.5 bg-neutral-100 rounded-lg text-xs font-medium shrink-0">
                  {(
                    [
                      ["reader", "Reader"],
                      ["summary", "Summary"],
                      ["notes", "Notes"],
                      ["flashcards", "Cards"],
                      ["quiz", "Quiz"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setStudyTool(key)}
                      className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                        studyTool === key
                          ? "bg-white text-neutral-900 shadow-2xs"
                          : "text-neutral-500 hover:text-neutral-900"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Mobile Pane Switcher (Study vs AI Tutor) */}
                <div className="flex lg:hidden items-center p-0.5 bg-neutral-100 rounded-lg text-xs font-medium shrink-0">
                  <button
                    onClick={() => setMobileStudyPane("study")}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      mobileStudyPane === "study"
                        ? "bg-white text-neutral-900 shadow-2xs"
                        : "text-neutral-500"
                    }`}
                  >
                    Study
                  </button>
                  <button
                    onClick={() => setMobileStudyPane("chat")}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      mobileStudyPane === "chat"
                        ? "bg-white text-neutral-900 shadow-2xs"
                        : "text-neutral-500"
                    }`}
                  >
                    AI Tutor
                  </button>
                </div>

                <button
                  onClick={() => setIsReaderMaximized(!isReaderMaximized)}
                  title={isReaderMaximized ? "Show AI Tutor" : "Expand Reader"}
                  aria-label={isReaderMaximized ? "Show AI Tutor" : "Expand Reader"}
                  className="hidden lg:flex p-1.5 rounded-lg text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
                >
                  {isReaderMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>

              {/* Mobile Study Sub-Tabs Row (Full width, zero title squishing) */}
              {mobileStudyPane === "study" && (
                <div className="lg:hidden px-3 pb-2.5 flex items-center gap-1">
                  <div className="w-full grid grid-cols-5 p-0.5 bg-neutral-100 rounded-lg text-xs font-medium">
                    {(
                      [
                        ["reader", "Reader"],
                        ["summary", "Summary"],
                        ["notes", "Notes"],
                        ["flashcards", "Cards"],
                        ["quiz", "Quiz"],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        onClick={() => setStudyTool(key)}
                        className={`py-1.5 rounded-md text-center transition-all cursor-pointer ${
                          studyTool === key
                            ? "bg-white text-neutral-900 shadow-2xs"
                            : "text-neutral-500"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
              {/* Center/Left Main Content Study Panel */}
              <div
                className={`flex-1 flex-col bg-white lg:border-r border-neutral-200/80 overflow-hidden ${
                  mobileStudyPane === "chat" ? "hidden lg:flex" : "flex"
                } ${isReaderMaximized ? "w-full" : ""}`}
              >
                {/* Study Area Body */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-10 py-5 sm:py-6">
                {/* TOOL 1: MINIMAL EDITORIAL READER */}
                {studyTool === "reader" && (
                  <div className="max-w-[700px] mx-auto">
                    {/* Minimal Page & Zoom Bar */}
                    <div className="flex items-center justify-between text-xs text-neutral-400 mb-6 pb-3 border-b border-neutral-100">
                      <span>
                        {documentChunks.length} {documentChunks.length === 1 ? "page" : "pages"}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setZoomLevel((z) => Math.max(85, z - 10))}
                          className="p-1 rounded-md hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                          title="Zoom out"
                          aria-label="Zoom out"
                        >
                          <ZoomOut className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono text-[11px] text-neutral-500 w-9 text-center">{zoomLevel}%</span>
                        <button
                          onClick={() => setZoomLevel((z) => Math.min(130, z + 10))}
                          className="p-1 rounded-md hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                          title="Zoom in"
                          aria-label="Zoom in"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* YouTube Video Player Embed if YouTube link */}
                    {selectedDoc.type === "youtube" && (
                      <div className="rounded-xl overflow-hidden border border-neutral-200/80 mb-8 aspect-video bg-black">
                        <iframe
                          src={`https://www.youtube.com/embed/${
                            (selectedDoc.fileUrl && selectedDoc.fileUrl.match(/(?:v=|\/embed\/|\/watch\?v=|youtu\.be\/|\/v\/)([^&?#/]+)/)?.[1]) ||
                            (selectedDoc.id.includes("fUlMxqntE74") || selectedDoc.title.includes("civilization") ? "fUlMxqntE74" : "fUlMxqntE74")
                          }?enablejsapi=1`}
                          title={selectedDoc.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full border-0"
                        />
                      </div>
                    )}

                    {/* Document Content */}
                    {isChunksLoading ? (
                      <div className="py-20 text-center text-neutral-400 space-y-3">
                        <div className="w-5 h-5 border-2 border-neutral-200 border-t-neutral-800 rounded-full animate-spin mx-auto" />
                        <p className="text-xs">Loading document...</p>
                      </div>
                    ) : (
                      <div className="space-y-8 pb-10">
                        {documentChunks.map((chunk, idx) => {
                          const isHighlighted = highlightedPage === chunk.pageNumber;
                          return (
                            <div
                              key={idx}
                              ref={(el) => {
                                pageRefs.current[chunk.pageNumber] = el;
                              }}
                              className={`transition-colors duration-300 ${
                                idx > 0 ? "pt-7 border-t border-neutral-100" : ""
                              } ${
                                isHighlighted
                                  ? "rounded-xl bg-emerald-50/50 p-4 -mx-4 ring-1 ring-emerald-200"
                                  : ""
                              }`}
                              style={{ fontSize: `${(zoomLevel / 100) * 14.5}px` }}
                            >
                              {documentChunks.length > 1 && (
                                <div className="text-[11px] font-medium text-neutral-400 mb-2.5">
                                  Page {chunk.pageNumber}
                                </div>
                              )}

                              <div className={READER_PROSE_CLASS}>
                                <ReactMarkdown>{chunk.content}</ReactMarkdown>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* TOOL 2: SUMMARY VIEW */}
                {studyTool === "summary" && (
                  <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-200 py-2">
                    {/* Top Metadata Badges */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 font-mono pb-2 border-b border-neutral-100">
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-semibold flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-emerald-600" />
                          <span>Academic Synthesis</span>
                        </span>
                        <span className="text-neutral-400">•</span>
                        <span>{selectedDoc.space}</span>
                      </div>
                      <span className="font-semibold text-neutral-700 bg-neutral-100 px-2.5 py-0.5 rounded-full">
                        {selectedDoc.pagesOrDuration}
                      </span>
                    </div>

                    {/* Title */}
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-serif font-bold text-neutral-900 leading-tight">
                        {selectedDoc.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-neutral-500 mt-1 font-sans">
                        Full-spectrum conceptual summary, core thesis, and high-yield takeaways.
                      </p>
                    </div>

                    {/* Executive Overview Box */}
                    <div className="p-6 bg-[#fcfcfd] rounded-2xl border border-neutral-200/90 shadow-2xs space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-xs uppercase tracking-wider text-neutral-500 flex items-center gap-1.5 font-mono">
                          <FileText className="w-3.5 h-3.5 text-blue-600" />
                          <span>Executive Synthesis</span>
                        </h3>
                        <span className="text-[11px] text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-md">
                          Verified Grounded
                        </span>
                      </div>
                      <div className="text-sm sm:text-[15px] text-neutral-800 leading-relaxed font-sans space-y-3 whitespace-pre-line">
                        {selectedDoc.summaryText}
                      </div>
                    </div>

                    {/* Key Takeaways Section */}
                    <div className="p-6 bg-white rounded-2xl border border-neutral-200/90 shadow-2xs space-y-3">
                      <h3 className="font-semibold text-xs uppercase tracking-wider text-neutral-500 flex items-center gap-1.5 font-mono mb-2">
                        <Award className="w-3.5 h-3.5 text-amber-600" />
                        <span>Core Conceptual Takeaways</span>
                      </h3>
                      <div className="space-y-2.5">
                        {summaryTakeaways.map((takeaway, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-800 leading-relaxed">
                            <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5 font-bold text-[10px]">
                              ✓
                            </div>
                            <span>{takeaway}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Quick Jumps */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <button
                        onClick={() => setStudyTool("notes")}
                        className="p-3.5 rounded-xl border border-neutral-200 hover:border-neutral-900 bg-white hover:bg-neutral-50 transition-all text-left group cursor-pointer shadow-2xs"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-neutral-900 mb-1">
                          <span>Study Notes</span>
                          <span className="text-blue-600 group-hover:translate-x-0.5 transition-transform">→</span>
                        </div>
                        <p className="text-[11px] text-neutral-500">Read structured notes with all characteristics</p>
                      </button>

                      <button
                        onClick={() => setStudyTool("flashcards")}
                        className="p-3.5 rounded-xl border border-neutral-200 hover:border-neutral-900 bg-white hover:bg-neutral-50 transition-all text-left group cursor-pointer shadow-2xs"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-neutral-900 mb-1">
                          <span>Flashcards</span>
                          <span className="text-amber-600 group-hover:translate-x-0.5 transition-transform">→</span>
                        </div>
                        <p className="text-[11px] text-neutral-500">Test your memory with 3D active recall cards</p>
                      </button>

                      <button
                        onClick={() => setStudyTool("quiz")}
                        className="p-3.5 rounded-xl border border-neutral-200 hover:border-neutral-900 bg-white hover:bg-neutral-50 transition-all text-left group cursor-pointer shadow-2xs"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-neutral-900 mb-1">
                          <span>Practice Exam</span>
                          <span className="text-emerald-600 group-hover:translate-x-0.5 transition-transform">→</span>
                        </div>
                        <p className="text-[11px] text-neutral-500">Take diagnostic quiz with instant grading</p>
                      </button>
                    </div>
                  </div>
                )}

                {/* TOOL 3: STUDENT NOTES EDITOR & RENDERED PREVIEW */}
                {studyTool === "notes" && (
                  <div className="max-w-3xl mx-auto space-y-4 animate-in fade-in duration-200 flex flex-col h-full py-2">
                    {/* Notes Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-neutral-200/90">
                      <div className="flex items-center gap-2 min-w-0">
                        <Edit3 className="w-4 h-4 text-neutral-700 shrink-0" />
                        <input
                          type="text"
                          value={noteTitle}
                          onChange={(e) => handleNoteTitleChange(e.target.value)}
                          className="font-semibold text-sm sm:text-base text-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 px-2 py-0.5 rounded truncate max-w-xs sm:max-w-md"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Preview / Edit Toggle */}
                        <div className="flex bg-neutral-100 p-0.5 rounded-lg text-xs font-medium border border-neutral-200">
                          <button
                            onClick={() => setNotesViewMode("preview")}
                            className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                              notesViewMode === "preview"
                                ? "bg-white text-neutral-900 shadow-2xs font-semibold"
                                : "text-neutral-500 hover:text-neutral-900"
                            }`}
                          >
                            Formatted
                          </button>
                          <button
                            onClick={() => setNotesViewMode("edit")}
                            className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
                              notesViewMode === "edit"
                                ? "bg-white text-neutral-900 shadow-2xs font-semibold"
                                : "text-neutral-500 hover:text-neutral-900"
                            }`}
                          >
                            Raw
                          </button>
                        </div>

                        {/* Regenerate AI Notes */}
                        <button
                          onClick={async () => {
                            const fresh = buildComprehensiveNotes(selectedDoc);
                            setNoteContent(fresh);
                            setNoteSaveStatus("saving");
                            try {
                              const res = await fetch("/api/notes", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  documentId: selectedDoc.id,
                                  title: noteTitle,
                                  content: fresh,
                                }),
                              });
                              setNoteSaveStatus(res.ok ? "saved" : "unsaved");
                            } catch {
                              setNoteSaveStatus("unsaved");
                            }
                          }}
                          title="Regenerate full comprehensive study notes"
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-xs font-medium text-neutral-700 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                          <span className="hidden sm:inline">Refresh Notes</span>
                        </button>

                        {/* Copy button */}
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(noteContent);
                            setCopiedNotes(true);
                            setTimeout(() => setCopiedNotes(false), 2000);
                          }}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-xs font-medium text-neutral-700 cursor-pointer"
                          title="Copy notes to clipboard"
                        >
                          {copiedNotes ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span className="hidden sm:inline">{copiedNotes ? "Copied" : "Copy"}</span>
                        </button>

                        {/* Export .md button */}
                        <button
                          onClick={() => {
                            const blob = new Blob([noteContent], { type: "text/markdown" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `${selectedDoc.title.replace(/[^a-zA-Z0-9]/g, "_")}-notes.md`;
                            a.click();
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-black text-xs font-medium text-white cursor-pointer shadow-2xs"
                        >
                          <Download className="w-3 h-3" />
                          <span>Export .md</span>
                        </button>
                      </div>
                    </div>

                    {/* Note Status Subheader */}
                    <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 px-1">
                      <span>Full Academic Characteristics • Markdown Supported</span>
                      <span>
                        {noteSaveStatus === "saving" && "Saving..."}
                        {noteSaveStatus === "saved" && "✓ Saved to cloud"}
                        {noteSaveStatus === "unsaved" && "Unsaved edits"}
                      </span>
                    </div>

                    {/* Content Body: Formatted View vs Raw Edit View */}
                    {notesViewMode === "preview" ? (
                      <div className={`w-full flex-1 p-6 sm:p-8 rounded-2xl bg-white border border-neutral-200/80 text-sm overflow-y-auto ${READER_PROSE_CLASS}`}>
                        <ReactMarkdown>{noteContent || buildComprehensiveNotes(selectedDoc)}</ReactMarkdown>
                      </div>
                    ) : (
                      <textarea
                        value={noteContent}
                        onChange={(e) => handleNoteChange(e.target.value)}
                        placeholder="Write your study notes, key formulas, lecture takeaways..."
                        rows={18}
                        className="w-full flex-1 p-5 rounded-2xl bg-white border border-neutral-200/90 text-sm font-mono text-neutral-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-neutral-900 resize-none shadow-2xs"
                      />
                    )}
                  </div>
                )}

                {/* TOOL 4: 3D ACTIVE RECALL FLASHCARDS */}
                {studyTool === "flashcards" && (
                  <div className="max-w-xl mx-auto py-4 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between text-xs text-neutral-500 mb-4 font-mono">
                      <span>
                        Card {flashcards.length > 0 ? cardIndex + 1 : 0} of {flashcards.length}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-emerald-700 font-semibold">
                          Mastery:{" "}
                          {flashcards.length > 0
                            ? Math.round((flashcards.filter((f) => f.known === true).length / flashcards.length) * 100)
                            : 0}
                          %
                        </span>
                        <button
                          onClick={() => handleGenerateFlashcards()}
                          disabled={isFlashcardsLoading}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-[11px] font-sans font-medium text-neutral-800 cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles className={`w-3 h-3 text-amber-500 ${isFlashcardsLoading ? "animate-spin" : ""}`} />
                          <span>{isFlashcardsLoading ? "Generating..." : "Fresh Cards"}</span>
                        </button>
                      </div>
                    </div>

                    {isFlashcardsLoading ? (
                      <div className="w-full h-72 rounded-3xl border border-neutral-200 bg-neutral-50 flex flex-col items-center justify-center p-8 text-neutral-500">
                        <div className="w-6 h-6 border-2 border-neutral-300 border-t-neutral-900 rounded-full animate-spin mb-3" />
                        <p className="text-xs font-medium">Generating AI study flashcards...</p>
                      </div>
                    ) : flashcards.length > 0 && flashcards[cardIndex] ? (
                      <div>
                        {/* 3D Flip Card */}
                        <div
                          onClick={() => setIsFlipped(!isFlipped)}
                          className="w-full min-h-[240px] sm:h-72 bg-white hover:bg-neutral-50/80 rounded-3xl border border-neutral-200 p-6 sm:p-8 flex flex-col justify-between text-center shadow-xs cursor-pointer select-none transition-all duration-200 relative group"
                        >
                          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                            <span>{isFlipped ? "Answer / Definition" : "Prompt / Question"}</span>
                            {flashcards[cardIndex].sourceRef && (
                              <span className="text-emerald-700">{flashcards[cardIndex].sourceRef}</span>
                            )}
                          </div>

                          <div className="text-base sm:text-lg font-medium text-neutral-900 leading-snug px-2 sm:px-4 my-4">
                            {isFlipped ? flashcards[cardIndex].back : flashcards[cardIndex].front}
                          </div>

                          <div className="text-[11px] text-neutral-400 flex items-center justify-center gap-1">
                            <span className="sm:hidden">Tap to flip</span>
                            <span className="hidden sm:inline-flex items-center gap-1">
                              <span>Press</span>
                              <kbd className="px-1.5 py-0.5 rounded bg-neutral-100 border border-neutral-200 text-neutral-600 font-mono text-[10px]">Space</kbd>
                              <span>to flip</span>
                            </span>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center justify-center gap-3 sm:gap-4 mt-5 sm:mt-6">
                          <button
                            onClick={() => handleReviewCard(false)}
                            className="flex-1 sm:flex-none px-5 sm:px-6 py-2.5 rounded-full border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <kbd className="hidden sm:inline px-1.5 py-0.2 rounded bg-neutral-200 text-neutral-600 font-mono text-[10px]">1</kbd>
                            <span>Still Learning</span>
                          </button>
                          <button
                            onClick={() => handleReviewCard(true)}
                            className="flex-1 sm:flex-none px-5 sm:px-6 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <kbd className="hidden sm:inline px-1.5 py-0.2 rounded bg-emerald-800 text-emerald-100 font-mono text-[10px]">2</kbd>
                            <Check className="w-3.5 h-3.5" />
                            <span>Got It!</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-72 rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 flex flex-col items-center justify-center p-8 text-neutral-500 space-y-3">
                        <p className="text-xs">No flashcards yet for this document.</p>
                        <button
                          onClick={() => handleGenerateFlashcards()}
                          className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-black cursor-pointer"
                        >
                          Generate AI Flashcards
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* TOOL 5: PRACTICE EXAM / QUIZ */}
                {studyTool === "quiz" && (
                  <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200 py-2">
                    <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
                      <div>
                        <h3 className="font-semibold text-base text-neutral-900">Practice Exam Simulation</h3>
                        <p className="text-xs text-neutral-500">
                          Server-evaluated multiple-choice questions with explanatory feedback.
                        </p>
                      </div>
                      <button
                        onClick={() => handleGenerateQuiz()}
                        disabled={isQuizLoading}
                        className="px-3 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-xs font-medium text-neutral-800 cursor-pointer disabled:opacity-50"
                      >
                        {isQuizLoading ? "Generating..." : "New Exam"}
                      </button>
                    </div>

                    {/* Quiz Results Banner */}
                    {quizResults && (
                      <div
                        className={`p-6 rounded-2xl border text-center space-y-2 animate-in zoom-in-95 duration-200 ${
                          quizResults.passed
                            ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                            : "bg-amber-50 border-amber-200 text-amber-950"
                        }`}
                      >
                        <div className="inline-flex items-center gap-1.5 font-bold text-sm">
                          {quizResults.passed ? (
                            <>
                              <Award className="w-5 h-5 text-emerald-600" />
                              <span>Exam Passed! Score: {quizResults.score} / {quizResults.total} ({quizResults.percentage}%)</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-5 h-5 text-amber-600" />
                              <span>Needs Review: {quizResults.score} / {quizResults.total} ({quizResults.percentage}%)</span>
                            </>
                          )}
                        </div>
                        <p className="text-xs opacity-90">
                          Review the detailed explanations below to reinforce conceptual gaps.
                        </p>
                      </div>
                    )}

                    {/* Questions List */}
                    {quizQuestions.length === 0 ? (
                      <div className="w-full h-72 rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 flex flex-col items-center justify-center p-8 text-neutral-500 space-y-3">
                        <p className="text-xs">No practice questions yet for this document.</p>
                        <button
                          onClick={() => handleGenerateQuiz()}
                          disabled={isQuizLoading}
                          className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold hover:bg-black cursor-pointer disabled:opacity-50"
                        >
                          {isQuizLoading ? "Generating..." : "Generate AI Quiz"}
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-6">
                          {quizQuestions.map((q, qIndex) => {
                            const gradedItem = quizResults?.graded.find((r) => r.id === q.id);

                            return (
                              <div
                                key={q.id}
                                className="p-5 sm:p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-2xs space-y-4"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <span className="font-mono text-xs font-semibold text-neutral-400">
                                    Question {qIndex + 1}
                                  </span>
                                  {gradedItem && (
                                    <span
                                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                        gradedItem.isCorrect
                                          ? "bg-emerald-100 text-emerald-800"
                                          : "bg-rose-100 text-rose-800"
                                      }`}
                                    >
                                      {gradedItem.isCorrect ? "✓ Correct" : "✕ Incorrect"}
                                    </span>
                                  )}
                                </div>

                                <p className="text-sm font-semibold text-neutral-900 leading-snug">
                                  {q.question}
                                </p>

                                <div className="space-y-2">
                                  {q.options.map((opt, optIndex) => {
                                    const isSelected = selectedAnswers[q.id] === optIndex;
                                    const isCorrectChoice = gradedItem && gradedItem.correctAnswer === optIndex;
                                    const isWrongChoice = gradedItem && !gradedItem.isCorrect && isSelected;

                                    return (
                                      <button
                                        key={optIndex}
                                        disabled={Boolean(quizResults)}
                                        onClick={() =>
                                          setSelectedAnswers((prev) => ({
                                            ...prev,
                                            [q.id]: optIndex,
                                          }))
                                        }
                                        className={`w-full text-left p-3 rounded-xl border text-xs sm:text-[13px] transition-all cursor-pointer flex items-center justify-between ${
                                          isCorrectChoice
                                            ? "bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold"
                                            : isWrongChoice
                                            ? "bg-rose-50 border-rose-400 text-rose-950"
                                            : isSelected
                                            ? "bg-neutral-900 text-white border-neutral-900 shadow-2xs font-medium"
                                            : "bg-white hover:bg-neutral-50 border-neutral-200/90 text-neutral-800"
                                        }`}
                                      >
                                        <span className="leading-relaxed">{opt}</span>
                                        {isCorrectChoice && <Check className="w-4 h-4 text-emerald-700 shrink-0" />}
                                      </button>
                                    );
                                  })}
                                </div>

                                {/* Explanation Reveal after submission */}
                                {gradedItem && (
                                  <div className="pt-3 mt-3 border-t border-neutral-100 text-xs text-neutral-600 bg-neutral-50/80 p-3 rounded-xl leading-relaxed space-y-1">
                                    <span className="font-bold text-neutral-800 block">Explanation:</span>
                                    <p>{gradedItem.explanation}</p>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Submit Button */}
                        {!quizResults ? (
                          <button
                            onClick={handleSubmitQuiz}
                            disabled={isSubmittingQuiz || Object.keys(selectedAnswers).length === 0}
                            className="w-full py-3.5 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold shadow-md active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
                          >
                            {isSubmittingQuiz ? "Evaluating Answers..." : "Submit Exam For Evaluation"}
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setQuizResults(null);
                              setSelectedAnswers({});
                            }}
                            className="w-full py-3.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-900 text-xs font-semibold transition-all cursor-pointer"
                          >
                            Retake Exam
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

              {/* Right Side: Minimal AI Tutor Chat Panel */}
              {!isReaderMaximized && (
                <div
                  className={`w-full lg:w-[400px] xl:w-[420px] bg-white flex-1 lg:flex-none flex-col justify-between lg:border-l border-neutral-200/80 overflow-hidden ${
                    mobileStudyPane === "study" ? "hidden lg:flex" : "flex"
                  }`}
                >
                  {/* Desktop Chat Header (hidden on mobile since top bar already toggles Study | AI Tutor) */}
                  <div className="hidden lg:flex h-13 px-4 border-b border-neutral-200/80 items-center justify-between bg-white shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="font-medium text-[13.5px] text-neutral-900">
                        AI Tutor
                      </span>
                    </div>
                  </div>

                  {/* Chat Message Thread */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 sm:py-5 space-y-5">
                    {chatMessages.map((msg, index) => (
                      <div
                        key={index}
                        className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                      >
                        {msg.sender === "user" ? (
                          <div className="max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2.5 text-[13.5px] leading-relaxed bg-neutral-900 text-white">
                            <p className="whitespace-pre-line">{msg.text}</p>
                          </div>
                        ) : (
                          <div className={`w-full ${CHAT_PROSE_CLASS}`}>
                            <ReactMarkdown>{msg.text}</ReactMarkdown>
                          </div>
                        )}

                        {/* Clickable Citations */}
                        {msg.citations && msg.citations.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {msg.citations.map((cit, cIdx) => (
                              <button
                                key={cIdx}
                                onClick={() => handleCitationClick(cit.pageNumber)}
                                className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-neutral-100 hover:bg-neutral-200/80 text-[11px] font-medium text-neutral-600 transition-colors cursor-pointer"
                                title={`Jump to Page ${cit.pageNumber}: ${cit.excerpt}`}
                              >
                                Page {cit.pageNumber}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}

                    {isAiThinking && (
                      <div className="flex items-center gap-2 text-xs text-neutral-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-ping" />
                        <span>Thinking...</span>
                      </div>
                    )}
                    <div ref={chatBottomRef} />
                  </div>

                  {/* Quick Action Prompt Chips (shown only before first user message) */}
                  {!chatMessages.some((m) => m.sender === "user") && (
                    <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                      <button
                        onClick={() => handleSendMessage(undefined, `Quiz me on the core concepts in "${selectedDoc.title}"`)}
                        className="px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200/80 text-[11px] text-neutral-600 font-medium cursor-pointer transition-colors"
                      >
                        Quiz me
                      </button>
                      <button
                        onClick={() => handleSendMessage(undefined, "Explain the key terms with a simple real-world analogy")}
                        className="px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200/80 text-[11px] text-neutral-600 font-medium cursor-pointer transition-colors"
                      >
                        Simple analogy
                      </button>
                      <button
                        onClick={() => handleSendMessage(undefined, "What are the most likely exam questions from this material?")}
                        className="px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200/80 text-[11px] text-neutral-600 font-medium cursor-pointer transition-colors"
                      >
                        Exam focus
                      </button>
                    </div>
                  )}

                  {/* Chat Input Bar */}
                  <form
                    onSubmit={handleSendMessage}
                    className="p-3 bg-white border-t border-neutral-100 shrink-0"
                  >
                    <div className="flex items-center gap-2 bg-[#f4f4f5] rounded-2xl px-3.5 py-1.5 border border-transparent focus-within:bg-white focus-within:border-neutral-300 transition-colors">
                      <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        placeholder="Ask anything..."
                        className="flex-1 py-1.5 text-sm sm:text-[13.5px] text-neutral-900 placeholder-neutral-400 focus:outline-none bg-transparent"
                      />
                      <button
                        type="submit"
                        disabled={!inputMessage.trim() || isAiThinking}
                        aria-label="Send message"
                        className="w-7 h-7 rounded-full bg-neutral-900 text-white flex items-center justify-center hover:bg-black transition-colors cursor-pointer shrink-0 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* DEDICATED INGESTION MODALS (100% MATCHING SCREENSHOTS)   */}
      {/* ========================================================= */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          {/* 1. YOUTUBE, WEBSITE MODAL (100% MATCHING IMAGE 1) */}
          {uploadType === "link" && (
            <div className="bg-white rounded-[26px] max-w-[480px] w-full p-6 sm:p-7 shadow-2xl relative animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <LinkIcon className="w-5 h-5 text-neutral-800" strokeWidth={2} />
                  <h3 className="text-lg font-semibold text-neutral-900">YouTube, Website</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="text-neutral-400 hover:text-neutral-700 transition-colors p-1 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[#737373] leading-relaxed mb-5">
                YouTube (videos & playlists), websites, arXiv, and public file URLs: .pdf, .docx, .pptx, .mp3, .mp4
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleProcessUpload();
                }}
              >
                <input
                  type="text"
                  value={pasteUrl}
                  onChange={(e) => setPasteUrl(e.target.value)}
                  placeholder="https://youtu.be/dQw4w9WgXcQ"
                  autoFocus
                  className="w-full px-4 py-3.5 rounded-2xl border border-neutral-300 focus:border-neutral-900 text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none transition-colors"
                />

                {uploadStep && (
                  <p className="text-xs text-emerald-800 font-mono mt-3 text-center animate-pulse">
                    {uploadStep}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSavingContent || !pasteUrl.trim()}
                  className="w-full mt-4 py-3.5 rounded-2xl bg-[#737373] hover:bg-[#525252] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center"
                >
                  {isSavingContent ? "Adding..." : "Add"}
                </button>
              </form>
            </div>
          )}

          {/* 2. PASTE TEXT MODAL (100% MATCHING IMAGE 2) */}
          {uploadType === "text" && (
            <div className="bg-white rounded-[26px] max-w-[480px] w-full p-6 sm:p-7 shadow-2xl relative animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <svg className="w-5 h-5 text-neutral-800 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 3H19a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
                    <path d="M3 12h8" />
                    <path d="M8 9l3 3-3 3" />
                  </svg>
                  <h3 className="text-lg font-semibold text-neutral-900">Paste Text</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="text-neutral-400 hover:text-neutral-700 transition-colors p-1 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[#737373] leading-relaxed mb-5">
                Copy and paste text to add as content
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleProcessUpload();
                }}
              >
                <textarea
                  rows={5}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste your notes here"
                  autoFocus
                  className="w-full p-4 rounded-2xl border border-neutral-300 focus:border-neutral-900 text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none resize-none transition-colors min-h-[140px]"
                />

                {uploadStep && (
                  <p className="text-xs text-emerald-800 font-mono mt-3 text-center animate-pulse">
                    {uploadStep}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSavingContent || !pastedText.trim()}
                  className="w-full mt-4 py-3.5 rounded-2xl bg-[#737373] hover:bg-[#525252] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center"
                >
                  {isSavingContent ? "Adding..." : "Add"}
                </button>
              </form>
            </div>
          )}

          {/* 3. RECORD LECTURE MODAL */}
          {uploadType === "record" && (
            <div className="bg-white rounded-[26px] max-w-[480px] w-full p-6 sm:p-7 shadow-2xl relative animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold text-neutral-900">Record Lecture</h3>
                <button
                  type="button"
                  onClick={() => {
                    cleanupMediaStream();
                    setUploadModalOpen(false);
                  }}
                  className="text-neutral-400 hover:text-neutral-700 transition-colors p-1 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {uploadStep && (
                <p className="text-xs text-emerald-800 font-mono mb-4 text-center animate-pulse">
                  {uploadStep}
                </p>
              )}

              {isRecording ? (
                <div className="p-6 rounded-2xl border border-rose-200 bg-rose-50/70 text-center space-y-4">
                  <div className="flex items-center justify-center gap-2 text-rose-700 font-semibold text-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" />
                    <span>
                      Recording {recordingSource === "tab" ? "Browser Tab" : "Microphone"} Audio
                    </span>
                  </div>
                  <p className="text-2xl font-mono font-bold text-neutral-900">
                    {String(Math.floor(recordingSeconds / 60)).padStart(2, "0")}:
                    {String(recordingSeconds % 60).padStart(2, "0")}
                  </p>
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="w-full py-3 rounded-2xl bg-neutral-950 hover:bg-neutral-800 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Stop &amp; Transcribe Lecture
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Option 1: Microphone */}
                  <button
                    type="button"
                    onClick={() => handleStartRecording("mic")}
                    disabled={isSavingContent}
                    className="w-full p-4 rounded-2xl border border-neutral-200 hover:border-neutral-400 bg-white flex items-center gap-4 text-left transition-all cursor-pointer group disabled:opacity-50"
                  >
                    <div className="w-9 h-9 flex items-center justify-center text-neutral-700 shrink-0">
                      <Mic className="w-5 h-5 text-neutral-700 stroke-[1.8]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900">Microphone</h4>
                      <p className="text-xs text-neutral-500 mt-0.5">Record your voice or class</p>
                    </div>
                  </button>

                  {/* Option 2: Browser Tab */}
                  <button
                    type="button"
                    onClick={() => handleStartRecording("tab")}
                    disabled={isSavingContent}
                    className="w-full p-4 rounded-2xl border border-neutral-200 hover:border-neutral-400 bg-white flex items-center gap-4 text-left transition-all cursor-pointer group disabled:opacity-50"
                  >
                    <div className="w-9 h-9 flex items-center justify-center text-neutral-700 shrink-0">
                      <svg className="w-5 h-5 text-neutral-700 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="3" width="20" height="14" rx="2" />
                        <circle cx="18" cy="7" r="1.5" fill="currentColor" stroke="none" />
                        <path d="M8 21h8" />
                        <path d="M12 17v4" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-neutral-900">Browser Tab</h4>
                      <p className="text-xs text-neutral-500 mt-0.5">Capture audio playing in a browser tab</p>
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 4. FILE UPLOAD MODAL */}
          {uploadType === "file" && (
            <div className="bg-white rounded-[26px] max-w-[480px] w-full p-6 sm:p-7 shadow-2xl relative animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <Upload className="w-5 h-5 text-neutral-800" strokeWidth={2} />
                  <h3 className="text-lg font-semibold text-neutral-900">Upload File</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="text-neutral-400 hover:text-neutral-700 transition-colors p-1 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[#737373] leading-relaxed mb-5">
                Upload documents, slides, audio, or video files (.pdf, .docx, .pptx, .mp3, .mp4)
              </p>

              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setUploadedFileName(e.target.files[0].name);
                    }
                  }}
                  className="hidden"
                  accept=".pdf,.docx,.txt,.md,.mp3,.mp4,.pptx"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-neutral-300 rounded-2xl p-7 text-center bg-neutral-50/70 hover:bg-neutral-100/60 transition-colors cursor-pointer"
                >
                  <Upload className="w-6 h-6 text-neutral-400 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-neutral-800">
                    {uploadedFileName ? `Selected: ${uploadedFileName}` : "Click to select or drag & drop"}
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    PDF, DOCX, PPTX, TXT, MD, MP3, WAV, MP4 (up to 10 MB)
                  </p>
                </div>

                {uploadStep && (
                  <p className="text-xs text-emerald-800 font-mono mt-3 text-center animate-pulse">
                    {uploadStep}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => handleProcessUpload()}
                  disabled={isSavingContent || !uploadedFileName}
                  className="w-full mt-4 py-3.5 rounded-2xl bg-[#737373] hover:bg-[#525252] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center"
                >
                  {isSavingContent ? "Adding..." : "Add"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL 2: CREATE SPACE MODAL */}
      {newSpaceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-7 border border-neutral-200 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setNewSpaceModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-xl font-bold text-neutral-900 mb-1">Create Course Space</h3>
            <p className="text-xs text-neutral-500 mb-6">
              Group your lectures, textbook chapters, and exams by course or curriculum.
            </p>

            <form onSubmit={handleCreateSpace} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-neutral-700 block mb-1.5">
                  Course Title
                </label>
                <input
                  type="text"
                  required
                  value={newSpaceTitle}
                  onChange={(e) => setNewSpaceTitle(e.target.value)}
                  placeholder="e.g. Organic Chemistry II"
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-neutral-700 block mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newSpaceDescription}
                  onChange={(e) => setNewSpaceDescription(e.target.value)}
                  placeholder="Syllabus topics, semester modules, exam dates..."
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold shadow-md active:scale-[0.98] transition-all cursor-pointer"
              >
                Create Space
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3A: QUICK GUIDE MODAL */}
      <QuickGuideModal
        isOpen={helpToolModal === "guide"}
        onClose={() => setHelpToolModal(null)}
      />

      {/* MODAL 3B: SETTINGS MODAL */}
      {helpToolModal === "settings" && (
        <SettingsModal
          isOpen={true}
          onClose={() => setHelpToolModal(null)}
          userId={user?.id}
          displayName={displayName}
          email={user?.email || ""}
          createdAt={profileCreatedAt}
          studyStreak={studyStreak}
          contentCount={recentDocs.length}
          spaceCount={spaces.length}
          usage={usage}
          appearance={appearance}
          studyGoal={studyGoal}
          onUpdateAppearance={updateAppearance}
          onSaveName={async (nextName) => {
            setProfileName(nextName);
            await fetch("/api/profile", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ name: nextName }),
            }).catch(() => {});
          }}
          onSaveStudyGoal={async (nextGoal) => {
            setStudyGoal(nextGoal);
            await fetch("/api/profile", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ preferences: { studyGoal: nextGoal } }),
            }).catch(() => {});
          }}
          onExportWorkspace={() => {
            const payload = {
              exportedAt: new Date().toISOString(),
              spaces,
              documents: recentDocs,
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], {
              type: "application/json",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "learnnova-workspace.json";
            a.click();
            URL.revokeObjectURL(url);
          }}
          onDeleteAccount={async () => {
            const res = await fetch("/api/profile", { method: "DELETE" });
            if (!res.ok) {
              const errData = (await res.json().catch(() => ({}))) as { error?: string };
              throw new Error(errData.error || "Failed to delete account data.");
            }
            await authClient.signOut();
            router.replace("/signin");
          }}
        />
      )}

      {/* MODAL 3C: HELP & TOOLS MODAL */}
      {helpToolModal && helpToolModal !== "guide" && helpToolModal !== "settings" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/40 backdrop-blur-xs">
          <div
            className={`bg-white rounded-2xl sm:rounded-3xl w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-7 pb-[max(1.25rem,env(safe-area-inset-bottom))] border border-neutral-200 shadow-2xl relative animate-in zoom-in-95 duration-200 ${
              helpToolModal === "whats-new" ? "max-w-[680px]" : "max-w-md"
            }`}
          >
            <button
              type="button"
              onClick={() => setHelpToolModal(null)}
              aria-label="Close"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-600 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {helpToolModal === "feedback" && (
              <>
                <h3 className="text-xl font-bold text-neutral-900 mb-1">Send Feedback</h3>
                <p className="text-xs text-neutral-500 mb-4">
                  Tell us what would make LearnNova better for your studying.
                </p>
                {feedbackStatus === "sent" ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    Thank you! Your feedback has been saved.
                  </div>
                ) : (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!feedbackText.trim()) return;
                      setFeedbackStatus("sending");
                      try {
                        // shortcut: stores feedback note in leads.plan_name (64-char column) until a dedicated feedback table exists
                        const res = await fetch("/api/leads", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            email: user?.email || "feedback@learnnova.ai",
                            source: "app_feedback",
                            planName: feedbackText.trim().slice(0, 64),
                          }),
                        });
                        if (!res.ok) throw new Error("Failed");
                        setFeedbackStatus("sent");
                        setFeedbackText("");
                      } catch {
                        setFeedbackStatus("error");
                      }
                    }}
                    className="space-y-3"
                  >
                    <textarea
                      rows={4}
                      required
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Share a bug report, study workflow idea, or feature request..."
                      className="w-full p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-base sm:text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white resize-none"
                    />
                    {feedbackStatus === "error" && (
                      <p className="text-xs text-red-600">Could not submit feedback. Please try again.</p>
                    )}
                    <button
                      type="submit"
                      disabled={feedbackStatus === "sending" || !feedbackText.trim()}
                      className="w-full py-2.5 rounded-full bg-neutral-900 text-white text-xs font-semibold hover:bg-black transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {feedbackStatus === "sending" ? "Sending..." : "Submit Feedback"}
                    </button>
                  </form>
                )}
              </>
            )}





            {helpToolModal === "whats-new" && (
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-600 text-[11px] font-semibold">
                  <span>New</span>
                  <span className="text-blue-500 font-medium">· Coming Soon</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-semibold text-neutral-900 tracking-tight mt-2">
                  LearnNova Mobile App — Coming Soon
                </h3>
                <p className="text-xs sm:text-sm text-neutral-500 mt-1">
                  Access LearnNova anywhere and anytime. Native iOS and Android apps are launching soon.
                </p>

                <div className="mt-5 rounded-2xl overflow-hidden border border-neutral-200/80 relative pt-5 px-5 sm:pt-7 sm:px-7 pb-0">
                  <Image
                    src="/images/mobile-app-bg.webp"
                    alt="LearnNova alpine landscape"
                    fill
                    sizes="(max-width: 768px) 100vw, 680px"
                    className="object-cover"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-6 items-center relative z-10">
                    {/* Left Phone Mockup Card flush to bottom edge */}
                    <div className="sm:col-span-5 bg-[#f8f8f9] rounded-t-[26px] shadow-[0_12px_36px_rgba(0,0,0,0.22)] border-t border-x border-white/80 overflow-hidden text-left pt-3 px-2.5 pb-0">
                      <div className="flex items-center justify-between px-1 pb-2">
                        <ChevronLeft className="w-3.5 h-3.5 text-neutral-700 shrink-0" />
                        <span className="text-[11px] font-semibold text-neutral-900 truncate px-1">
                          Chemistry - Acid &amp; Bases
                        </span>
                        <MoreVertical className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
                      </div>

                      <div className="grid grid-cols-2 text-center text-[10.5px] font-medium border-b border-neutral-200/80 mb-2">
                        <span className="pb-1.5 text-neutral-500">Content</span>
                        <span className="pb-1.5 text-neutral-950 font-semibold border-b-2 border-neutral-950">
                          Study
                        </span>
                      </div>

                      <p className="text-[9.5px] font-medium text-neutral-500 px-1 mb-1">
                        Generate
                      </p>
                      <div className="bg-white rounded-xl border border-neutral-200/70 divide-y divide-neutral-100">
                        {[
                          {
                            icon: Layers,
                            label: "Flashcards",
                            pillBg: "bg-amber-50 text-amber-500",
                            trailing: "sliders",
                          },
                          {
                            icon: Check,
                            label: "Quiz",
                            pillBg: "bg-rose-50 text-rose-500",
                            trailing: "sliders",
                          },
                          {
                            icon: Headphones,
                            label: "Podcast",
                            pillBg: "bg-violet-50 text-violet-500",
                            trailing: "sliders",
                          },
                          {
                            icon: FileText,
                            label: "Summary",
                            pillBg: "bg-sky-50 text-sky-500",
                            trailing: "sliders",
                          },
                          {
                            icon: BookOpen,
                            label: "Chapters",
                            pillBg: "bg-emerald-50 text-emerald-500",
                            trailing: "chevron",
                          },
                          {
                            icon: Edit3,
                            label: "Notes",
                            pillBg: "bg-amber-50 text-amber-600",
                            trailing: "chevron",
                          },
                        ].map((row) => {
                          const IconComp = row.icon;
                          return (
                            <div
                              key={row.label}
                              className="flex items-center justify-between px-2.5 py-1.5 text-[10.5px] text-neutral-800"
                            >
                              <span className="flex items-center gap-2 font-medium">
                                <span
                                  className={`w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0 ${row.pillBg}`}
                                >
                                  <IconComp className="w-2.5 h-2.5" />
                                </span>
                                {row.label}
                              </span>
                              {row.trailing === "sliders" ? (
                                <SlidersHorizontal className="w-3 h-3 text-neutral-400 shrink-0" />
                              ) : (
                                <ChevronRight className="w-3 h-3 text-neutral-400 shrink-0" />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-2.5 px-1 mb-1 flex items-center justify-between text-[9.5px] text-neutral-500">
                        <span className="font-medium">My Sets</span>
                        <span className="inline-flex items-center gap-1">
                          <Filter className="w-2.5 h-2.5" />
                          Filter (1)
                        </span>
                      </div>

                      <div className="bg-white rounded-t-xl border-t border-x border-neutral-200/70 divide-y divide-neutral-100">
                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-4.5 h-4.5 rounded-full bg-violet-50 text-violet-500 flex items-center justify-center shrink-0">
                              <Headphones className="w-2.5 h-2.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[10px] font-medium text-neutral-900 truncate">
                                Acids, Bases, and Acid-Base Reacti...
                              </p>
                              <p className="text-[8.5px] text-neutral-400">Default</p>
                            </div>
                          </div>
                          <span className="w-4.5 h-4.5 rounded-full bg-black text-white flex items-center justify-center shrink-0">
                            <Play className="w-2.5 h-2.5 fill-current" />
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-4.5 h-4.5 rounded-full bg-sky-50 text-sky-500 flex items-center justify-center shrink-0">
                              <FileText className="w-2.5 h-2.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[10px] font-medium text-neutral-900 truncate">
                                Detailed Summary
                              </p>
                              <p className="text-[8.5px] text-neutral-400">2/6/2026</p>
                            </div>
                          </div>
                          <ChevronRight className="w-3 h-3 text-neutral-400 shrink-0" />
                        </div>

                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-4.5 h-4.5 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                              <Layers className="w-2.5 h-2.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[10px] font-medium text-neutral-900 truncate">
                                Everyday pH Values and Acidity
                              </p>
                              <p className="text-[8.5px] text-neutral-400">20 cards for today</p>
                            </div>
                          </div>
                          <ChevronRight className="w-3 h-3 text-neutral-400 shrink-0" />
                        </div>
                      </div>
                    </div>

                    {/* Right App Store + Google Play Coming Soon Cards */}
                    <div className="sm:col-span-7 pb-5 sm:pb-7 grid grid-cols-2 gap-3 w-full max-w-[300px] sm:max-w-[320px] mx-auto">
                      <div className="flex flex-col items-center gap-2.5 min-w-0">
                        <div className="w-full rounded-lg bg-black text-white px-2.5 py-1.5 flex items-center justify-center gap-1.5 shadow-md border border-white/15">
                          <AppleIcon className="w-4 h-4 shrink-0" />
                          <div className="text-left leading-tight min-w-0">
                            <span className="block text-[8px] text-neutral-300 truncate">Download on the</span>
                            <span className="block text-[11px] sm:text-xs font-semibold truncate">App Store</span>
                          </div>
                        </div>
                        <div className="w-full aspect-square rounded-2xl bg-white shadow-xl border border-white p-2.5 flex flex-col items-center justify-center gap-1.5">
                          <QrCode className="w-12 h-12 sm:w-14 sm:h-14 text-neutral-300" strokeWidth={1.6} />
                          <span className="px-2 py-0.5 rounded-full bg-neutral-900 text-white text-[9.5px] sm:text-[10px] font-semibold">
                            Coming Soon
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-center gap-2.5 min-w-0">
                        <div className="w-full rounded-lg bg-black text-white px-2.5 py-1.5 flex items-center justify-center gap-1.5 shadow-md border border-white/15">
                          <GooglePlayIcon className="w-4 h-4 shrink-0" />
                          <div className="text-left leading-tight min-w-0">
                            <span className="block text-[8px] text-neutral-300 uppercase truncate">Get it on</span>
                            <span className="block text-[11px] sm:text-xs font-semibold truncate">Google Play</span>
                          </div>
                        </div>
                        <div className="w-full aspect-square rounded-2xl bg-white shadow-xl border border-white p-2.5 flex flex-col items-center justify-center gap-1.5">
                          <QrCode className="w-12 h-12 sm:w-14 sm:h-14 text-neutral-300" strokeWidth={1.6} />
                          <span className="px-2 py-0.5 rounded-full bg-neutral-900 text-white text-[9.5px] sm:text-[10px] font-semibold">
                            Coming Soon
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Row */}
                <div className="mt-5 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setHelpToolModal(null)}
                    className="px-4 py-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs sm:text-sm font-medium text-neutral-700 transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={appWaitlistStatus !== "idle"}
                    onClick={async () => {
                      setAppWaitlistStatus("saving");
                      try {
                        await fetch("/api/leads", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            email: user?.email || "app@learnnova.ai",
                            source: "mobile_app_coming_soon",
                            planName: "mobile_app_waitlist",
                          }),
                        });
                      } catch {
                        // Keep UI responsive even offline
                      }
                      setAppWaitlistStatus("saved");
                    }}
                    className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-black text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:opacity-75"
                  >
                    {appWaitlistStatus === "saved"
                      ? "Notify Saved ✓"
                      : appWaitlistStatus === "saving"
                        ? "Saving..."
                        : "App Coming Soon"}
                  </button>
                </div>
              </div>
            )}

            {helpToolModal === "extension" && (
              <>
                <h3 className="text-xl font-bold text-neutral-900 mb-2">Chrome Extension</h3>
                <p className="text-xs text-neutral-500 mb-5">
                  Study alongside YouTube lectures and articles directly inside the Chrome side panel.
                </p>
                <div className="space-y-3 text-xs text-neutral-700">
                  <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200/80">
                    <span className="font-semibold text-neutral-900 block mb-1">Load Unpacked in Chrome</span>
                    <p className="text-neutral-500 text-[11px] leading-relaxed">
                      Open <code>chrome://extensions</code>, enable <strong>Developer mode</strong>, click <strong>Load unpacked</strong>, and select the <code>extension/</code> folder in your LearnNova project.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setHelpToolModal(null)}
                  className="w-full mt-6 py-2.5 rounded-full bg-neutral-900 text-white text-xs font-semibold hover:bg-black transition-colors cursor-pointer"
                >
                  Got it
                </button>
              </>
            )}


          </div>
        </div>
      )}

      {/* MODAL 4: HISTORY MODAL */}
      {historyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-7 border border-neutral-200 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setHistoryModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-neutral-600 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-xl font-bold text-neutral-900 mb-1">Study History</h3>
            <p className="text-xs text-neutral-500 mb-5">
              Your recent study sessions, documents, and lecture notes.
            </p>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {recentDocs.length === 0 ? (
                <div className="py-8 text-center text-xs text-neutral-400 italic">
                  No documents in history
                </div>
              ) : (
                recentDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 rounded-xl border border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50 transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div
                      onClick={() => {
                        handleOpenDoc(doc);
                        setHistoryModalOpen(false);
                      }}
                      className="min-w-0 pr-3 flex-1"
                    >
                      <p className="text-xs font-semibold text-neutral-900 truncate">{doc.title}</p>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        {doc.space} • {doc.pagesOrDuration} • {doc.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => {
                          handleOpenDoc(doc);
                          setHistoryModalOpen(false);
                        }}
                        className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
                      >
                        Open →
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDoc(doc.id);
                        }}
                        className="p-1 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={() => setHistoryModalOpen(false)}
              className="w-full mt-6 py-2.5 rounded-full bg-neutral-900 text-white text-xs font-semibold hover:bg-black transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
