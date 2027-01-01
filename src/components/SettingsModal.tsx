"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CreditCard,
  Database,
  Edit3,
  FileText,
  Flame,
  Info,
  Palette,
  User,
  Users,
  X,
} from "lucide-react";

type SettingsTab = "account" | "personalization" | "billing" | "members" | "data";

export interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId?: string;
  displayName: string;
  email: string;
  createdAt: string | null;
  studyStreak: number;
  contentCount: number;
  spaceCount: number;
  usage: {
    plan?: "free" | "pro" | "team";
    billingCycle?: "monthly" | "yearly" | null;
    totalUsed?: number;
    totalLimit?: number;
    uploadsUsed: number;
    uploadsLimit: number;
  };
  appearance: "light" | "dark" | "system";
  studyGoal: string;
  onUpdateAppearance: (next: "light" | "dark" | "system") => void;
  onSaveName: (name: string) => Promise<void>;
  onSaveStudyGoal: (goal: string) => Promise<void>;
  onExportWorkspace: () => void;
  onDeleteAccount: () => Promise<void>;
}

function formatCreatedDate(raw: string | null): string {
  if (!raw) return "Recently joined";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return "Recently joined";
  return d.toLocaleDateString("en-US", { month: "long", day: "2-digit", year: "numeric" });
}

