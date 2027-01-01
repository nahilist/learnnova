"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUp,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Edit3,
  FileText,
  Filter,
  FlaskConical,
  Headphones,
  Image as ImageIcon,
  Layers,
  Link2,
  MessageSquare,
  Mic,
  MoreVertical,
  Pause,
  Play,
  Plus,
  QrCode,
  Search,
  SlidersHorizontal,
  Square,
  Star,
  Upload,
  Wifi,
  X,
  Check,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import {
  AppleIcon,
  GooglePlayIcon,
  HarvardSeal,
  LearnNovaMark,
  MITSeal,
  MichiganBlockM,
  MichiganStateSeal,
  PrincetonSeal,
  StanfordSeal,
  UCLASeal,
} from "@/components/Icons";

const MOBILE_FAQS: FaqItem[] = [
  {
    question: "What can I do in the LearnNova app?",
    answer:
      "Upload PDFs, lecture slides, YouTube videos, audio recordings, and notes to generate summaries, flashcards, podcasts, quizzes, and interactive AI tutor chats on the go.",
  },
  {
    question: "Who is LearnNova for?",
    answer:
      "LearnNova is built for students, researchers, and lifelong learners who want faster comprehension, active recall, and grounded answers from their own study materials.",
  },
  {
    question: "Can I use LearnNova on both web and mobile?",
    answer:
      "Yes. Your library, spaces, summaries, flashcards, and tutor chats stay synced across desktop web and mobile.",
  },
  {
    question: "What kinds of materials can I upload?",
    answer:
      "You can upload PDFs, DOCX and PPTX slides, YouTube lecture links, recorded audio, images, and pasted text.",
  },
  {
    question: "Can I study on the go with LearnNova?",
    answer:
      "Yes. Review flashcards, listen to AI study summaries, take practice quizzes, and chat with your materials anywhere.",
  },
  {
    question: "Can LearnNova help me with homework or problem solving?",
    answer:
      "Yes. LearnNova walks through concepts step by step using citations tied directly to your uploaded notes and textbooks.",
  },
  {
    question: "Does LearnNova support different languages?",
    answer:
      "Yes. You can upload and ask questions across major languages while keeping source terminology accurate.",
  },
  {
    question: "Is LearnNova free to use?",
    answer:
      "Free accounts include 5 uses to test uploads and AI tutoring, with Monthly and Yearly Pro or Team plans available anytime.",
  },
];

const MOBILE_REVIEWS = [
  {
    quote:
      "LearnNova AI's summaries have completely transformed my lesson planning. I can quickly extract core ideas from educational videos, giving me more time to focus on teaching my students.",
    author: "Emma Roberts",
    role: "Elementary School Teacher",
  },
  {
    quote:
      "As a startup founder, time is my most valuable asset. LearnNova AI's efficient YouTube transcript summaries help me stay ahead of market trends without hours of watching videos.",
    author: "Mark Donovan",
    role: "Entrepreneur & CEO",
  },
  {
    quote:
      "I rely on LearnNova AI to turn dense research webinars into concise study guides. Instant citations pinpoint methods and key findings across publications, saving hours every week.",
    author: "Dr. S. Patel",
    role: "Senior Research Scientist",
  },
  {
    quote:
      "I definitely plan to use LearnNova in my courses so students have flashcards, quizzes, and mobile audio summaries right from lecture PDFs.",
    author: "G. Shaw Jr.",
    role: "Assistant Professor, UNC",
  },
];

const WAVEFORM_BARS = [
  6, 12, 18, 9, 22, 14, 7, 15, 24, 11, 8, 19, 13, 21, 9, 16, 23, 12, 8, 17, 11,
  19, 10, 6, 14, 20, 9, 13,
];

