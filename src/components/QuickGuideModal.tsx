"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  FileText,
  FlaskConical,
  Globe,
  Headphones,
  Image as ImageIcon,
  Layers,
  Link2,
  MessageSquare,
  Mic,
  Search,
  Share2,
  Smartphone,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { LearnNovaMark } from "@/components/Icons";

interface GuideItem {
  id: string;
  title: string;
  description: string;
  category: string;
  previewBadge: string;
  previewTitle: string;
  previewHighlights: string[];
  actionHref?: string;
  actionLabel?: string;
  kind: "home" | "record" | "chat" | "study" | "spaces" | "mobile" | "other";
}

const QUICK_GUIDE_ITEMS: GuideItem[] = [
  {
    id: "upload-paste-record",
    category: "Add Content",
    title: "Upload, paste, or record",
    description: "Add PDFs, slides, YouTube videos, web links, pasted notes, or live recordings in one click.",
    previewBadge: "4 Input Modes",
    previewTitle: "What do you want to learn today?",
    previewHighlights: ["Upload File (PDF, DOCX, PPTX)", "YouTube & Web Links", "Paste Text or Record Audio"],
    kind: "home",
  },
  {
    id: "website-links",
    category: "Add Content",
    title: "Website links",
    description: "Paste any YouTube lecture or web article URL to extract clean readable chapters and summaries.",
    previewBadge: "URL & YouTube",
    previewTitle: "Summarize any video or webpage",
    previewHighlights: ["Auto-extracted transcript", "Chapter timestamps", "Instant flashcards & quiz"],
    kind: "home",
  },
  {
    id: "record-lectures",
    category: "Add Content",
    title: "Record Lectures & Meetings",
    description: "Record Google Meet or browser tabs and get notes from your sessions instantly.",
    previewBadge: "Live Capture",
    previewTitle: "What do you want to learn today?",
    previewHighlights: ["Microphone lecture capture", "Browser Tab & Meet audio", "Instant transcript & notes"],
    kind: "record",
  },
  {
    id: "ask-with-images",
    category: "Add Content",
    title: "Ask questions with images",
    description: "Upload lecture slide decks or study screenshots and explore every concept with the AI tutor.",
    previewBadge: "Visual Study",
    previewTitle: "Explain slides & visual notes",
    previewHighlights: ["Slide text extraction", "Concept breakdown", "Page-referenced explanations"],
    kind: "study",
  },
  {
    id: "chat-with-ai",
    category: "Chat",
    title: "Chat with AI",
    description: "Ask follow-up questions and get clear explanations with clickable page citations back to your document.",
    previewBadge: "Grounded Citations",
    previewTitle: "LearnNova AI Tutor",
    previewHighlights: ["Exact [Page N] citations", "Simple analogies & walkthroughs", "Chat history saved per item"],
    kind: "chat",
  },
  {
    id: "chemical-structures",
    category: "Chat",
    title: "Visualize Chemical Structures",
    description: "Break down formulas, reaction mechanisms, and molecular steps clearly inside chat explanations.",
    previewBadge: "STEM Tutor",
    previewTitle: "Chemistry Reaction Breakdown",
    previewHighlights: ["Step-by-step equation logic", "Structured markdown notes", "Follow-up self-checks"],
    kind: "chat",
  },
  {
    id: "interactive-diagrams",
    category: "Chat",
    title: "Create Interactive Diagrams",
    description: "Ask the tutor to organize systems, timelines, and comparisons into clean structured outlines.",
    previewBadge: "Structured Notes",
    previewTitle: "Concept Maps & Overviews",
    previewHighlights: ["Executive summaries", "Key comparisons", "Exam-ready bullet points"],
    kind: "chat",
  },
  {
    id: "summaries-chapters-transcripts",
    category: "Summary, Chapters, Transcripts",
    title: "Generate summaries, chapters & transcripts",
    description: "Switch between the full Reader, structured Summary, and editable Notes synced automatically.",
    previewBadge: "Reader + Summary",
    previewTitle: "Full Study Suite",
    previewHighlights: ["Clean Reader chunks by page", "Key takeaways summary", "Downloadable Markdown notes"],
    kind: "study",
  },
  {
    id: "practice-flashcards",
    category: "Flashcards",
    title: "Practice flashcards",
    description: "Review interactive 3D flip flashcards generated automatically from every uploaded resource.",
    previewBadge: "3D Flip Cards",
    previewTitle: "Active Study Deck",
    previewHighlights: ["Keyboard arrow & Space flip", "Source reference tags", "Regenerate fresh cards anytime"],
    kind: "study",
  },
  {
    id: "active-recall-flashcards",
    category: "Flashcards",
    title: "Active Recall Flashcards",
    description: "Mark cards as mastered or review-again to track progress directly in Postgres.",
    previewBadge: "Mastery Tracking",
    previewTitle: "Spaced Review Progress",
    previewHighlights: ["Know vs. Still Learning score", "Persistent deck mastery", "Targeted re-testing"],
    kind: "study",
  },
  {
    id: "choose-quiz-style",
    category: "Quizzes",
    title: "Choose your quiz style",
    description: "Generate focused multiple-choice practice exams tailored to your study material.",
    previewBadge: "Exam Generator",
    previewTitle: "Custom Practice Quizzes",
    previewHighlights: ["Concept check questions", "Balanced difficulty", "Instant generation"],
    kind: "study",
  },
  {
    id: "study-with-quizzes",
    category: "Quizzes",
    title: "Study with quizzes",
    description: "Submit quizzes for server-side grading with detailed explanations for every answer.",
    previewBadge: "Graded Results",
    previewTitle: "Instant Answer Feedback",
    previewHighlights: ["Percent score & pass status", "Correct answer reveal", "Per-question rationale"],
    kind: "study",
  },
  {
    id: "generate-podcasts",
    category: "Podcast",
    title: "Generate Podcasts",
    description: "Listen to spoken AI audio summaries using built-in voice playback controls.",
    previewBadge: "Audio Mode",
    previewTitle: "AI Audio Study Briefing",
    previewHighlights: ["Play & pause narration", "Hands-free revision", "Synced with key takeaways"],
    kind: "study",
  },
  {
    id: "voice-mode",
    category: "Voice Mode",
    title: "Learn with voice mode",
    description: "Record live class audio or browser tabs, transcribe via Whisper, and turn lectures into notes.",
    previewBadge: "Voice & Mic",
    previewTitle: "Live Lecture Transcription",
    previewHighlights: ["Mic & tab audio recording", "Automatic transcription", "Instant quiz & summary"],
    kind: "record",
  },
  {
    id: "exams",
    category: "Exams",
    title: "Test your knowledge on exams",
    description: "Use Quiz me prompts, active recall decks, and graded tests together before exam day.",
    previewBadge: "Exam Focus",
    previewTitle: "Exam Readiness Suite",
    previewHighlights: ["Likely exam question prompts", "Timed-style practice checks", "Weak-spot review"],
    kind: "study",
  },
  {
    id: "spaces-chat",
    category: "Spaces & Space Chat",
    title: "Spaces & space chat",
    description: "Organize documents, videos, and notes by class or topic inside dedicated Course Spaces.",
    previewBadge: "Course Spaces",
    previewTitle: "My Spaces",
    previewHighlights: ["Biology, Physics & CS spaces", "Sidebar & dashboard filter", "Clean Recents thumbnails"],
    kind: "spaces",
  },
  {
    id: "accurate-space-chat",
    category: "Spaces & Space Chat",
    title: "More Accurate Space Chat",
    description: "Keep study materials grouped cleanly so every question stays grounded in the active material.",
    previewBadge: "Focused Context",
    previewTitle: "Grounded Space Retrieval",
    previewHighlights: ["Chunk-level matching", "Zero cross-course clutter", "Reliable citations"],
    kind: "spaces",
  },
  {
    id: "share-space",
    category: "Spaces & Space Chat",
    title: "Share your space",
    description: "Share direct study suite links or export Markdown study notes with classmates.",
    previewBadge: "Export & Share",
    previewTitle: "Portable Study Notes",
    previewHighlights: ["Copy or download notes (.md)", "Team & Lab shared spaces", "Direct /content/[id] viewer"],
    kind: "spaces",
  },
  {
    id: "download-mobile-app",
    category: "Download the LearnNova app",
    title: "Download the LearnNova app",
    description: "Explore LearnNova on iOS and Android (Coming Soon) and study anywhere.",
    previewBadge: "App Coming Soon",
    previewTitle: "Learn anywhere, anytime",
    previewHighlights: ["Native iOS & Android preview", "Synced flashcards & quizzes", "Audio summaries on the go"],
    actionHref: "/mobile-app",
    actionLabel: "View Mobile App Page",
    kind: "mobile",
  },
  {
    id: "languages-models-other",
    category: "Other",
    title: "Languages, AI Models, & More",
    description: "Built on Neon Postgres, S3 Object Storage, and fast Groq LLaMA & Whisper inference.",
    previewBadge: "Platform Stack",
    previewTitle: "Fast, Reliable Infrastructure",
    previewHighlights: ["Multi-language Q&A support", "5 free uses + Monthly/Yearly", "Chrome Extension side panel"],
    kind: "other",
  },
];