export function SettingsModal({
  isOpen,
  onClose,
  userId,
  displayName,
  email,
  createdAt,
  studyStreak,
  contentCount,
  spaceCount,
  usage,
  appearance,
  studyGoal,
  onUpdateAppearance,
  onSaveName,
  onSaveStudyGoal,
  onExportWorkspace,
  onDeleteAccount,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("account");
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(displayName);
  const [savingName, setSavingName] = useState(false);
  const [draftGoal, setDraftGoal] = useState(studyGoal);
  const [goalSaved, setGoalSaved] = useState(false);
  const [copiedReferral, setCopiedReferral] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  if (!isOpen) return null;

  const isFreePlan = !usage.plan || usage.plan === "free";
  const totalUsed = usage.totalUsed ?? 0;
  const totalLimit = usage.totalLimit ?? 5;
  const freeRemaining = Math.max(0, totalLimit - totalUsed);

  const navItems: { id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "account", label: "Account", icon: User },
    { id: "personalization", label: "Personalization", icon: Palette },
    { id: "billing", label: "Plan & Billing", icon: CreditCard },
    { id: "members", label: "Members", icon: Users },
    { id: "data", label: "Data Controls", icon: Database },
  ];

  const handleCopyReferral = () => {
    const url = `${window.location.origin}/?ref=${encodeURIComponent(userId || "learnnova")}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedReferral(true);
    setTimeout(() => setCopiedReferral(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[780px] h-[min(560px,92dvh)] bg-white rounded-2xl sm:rounded-3xl border border-neutral-200 shadow-2xl overflow-hidden flex flex-col md:flex-row animate-in zoom-in-95 duration-200"
      >
        {/* Left Navigation Column */}
        <aside className="w-full md:w-[215px] bg-[#fafafa] border-b md:border-b-0 md:border-r border-neutral-200/80 p-3 flex flex-col shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 mb-2 text-neutral-600 hover:text-neutral-950 rounded-lg hover:bg-neutral-200/60 self-start transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible [scrollbar-width:none]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer text-left ${
                    isActive
                      ? "bg-[#f0f0f1] text-neutral-950"
                      : "text-neutral-600 hover:text-neutral-950 hover:bg-neutral-100"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Content Area */}
        <div className="flex-1 p-4 sm:p-7 pb-[max(1.25rem,env(safe-area-inset-bottom))] overflow-y-auto bg-white">
          {activeTab === "account" && (
            <div>
              {/* Complete Profile Banner */}
              <div className="rounded-2xl border border-blue-200 bg-blue-50/40 px-4 py-3 flex items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full border-2 border-blue-200 bg-blue-100/70 flex items-center justify-center shrink-0">
                    <span className="w-4 h-4 rounded-full border-2 border-dashed border-blue-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-blue-900">Complete Profile</p>
                    <p className="text-[11px] text-blue-600 truncate">Get personalized contents</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("personalization")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 text-blue-700 text-xs font-medium transition-colors cursor-pointer shrink-0"
                >
                  <span>Complete</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Key-Value Rows */}
              <div className="divide-y divide-neutral-200/80 text-[13px]">
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="font-medium text-neutral-900">Name</span>
                  {editingName ? (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!draftName.trim()) return;
                        setSavingName(true);
                        await onSaveName(draftName.trim());
                        setSavingName(false);
                        setEditingName(false);
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        className="w-36 sm:w-auto px-2.5 py-1 rounded-lg border border-neutral-300 text-base sm:text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
                        autoFocus
                      />
                      <button
                        type="submit"
                        disabled={savingName}
                        className="px-2.5 py-1 rounded-lg bg-neutral-900 text-white text-[11px] font-medium cursor-pointer"
                      >
                        {savingName ? "..." : "Save"}
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-2 text-neutral-600">
                      <span>{displayName}</span>
                      <button
                        type="button"
                        aria-label="Edit name"
                        onClick={() => {
                          setDraftName(displayName);
                          setEditingName(true);
                        }}
                        className="p-1 text-neutral-400 hover:text-neutral-900 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="font-medium text-neutral-900 shrink-0">Email</span>
                  <span className="text-neutral-600 text-right break-all sm:break-normal">{email}</span>
                </div>

                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="font-medium text-neutral-900">Date Created</span>
                  <span className="text-neutral-600">{formatCreatedDate(createdAt)}</span>
                </div>

                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="font-medium text-neutral-900">Streaks</span>
                  <span className="inline-flex items-center gap-1.5 text-neutral-700 font-medium">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    <span>{studyStreak}</span>
                  </span>
                </div>

                <div className="py-3.5 flex items-center justify-between gap-4">
                  <span className="font-medium text-neutral-900">Content Count</span>
                  <span className="inline-flex items-center gap-1.5 text-neutral-700 font-medium">
                    <FileText className="w-3.5 h-3.5 text-blue-500" />
                    <span>{contentCount}</span>
                  </span>
                </div>
              </div>

              {/* Referral Link Row */}
              <div className="pt-5 mt-2 border-t border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <p className="text-[13px] font-semibold text-neutral-900">
                    15% Off - Referral Link
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-0.5 inline-flex items-center gap-1">
                    <span>Invite friends, get 15% off for 1 month per referral</span>
                    <Info className="w-3 h-3 text-neutral-400 shrink-0" />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyReferral}
                  className="px-4 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  {copiedReferral ? "Copied ✓" : "Copy Link"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "personalization" && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">Personalization</h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Customize workspace appearance and your study goals.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-medium text-neutral-900">Appearance</p>
                  <p className="text-[11px] text-neutral-500 mt-0.5">
                    Match system theme or force Light / Dark
                  </p>
                </div>
                <div className="inline-flex p-0.5 rounded-xl bg-neutral-100 border border-neutral-200/80 text-xs">
                  {(["system", "light", "dark"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onUpdateAppearance(opt)}
                      className={`px-3 py-1 rounded-lg capitalize cursor-pointer transition-colors ${
                        appearance === opt
                          ? "bg-white text-neutral-950 shadow-2xs font-semibold"
                          : "text-neutral-600 hover:text-neutral-900"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await onSaveStudyGoal(draftGoal);
                  setGoalSaved(true);
                  setTimeout(() => setGoalSaved(false), 2000);
                }}
                className="p-4 rounded-2xl border border-neutral-200/80 space-y-3"
              >
                <label className="block text-[13px] font-medium text-neutral-900">
                  Study Focus / Course Goal
                </label>
                <input
                  type="text"
                  value={draftGoal}
                  onChange={(e) => setDraftGoal(e.target.value)}
                  placeholder="e.g. MCAT Biology, Organic Chemistry, CS50..."
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-200 text-base sm:text-[13px] focus:outline-none focus:border-neutral-900"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-medium cursor-pointer inline-flex items-center gap-1.5"
                  >
                    {goalSaved && <Check className="w-3.5 h-3.5" />}
                    <span>{goalSaved ? "Saved" : "Save Profile"}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === "billing" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">Plan &amp; Billing</h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Manage your LearnNova subscription and 5-use free allowance.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <p className="text-[14px] font-semibold text-neutral-900">
                    {isFreePlan
                      ? "Starter Free Plan"
                      : `${usage.plan === "team" ? "Team & Lab" : "LearnNova Pro"} (${usage.billingCycle === "yearly" ? "Yearly" : "Monthly"})`}
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    {isFreePlan
                      ? `${freeRemaining} of ${totalLimit} free uses remaining`
                      : `${usage.uploadsUsed} / ${usage.uploadsLimit} uploads used today`}
                  </p>
                </div>
                <Link
                  href={isFreePlan && freeRemaining === 0 ? "/pricing?limit=reached" : "/pricing"}
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors shrink-0"
                >
                  {isFreePlan ? "Upgrade Monthly / Yearly" : "Manage Plan"}
                </Link>
              </div>
            </div>
          )}

          {activeTab === "members" && (
            usage.plan === "team" ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-neutral-900">Members</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Team &amp; Lab workspace collaborators and active seats.
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-200/80 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-semibold text-neutral-900">{displayName}</p>
                    <p className="text-[11px] text-neutral-500">{email}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-medium">
                    Team Owner
                  </span>
                </div>
              </div>
            ) : (
              <div className="min-h-[300px] flex flex-col items-center justify-center text-center px-4">
                <Users className="w-10 h-10 text-neutral-500 mb-3" strokeWidth={1.6} />
                <h3 className="text-base font-semibold text-neutral-900">No Teams</h3>
                <p className="text-xs sm:text-[13px] font-medium text-neutral-800 mt-1.5">
                  Upgrade to a team plan to share spaces and learning features.
                </p>
                <p className="text-xs text-neutral-500 mt-1 max-w-md leading-relaxed">
                  If someone invites you to their team, you&apos;ll receive an email notification with instructions to join.
                </p>
                <Link
                  href="/pricing"
                  onClick={onClose}
                  className="mt-5 px-4 py-2 rounded-xl border border-neutral-200/90 bg-white hover:bg-neutral-50 text-xs sm:text-[13px] font-medium text-neutral-900 shadow-2xs transition-colors"
                >
                  View Team Plans
                </Link>
              </div>
            )
          )}

          {activeTab === "data" && (
            <div className="divide-y divide-neutral-200/80">
              <div className="pb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13.5px] font-medium text-neutral-900">Export your data</p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Download {spaceCount} {spaceCount === 1 ? "space" : "spaces"} &amp; {contentCount}{" "}
                    study {contentCount === 1 ? "item" : "items"} as JSON
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onExportWorkspace}
                  className="px-4 py-1.5 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-900 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer shrink-0"
                >
                  Export
                </button>
              </div>

              <div className="py-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-[13.5px] font-medium text-neutral-900">Delete Account</p>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError("");
                      setConfirmDelete((prev) => !prev);
                    }}
                    className="px-4 py-1.5 rounded-xl border border-red-300 bg-white hover:bg-red-50 text-red-500 hover:text-red-600 text-xs sm:text-[13px] font-medium transition-colors cursor-pointer shrink-0"
                  >
                    Delete
                  </button>
                </div>

                {confirmDelete && (
                  <div className="mt-4 rounded-2xl border border-red-200 bg-red-50/70 p-4 space-y-3 text-xs">
                    <p className="text-red-900 leading-relaxed">
                      This permanently removes your uploaded files, course spaces, notes, flashcards,
                      quizzes, chats, and profile data. Export your data first if you want a backup.
                    </p>
                    {deleteError && <p className="text-red-700 font-medium">{deleteError}</p>}
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={onExportWorkspace}
                        className="px-3 py-1.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-800 font-medium cursor-pointer"
                      >
                        Export First
                      </button>
                      <button
                        type="button"
                        disabled={deletingAccount}
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-1.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 font-medium cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={deletingAccount}
                        onClick={async () => {
                          setDeleteError("");
                          setDeletingAccount(true);
                          try {
                            await onDeleteAccount();
                          } catch (err: unknown) {
                            setDeleteError(
                              err instanceof Error ? err.message : "Failed to delete account."
                            );
                            setDeletingAccount(false);
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {deletingAccount ? "Deleting..." : "Confirm Delete"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