function StoreQrTile({
  store,
  notice,
  onSelect,
}: {
  store: "apple" | "google";
  notice: string | null;
  onSelect: () => void;
}) {
  const isApple = store === "apple";
  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        onClick={onSelect}
        className="w-[154px] h-[48px] rounded-xl bg-black hover:bg-neutral-800 text-white px-3.5 flex items-center justify-center gap-2.5 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
      >
        {isApple ? (
          <AppleIcon className="w-5 h-5 shrink-0" />
        ) : (
          <GooglePlayIcon className="w-5 h-5 shrink-0" />
        )}
        <div className="text-left leading-tight">
          <span className="block text-[9px] text-neutral-300 tracking-wide">
            {isApple ? "Download on the" : "GET IT ON"}
          </span>
          <span className="block text-[14px] font-semibold tracking-tight">
            {isApple ? "App Store" : "Google Play"}
          </span>
        </div>
      </button>

      <div className="relative w-[154px] h-[154px] rounded-2xl border-2 border-neutral-900 bg-white p-2.5 flex items-center justify-center shadow-2xs">
        <QrCode className="w-full h-full text-neutral-900" strokeWidth={1.6} />
        <span className="absolute px-2.5 py-0.5 rounded-full bg-white/95 border border-neutral-300 text-[10px] font-semibold text-neutral-900 shadow-xs">
          Coming Soon
        </span>
      </div>
      {notice && (
        <span className="text-[11px] font-medium text-emerald-700 animate-in fade-in duration-150">
          {notice}
        </span>
      )}
    </div>
  );
}