const CATEGORY_ORDER = Array.from(new Set(QUICK_GUIDE_ITEMS.map((item) => item.category)));

export function QuickGuideModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(QUICK_GUIDE_ITEMS[0].id);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return QUICK_GUIDE_ITEMS;
    return QUICK_GUIDE_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeIndex = useMemo(() => {
    const idx = filteredItems.findIndex((item) => item.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [filteredItems, selectedId]);

  const activeItem = filteredItems[activeIndex] || QUICK_GUIDE_ITEMS[0];

  if (!isOpen) return null;

  const groupedCategories = CATEGORY_ORDER.map((category) => ({
    category,
    items: filteredItems.filter((item) => item.category === category),
  })).filter((group) => group.items.length > 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick Guide"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[960px] h-[min(640px,92dvh)] bg-white rounded-2xl sm:rounded-3xl border border-neutral-200 shadow-2xl overflow-hidden flex flex-col md:flex-row animate-in zoom-in-95 duration-200"
      >
        {/* Left Navigation Column */}
        <aside className="w-full md:w-[272px] max-h-[190px] sm:max-h-[225px] md:max-h-none border-b md:border-b-0 md:border-r border-neutral-200/80 flex flex-col bg-white shrink-0">
          <div className="px-4 sm:px-5 pt-3.5 sm:pt-5 pb-2.5 sm:pb-4 border-b border-neutral-200/80 shrink-0 flex items-center justify-between md:block">
            <div>
              <h2 className="text-[17px] sm:text-[19px] font-semibold text-neutral-900 tracking-tight leading-snug">
                Quick Guide
              </h2>
              <p className="text-[12px] sm:text-[13px] text-neutral-500 mt-0.5">Explore 10+ features</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Quick Guide"
              className="md:hidden p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-3 sm:px-4 pt-2.5 sm:pt-3 pb-2 shrink-0">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white border border-neutral-300 focus:border-neutral-900 text-base md:text-[13px] text-neutral-900 placeholder-neutral-400 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 pb-4 pt-1 space-y-4">
            {groupedCategories.length === 0 ? (
              <p className="px-3 py-4 text-[12.5px] text-neutral-400">
                No matching features found.
              </p>
            ) : (
              groupedCategories.map((group) => (
                <div key={group.category}>
                  <p className="px-2.5 mb-1 text-[12px] font-semibold text-neutral-900">
                    {group.category}
                  </p>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const isSelected = activeItem?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          title={item.title}
                          className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[13px] truncate transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[#f2f2f3] text-neutral-950 font-medium"
                              : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
                          }`}
                        >
                          {item.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </nav>
        </aside>

        {/* Right Preview Column */}
        <div className="flex-1 flex flex-col min-w-0 bg-white overflow-hidden">
          {/* Header */}
          <div className="px-5 sm:px-7 pt-5 pb-3.5 flex items-start justify-between gap-4 shrink-0">
            <div className="min-w-0">
              <h3 className="text-[19px] sm:text-[21px] font-semibold text-neutral-900 tracking-tight leading-snug">
                {activeItem.title}
              </h3>
              <p className="text-[13px] sm:text-[13.5px] text-neutral-500 mt-1 leading-relaxed">
                {activeItem.description}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Quick Guide"
              className="hidden md:inline-flex p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Browser Mockup Frame matching Quick Guide showcase */}
          <div className="flex-1 overflow-y-auto px-5 sm:px-7 pb-3">
            <div
              key={activeItem.id}
              className="rounded-2xl border border-neutral-200/90 bg-white shadow-sm overflow-hidden animate-in fade-in duration-150"
            >
              {/* Browser Window Top Tabs */}
              <div className="bg-[#f4f5f7] border-b border-neutral-200/80 px-3 pt-2 flex items-center gap-2 text-[10.5px]">
                <div className="flex items-center gap-1.5 pb-1.5 pr-2 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                </div>
                <div className="bg-white rounded-t-lg px-3 py-1.5 font-medium text-neutral-800 border-t border-x border-neutral-200/70 flex items-center gap-1.5 truncate max-w-[190px]">
                  <LearnNovaMark className="w-3 h-3 text-neutral-900" />
                  <span className="truncate">LearnNova - AI tutor</span>
                </div>
                {activeItem.kind === "record" && (
                  <div className="px-2.5 py-1.5 text-neutral-500 flex items-center gap-1.5 truncate">
                    <Globe className="w-3 h-3 text-emerald-600" />
                    <span>Google Meet</span>
                  </div>
                )}
              </div>

              {/* Address Bar */}
              <div className="px-3 py-1.5 bg-white border-b border-neutral-200/70 flex items-center justify-between gap-3">
                <div className="flex-1 max-w-[260px] rounded-full bg-neutral-100 px-3 py-0.5 text-[10.5px] text-neutral-500 truncate">
                  app.learnnova.ai{activeItem.actionHref || "/app"}
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-medium shrink-0">
                  {activeItem.previewBadge}
                </span>
              </div>

              {/* Simulated Workspace Body */}
              <div className="grid grid-cols-12 min-h-[290px] bg-white">
                {/* Mini Workspace Sidebar */}
                <div className="hidden sm:flex sm:col-span-4 lg:col-span-3 border-r border-neutral-100 bg-[#fafafa] p-3 flex-col justify-between text-left">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-900 pb-2.5">
                      <LearnNovaMark className="w-3.5 h-3.5 text-neutral-900" />
                      <span>LearnNova</span>
                    </div>
                    <div className="px-2.5 py-1 rounded-full bg-[#efefef] text-[10px] font-medium text-neutral-800 mb-3">
                      + Add content
                    </div>
                    <p className="text-[9px] text-neutral-400 mb-1 px-1">Recents</p>
                    <div className="space-y-1 text-[10px] text-neutral-600 mb-3">
                      <p className="px-1.5 py-0.5 rounded bg-white truncate">Genetic Code &amp; DNA</p>
                      <p className="px-1.5 py-0.5 truncate">Human Brain Lecture</p>
                      <p className="px-1.5 py-0.5 truncate">CS50 AI Systems</p>
                    </div>
                    <p className="text-[9px] text-neutral-400 mb-1 px-1">Spaces</p>
                    <div className="space-y-1 text-[10px] text-neutral-600">
                      <p className="px-1.5 py-0.5 truncate">Biology 4.131</p>
                      <p className="px-1.5 py-0.5 truncate">Physics 3.122</p>
                    </div>
                  </div>
                  <span className="text-[9px] text-emerald-700 font-medium px-1">
                    5 Free Uses / Pro
                  </span>
                </div>

                {/* Focused Feature Canvas */}
                <div className="col-span-12 sm:col-span-8 lg:col-span-9 p-5 sm:p-6 flex flex-col items-center justify-center text-center">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[10.5px] font-medium mb-3">
                    <Sparkles className="w-3 h-3" />
                    <span>{activeItem.category}</span>
                  </div>

                  <h4 className="text-base sm:text-lg font-semibold text-neutral-900 mb-4">
                    {activeItem.previewTitle}
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full max-w-[440px] mb-4">
                    {[
                      {
                        icon:
                          activeItem.kind === "record"
                            ? Mic
                            : activeItem.kind === "chat"
                              ? MessageSquare
                              : activeItem.kind === "spaces"
                                ? Share2
                                : activeItem.kind === "mobile"
                                  ? Smartphone
                                  : activeItem.kind === "other"
                                    ? Globe
                                    : Upload,
                        text: activeItem.previewHighlights[0],
                        active: activeItem.kind !== "record",
                      },
                      {
                        icon:
                          activeItem.kind === "chat"
                            ? FlaskConical
                            : activeItem.kind === "study"
                              ? Layers
                              : Link2,
                        text: activeItem.previewHighlights[1],
                        active: false,
                      },
                      {
                        icon:
                          activeItem.kind === "record"
                            ? Mic
                            : activeItem.kind === "study"
                              ? Headphones
                              : activeItem.kind === "chat"
                                ? BookOpen
                                : activeItem.kind === "home"
                                  ? FileText
                                  : activeItem.kind === "other"
                                    ? ImageIcon
                                    : Check,
                        text: activeItem.previewHighlights[2],
                        active: activeItem.kind === "record",
                      },
                    ].map((card, idx) => {
                      const CardIcon = card.icon;
                      return (
                        <div
                          key={idx}
                          className={`rounded-xl border p-3 text-left transition-all ${
                            card.active
                              ? "border-neutral-900 bg-neutral-50 shadow-xs"
                              : "border-neutral-200/80 bg-white"
                          }`}
                        >
                          <CardIcon className="w-3.5 h-3.5 text-neutral-700 mb-1.5" />
                          <p className="text-[11px] font-medium text-neutral-800 leading-snug">
                            {card.text}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {activeItem.actionHref ? (
                    <Link
                      href={activeItem.actionHref}
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-medium transition-colors"
                    >
                      <span>{activeItem.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <div className="w-full max-w-[440px] rounded-full border border-neutral-200 px-3.5 py-1.5 flex items-center justify-between text-[11px] text-neutral-400">
                      <span>Ask AI tutor anything about this feature...</span>
                      <span className="w-5 h-5 rounded-full bg-neutral-200 text-neutral-600 flex items-center justify-center">
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Back / Next */}
          <div className="px-4 sm:px-7 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:py-3.5 border-t border-neutral-100 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => {
                if (activeIndex > 0) {
                  setSelectedId(filteredItems[activeIndex - 1].id);
                }
              }}
              className="px-4 py-1.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-[13px] font-medium text-neutral-700 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeIndex < filteredItems.length - 1) {
                  setSelectedId(filteredItems[activeIndex + 1].id);
                } else {
                  onClose();
                }
              }}
              className="px-4 py-1.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-[13px] font-medium transition-colors cursor-pointer"
            >
              {activeIndex < filteredItems.length - 1 ? "Next" : "Done"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