export default function MobileAppPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const showcaseRef = useRef<HTMLDivElement>(null);
  const useCasesRef = useRef<HTMLDivElement>(null);
  const [storeNotice, setStoreNotice] = useState<string | null>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const ctx = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!reduced && heroRef.current) {
        gsap.from(heroRef.current.children, {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      if (showcaseRef.current && window.matchMedia("(min-width: 768px)").matches) {
        gsap.fromTo(
          showcaseRef.current,
          {
            y: 44,
            scale: 0.88,
            rotationX: 20,
            transformPerspective: 1000,
            transformOrigin: "50% 100%",
          },
          {
            y: 0,
            scale: 1,
            rotationX: 0,
            ease: "none",
            scrollTrigger: {
              trigger: showcaseRef.current,
              start: "top 95%",
              end: "top 24%",
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (!reduced && useCasesRef.current) {
        gsap.from(useCasesRef.current.children, {
          y: 24,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: useCasesRef.current,
            start: "top 82%",
            once: true,
          },
        });
      }
    });

    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  const handleStoreClick = (label: string) => {
    setStoreNotice(`${label} app coming soon!`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900 selection:bg-neutral-200 overflow-x-clip">
      <Navbar />

      <main className="flex-1 w-full">
        {/* 1. Hero + Store QR Section */}
        <section
          ref={heroRef}
          className="pt-14 sm:pt-20 pb-14 sm:pb-20 px-4 max-w-[1160px] mx-auto text-center"
        >
          <h1 className="text-4xl sm:text-5xl md:text-[56px] font-semibold text-[#111111] tracking-[-0.03em] leading-[1.1] mb-4">
            Learn anywhere, anytime
          </h1>

          <p className="text-base sm:text-lg md:text-[18px] text-neutral-500 font-normal leading-relaxed max-w-xl mx-auto mb-9">
            Turns your learning materials into notes, interactive chats, quizzes, and
            more, wherever you learn
          </p>

          <div className="flex flex-wrap items-start justify-center gap-7 sm:gap-10">
            <StoreQrTile
              store="apple"
              notice={storeNotice?.includes("App Store") ? storeNotice : null}
              onSelect={() => handleStoreClick("App Store")}
            />
            <StoreQrTile
              store="google"
              notice={storeNotice?.includes("Google Play") ? storeNotice : null}
              onSelect={() => handleStoreClick("Google Play")}
            />
          </div>
        </section>

        {/* 2. 3-Phone Dark Showcase Frame with ScrollTrigger 3D Tilt */}
        <section className="max-w-[1140px] mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
          <div
            ref={showcaseRef}
            className="bg-[#1e1e1e] rounded-[28px] sm:rounded-[34px] border-[3px] border-[#d4d4d8]/80 shadow-[0_24px_70px_rgba(0,0,0,0.14)] px-5 py-8 sm:px-10 sm:py-12 will-change-transform"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-9 items-center max-w-[960px] mx-auto">
              {/* Phone 1: Study Screen */}
              <div className="mx-auto w-full max-w-[270px] rounded-[34px] bg-[#f8f8f9] border border-white/70 shadow-2xl overflow-hidden text-left">
                <div className="px-4 pt-4 pb-2 flex items-center justify-between text-[11px] font-semibold text-neutral-900">
                  <ChevronLeft className="w-3.5 h-3.5 text-neutral-700" />
                  <span className="truncate px-1">Chemistry - Acid &amp; Bases</span>
                  <MoreVertical className="w-3.5 h-3.5 text-neutral-600" />
                </div>

                <div className="grid grid-cols-2 text-center text-[10.5px] font-medium border-b border-neutral-200/80 mb-2.5">
                  <span className="pb-1.5 text-neutral-500">Content</span>
                  <span className="pb-1.5 text-neutral-950 font-semibold border-b-2 border-neutral-950">
                    Study
                  </span>
                </div>

                <div className="px-3">
                  <p className="text-[9.5px] font-medium text-neutral-500 mb-1">Generate</p>
                  <div className="bg-white rounded-xl border border-neutral-200/70 divide-y divide-neutral-100">
                    {[
                      { icon: Layers, label: "Flashcards", pill: "bg-amber-50 text-amber-500", sliders: true },
                      { icon: Check, label: "Quiz", pill: "bg-rose-50 text-rose-500", sliders: true },
                      { icon: Headphones, label: "Podcast", pill: "bg-violet-50 text-violet-500", sliders: true },
                      { icon: FileText, label: "Summary", pill: "bg-sky-50 text-sky-500", sliders: true },
                      { icon: BookOpen, label: "Chapters", pill: "bg-emerald-50 text-emerald-500", sliders: false },
                      { icon: Edit3, label: "Notes", pill: "bg-amber-50 text-amber-600", sliders: false },
                    ].map((row) => {
                      const Icon = row.icon;
                      return (
                        <div
                          key={row.label}
                          className="flex items-center justify-between px-2.5 py-1.5 text-[10px] text-neutral-800"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <span className={`w-4 h-4 rounded-full flex items-center justify-center ${row.pill}`}>
                              <Icon className="w-2.5 h-2.5" />
                            </span>
                            {row.label}
                          </span>
                          {row.sliders ? (
                            <SlidersHorizontal className="w-2.5 h-2.5 text-neutral-400" />
                          ) : (
                            <ChevronRight className="w-2.5 h-2.5 text-neutral-400" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-2.5 mb-1 flex items-center justify-between text-[9.5px] text-neutral-500">
                    <span className="font-medium">My Sets</span>
                    <span className="inline-flex items-center gap-1">
                      <Filter className="w-2.5 h-2.5" />
                      Filter (1)
                    </span>
                  </div>

                  <div className="bg-white rounded-xl border border-neutral-200/70 divide-y divide-neutral-100">
                    <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5">
                      <div className="min-w-0">
                        <p className="text-[9.5px] font-medium text-neutral-900 truncate">
                          Acids, Bases, and Acid-Base Reacti...
                        </p>
                        <p className="text-[8px] text-neutral-400">Default</p>
                      </div>
                      <span className="w-4 h-4 rounded-full bg-black text-white flex items-center justify-center shrink-0">
                        <Play className="w-2 h-2 fill-current" />
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5">
                      <div>
                        <p className="text-[9.5px] font-medium text-neutral-900">Detailed Summary</p>
                        <p className="text-[8px] text-neutral-400">2/6/2026</p>
                      </div>
                      <ChevronRight className="w-2.5 h-2.5 text-neutral-400" />
                    </div>
                    <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5">
                      <div>
                        <p className="text-[9.5px] font-medium text-neutral-900">
                          Everyday pH Values and Acidity
                        </p>
                        <p className="text-[8px] text-neutral-400">20 cards for today</p>
                      </div>
                      <ChevronRight className="w-2.5 h-2.5 text-neutral-400" />
                    </div>
                    <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5">
                      <div>
                        <p className="text-[9.5px] font-medium text-neutral-900">
                          Acids, Bases, and Redox Reactions
                        </p>
                        <p className="text-[8px] text-neutral-400">2/5/2026</p>
                      </div>
                      <ChevronRight className="w-2.5 h-2.5 text-neutral-400" />
                    </div>
                  </div>
                </div>

                <div className="p-3 mt-1">
                  <div className="flex items-center justify-between rounded-full bg-white border border-neutral-200 px-2.5 py-1.5">
                    <span className="flex items-center gap-2 text-[10px] text-neutral-400">
                      <Plus className="w-3 h-3 text-neutral-600" />
                      Learn anything
                    </span>
                    <span className="w-4.5 h-4.5 rounded-full bg-neutral-400 text-white flex items-center justify-center">
                      <ArrowUp className="w-2.5 h-2.5" />
                    </span>
                  </div>
                </div>
              </div>

              {/* Phone 2: Home & Add Content Sheet */}
              <div className="mx-auto w-full max-w-[270px] rounded-[34px] bg-[#b5b5b5] border border-white/70 shadow-2xl overflow-hidden text-left flex flex-col justify-between min-h-[470px]">
                <div>
                  <div className="px-5 pt-3 flex items-center justify-between text-[10px] font-semibold text-neutral-900">
                    <span>9:41</span>
                    <Wifi className="w-3 h-3" />
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between">
                    <LearnNovaMark className="w-5 h-5 text-neutral-950" />
                    <Search className="w-3.5 h-3.5 text-neutral-700" />
                  </div>
                  <div className="px-4 pb-3">
                    <p className="text-[11px] font-semibold text-neutral-900 mb-2">Jump back in</p>
                    <div className="rounded-2xl bg-black/15 p-3 border border-black/10">
                      <p className="text-[11px] font-semibold text-neutral-900 truncate mb-2">
                        The Genetic Code &amp; Translation
                      </p>
                      <div className="w-full h-1.5 rounded-full bg-black/15 overflow-hidden mb-1">
                        <div className="w-3/5 h-full bg-emerald-700 rounded-full" />
                      </div>
                      <p className="text-[8.5px] text-neutral-800 mb-2">6/10 questions complete</p>
                      <div className="w-full py-1.5 rounded-full bg-neutral-950 text-white text-[10px] font-medium text-center">
                        Continue Quiz
                      </div>
                    </div>
                  </div>
                </div>

                {/* Add Content Drawer */}
                <div className="bg-white rounded-t-[24px] px-4 pt-2.5 pb-4 shadow-xl">
                  <div className="w-8 h-1 rounded-full bg-neutral-300 mx-auto mb-2.5" />
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-semibold text-neutral-900">Add Content</span>
                    <X className="w-3.5 h-3.5 text-neutral-500" />
                  </div>

                  <div className="rounded-xl border border-neutral-100 bg-neutral-50/70 divide-y divide-neutral-100 mb-2.5">
                    {[
                      { icon: Upload, label: "Upload File" },
                      { icon: Link2, label: "YouTube, Website" },
                      { icon: FileText, label: "Paste Text" },
                      { icon: Mic, label: "Record" },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <div key={opt.label} className="flex items-center gap-2.5 px-3 py-2 text-[10.5px] font-medium text-neutral-800">
                          <Icon className="w-3.5 h-3.5 text-neutral-500" />
                          <span>{opt.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-xl border border-neutral-100 bg-neutral-50/70 divide-y divide-neutral-100">
                    <div className="flex items-center gap-2.5 px-3 py-2 text-[10.5px] font-medium text-neutral-800">
                      <MessageSquare className="w-3.5 h-3.5 text-neutral-500" />
                      <span>Chat</span>
                    </div>
                    <div className="flex items-center gap-2.5 px-3 py-2 text-[10.5px] font-medium text-neutral-800">
                      <ImageIcon className="w-3.5 h-3.5 text-neutral-500" />
                      <span>Image</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Phone 3: Transcript & Live Voice Recording */}
              <div className="mx-auto w-full max-w-[270px] rounded-[34px] bg-white border border-white/70 shadow-2xl overflow-hidden text-left flex flex-col justify-between min-h-[470px]">
                <div>
                  <div className="px-5 pt-3 flex items-center justify-between text-[10px] font-semibold text-neutral-900">
                    <span>9:41</span>
                    <Wifi className="w-3 h-3" />
                  </div>
                  <div className="px-3.5 py-2 flex items-center justify-between text-[11px] font-semibold text-neutral-900">
                    <ChevronLeft className="w-3.5 h-3.5 text-neutral-700" />
                    <span className="truncate px-1">Introduction to the Human Brain</span>
                    <MoreVertical className="w-3.5 h-3.5 text-neutral-600" />
                  </div>

                  <div className="px-3.5 pb-2 flex items-center justify-between text-[10px]">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-neutral-100 font-semibold text-neutral-900">
                        Chapters
                      </span>
                      <span className="text-neutral-500">Transcripts</span>
                    </div>
                    <Search className="w-3 h-3 text-neutral-400" />
                  </div>

                  <div className="px-3.5 space-y-2.5">
                    <div className="rounded-xl bg-[#f4f4f5] p-2.5">
                      <p className="text-[8.5px] text-neutral-400 mb-1">
                        Exploring Cognitive Science Concepts · 00:00
                      </p>
                      <p className="text-[9.5px] leading-[1.45] text-neutral-800">
                        The discussion introduces cognitive science by emphasizing
                        understanding more than physical properties, akin to analyzing
                        a book&apos;s text for its meaning across neurons and brains.
                      </p>
                    </div>
                    <div className="px-1 opacity-55">
                      <p className="text-[8.5px] text-neutral-400 mb-1">
                        Neural Activity in Cognitive Science · 00:30
                      </p>
                      <p className="text-[9.5px] leading-[1.4] text-neutral-600 line-clamp-3">
                        This section delves into the significance of individual neurons
                        in both animal and human brains during clinical settings.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-3.5 pb-3 pt-2">
                  {/* Live Animated Audio Waveform */}
                  <div className="flex items-center justify-center gap-0.5 h-6 mb-1.5">
                    {WAVEFORM_BARS.map((h, i) => (
                      <span
                        key={i}
                        style={{ height: `${h}px`, animationDelay: `${(i % 6) * 120}ms` }}
                        className="w-[2px] rounded-full bg-neutral-800 animate-pulse"
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[8.5px] text-neutral-500 mb-2">
                    <span className="inline-flex items-center gap-1 text-red-500 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                      Recording...
                    </span>
                    <span>01:03</span>
                  </div>
                  <div className="flex items-center justify-center gap-3 mb-2.5">
                    <span className="w-8 h-8 rounded-full bg-neutral-100 text-neutral-800 flex items-center justify-center">
                      <Pause className="w-3.5 h-3.5 fill-current" />
                    </span>
                    <span className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center">
                      <Square className="w-3 h-3 fill-current" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-full bg-neutral-50 border border-neutral-200 px-2.5 py-1.5">
                    <span className="flex items-center gap-2 text-[10px] text-neutral-400">
                      <Plus className="w-3 h-3 text-neutral-600" />
                      Learn anything
                    </span>
                    <span className="w-4.5 h-4.5 rounded-full bg-neutral-400 text-white flex items-center justify-center">
                      <ArrowUp className="w-2.5 h-2.5" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Trusted By Learners & University Seals */}
        <section className="max-w-[1140px] mx-auto px-4 sm:px-6 pb-16 sm:pb-20 text-center">
          <p className="text-base sm:text-[17px] text-neutral-500 font-normal tracking-[-0.01em] mb-10">
            Trusted by 2.5 million learners all over the world
          </p>
          <div className="flex flex-wrap items-center justify-center gap-7 sm:gap-12 md:gap-14 opacity-90">
            <MichiganStateSeal className="h-9 sm:h-10 w-auto" />
            <MITSeal className="h-7 sm:h-8 w-auto" />
            <MichiganBlockM className="h-8 sm:h-9 w-auto" />
            <PrincetonSeal className="h-9 sm:h-10 w-auto" />
            <HarvardSeal className="h-9 sm:h-10 w-auto" />
            <StanfordSeal className="h-9 sm:h-10 w-auto" />
            <UCLASeal className="h-9 sm:h-10 w-auto" />
          </div>
        </section>

        {/* 4. Built for Different Use Cases */}
        <section className="max-w-[760px] mx-auto px-4 sm:px-6 py-12 sm:py-16 text-center">
          <h2 className="text-3xl sm:text-4xl md:text-[42px] font-semibold text-neutral-900 tracking-[-0.03em] mb-3">
            Built for Different Use Cases
          </h2>
          <p className="text-base sm:text-[17px] text-neutral-500 font-normal mb-10">
            Made for students, researchers, and lifelong learners on the go
          </p>

          <div ref={useCasesRef} className="space-y-4 text-left">
            {[
              {
                icon: BookOpen,
                title: "For Students",
                desc: "Review notes, quizzes, and study tools from your learning materials anytime, right from your phone.",
              },
              {
                icon: FlaskConical,
                title: "For Researchers",
                desc: "Explore complex topics, revisit key ideas, and chat with your materials wherever you are.",
              },
              {
                icon: Headphones,
                title: "For Lifelong Learners",
                desc: "Turn videos, PDFs, and notes into summaries, interactive chats, and quizzes you can use on the go.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-2xl bg-[#f7f7f8] border border-neutral-200/80 p-6 sm:p-7 hover:border-neutral-300 transition-colors"
                >
                  <Icon className="w-4 h-4 text-neutral-900 mb-3" strokeWidth={2} />
                  <h3 className="text-base sm:text-[17px] font-semibold text-neutral-900 mb-1.5">
                    {card.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-neutral-500 font-normal leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. What people are saying (Marquee Cards) */}
        <section className="w-full py-16 md:py-20 bg-white overflow-hidden select-none">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 mb-10 text-center">
            <h2 className="text-3xl sm:text-4xl md:text-[42px] font-semibold text-neutral-900 tracking-[-0.03em]">
              What people are saying
            </h2>
          </div>

          <div className="relative w-full overflow-hidden mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            <div className="animate-marquee flex gap-6 items-stretch py-3">
              {[...MOBILE_REVIEWS, ...MOBILE_REVIEWS].map((item, idx) => (
                <div
                  key={idx}
                  className="w-[320px] sm:w-[370px] p-6 sm:p-7 rounded-2xl bg-white border border-neutral-200/90 shadow-2xs flex flex-col justify-between text-center shrink-0"
                >
                  <div>
                    <div className="flex items-center justify-center gap-1 mb-4" aria-label="5 stars">
                      {[...Array(5)].map((_, sIdx) => (
                        <Star key={sIdx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-[14px] sm:text-[15px] text-neutral-800 leading-relaxed">
                      {item.quote}
                    </p>
                  </div>
                  <div className="pt-5 mt-5">
                    <p className="text-[14px] font-medium text-neutral-700">{item.author}</p>
                    <p className="text-xs text-neutral-400 mt-0.5">{item.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. FAQs Accordion */}
        <FaqSection items={MOBILE_FAQS} />

        {/* 7. Closing CTA Banner */}
        <section className="w-full max-w-[1140px] mx-auto px-4 sm:px-6 pb-20 pt-4">
          <div className="w-full bg-[#f5f5f6] rounded-3xl sm:rounded-[32px] border border-neutral-200/80 py-14 sm:py-20 px-6 text-center">
            <h2 className="text-3xl sm:text-4xl md:text-[44px] font-semibold text-neutral-900 tracking-[-0.03em] mb-3">
              Start Studying Smarter Anywhere
            </h2>
            <p className="text-sm sm:text-base text-neutral-500 mb-7">
              Upload your materials and start learning anywhere.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => handleStoreClick("App Store")}
                className="w-[154px] h-[48px] rounded-xl bg-black hover:bg-neutral-800 text-white px-3.5 flex items-center justify-center gap-2.5 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
              >
                <AppleIcon className="w-5 h-5 shrink-0" />
                <div className="text-left leading-tight">
                  <span className="block text-[9px] text-neutral-300">Download on the</span>
                  <span className="block text-[14px] font-semibold">App Store</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleStoreClick("Google Play")}
                className="w-[154px] h-[48px] rounded-xl bg-black hover:bg-neutral-800 text-white px-3.5 flex items-center justify-center gap-2.5 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
              >
                <GooglePlayIcon className="w-5 h-5 shrink-0" />
                <div className="text-left leading-tight">
                  <span className="block text-[9px] text-neutral-300 uppercase">Get it on</span>
                  <span className="block text-[14px] font-semibold">Google Play</span>
                </div>
              </button>
            </div>
            {storeNotice && (
              <p className="mt-4 text-xs font-medium text-neutral-600">{storeNotice}</p>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
