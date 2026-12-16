'use client';

import React, { useEffect, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Download,
  Lock,
  Unlock,
  X,
} from 'lucide-react';
import { STARTUP_PRESETS } from '@/lib/presets';
import {
  AgentRunResult,
  RuntimeMode,
  StartupBrief,
} from '@/types/agent';

interface ClickRipple {
  id: number;
  x: number;
  y: number;
}

export default function PitchGuardApp() {
  const [brief, setBrief] = useState<StartupBrief>(STARTUP_PRESETS[0]);
  const [runtimeMode, setRuntimeMode] = useState<RuntimeMode>('demo');
  const [groqApiKey, setGroqApiKey] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AgentRunResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [showEthicsModal, setShowEthicsModal] = useState(false);
  const [ripples, setRipples] = useState<ClickRipple[]>([]);

  // Mouse-following ripple/glow
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const smoothX = useSpring(mouseX, { stiffness: 220, damping: 28 });
  const smoothY = useSpring(mouseY, { stiffness: 220, damping: 28 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    const handleClick = (e: MouseEvent) => {
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 700);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
    };
  }, [mouseX, mouseY]);

  const allMemoApproved = result ? result.memo.every((m) => m.approved) : false;
  const allQaApproved = result ? result.qaList.every((q) => q.approved) : false;
  const checkpointCleared = Boolean(result && allMemoApproved && allQaApproved);

  async function handleRunAgent(e: React.FormEvent) {
    e.preventDefault();
    setIsRunning(true);
    setError(null);
    try {
      const res = await fetch('/api/agent/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief, runtimeMode, groqApiKey }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Agent run failed');
      } else {
        setResult(data);
      }
    } catch {
      setError('Network error while running agent.');
    } finally {
      setIsRunning(false);
    }
  }

  function toggleMemoApproval(id: string) {
    if (!result) return;
    setResult({
      ...result,
      memo: result.memo.map((m) =>
        m.id === id ? { ...m, approved: !m.approved } : m
      ),
    });
  }

  function updateMemoContent(id: string, content: string) {
    if (!result) return;
    setResult({
      ...result,
      memo: result.memo.map((m) => (m.id === id ? { ...m, content } : m)),
    });
  }

  function toggleQaApproval(id: string) {
    if (!result) return;
    setResult({
      ...result,
      qaList: result.qaList.map((q) =>
        q.id === id ? { ...q, approved: !q.approved } : q
      ),
    });
  }

  function approveAllCheckpoint() {
    if (!result) return;
    setResult({
      ...result,
      memo: result.memo.map((m) => ({ ...m, approved: true })),
      qaList: result.qaList.map((q) => ({ ...q, approved: true })),
      trace: result.trace.map((t) =>
        t.id === 'step-4' || t.id === 'step-5'
          ? { ...t, status: 'completed' }
          : t
      ),
    });
  }

  function buildMarkdownExport(): string {
    if (!result) return '';
    const memoMd = result.memo
      .map((m) => `## ${m.title}\n\n${m.content}`)
      .join('\n\n');
    const slidesMd = result.slides
      .map(
        (s) =>
          `### Slide ${s.slideNumber}: ${s.title}\n*${s.keyMessage}*\n${s.bulletPoints
            .map((b) => `- ${b}`)
            .join('\n')}`
      )
      .join('\n\n');
    const qaMd = result.qaList
      .map(
        (q) =>
          `**[${q.category} | ${q.riskLevel} Risk] ${q.question}**\n> ${q.suggestedAnswer}`
      )
      .join('\n\n');

    return `# ${brief.name} — Investor Prep Pack\n\n${memoMd}\n\n---\n\n# 10-Slide Pitch Deck Outline\n\n${slidesMd}\n\n---\n\n# Devil's Advocate Q&A\n\n${qaMd}\n`;
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(buildMarkdownExport());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadMarkdown() {
    const md = buildMarkdownExport();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${brief.name.toLowerCase().replace(/\s+/g, '-')}-investor-pack.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0D0D0D] text-white antialiased selection:bg-[#FF5722] selection:text-white">
      {/* Mouse-Following Ripple Glow */}
      <motion.div
        style={{ x: smoothX, y: smoothY }}
        className="pointer-events-none fixed left-0 top-0 z-40 -ml-28 -mt-28 h-56 w-56 rounded-full bg-[#FF5722]/15 blur-2xl"
      />
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ scale: 0, opacity: 0.55 }}
            animate={{ scale: 3.2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            style={{ left: r.x - 24, top: r.y - 24 }}
            className="pointer-events-none fixed z-40 h-12 w-12 rounded-full border border-[#FF5722]/70"
          />
        ))}
      </AnimatePresence>

      {/* WARM GRADIENT HERO (FOLIOBLOX STYLE) */}
      <section className="relative overflow-hidden rounded-b-[2.5rem] bg-gradient-to-br from-[#FF5722] via-[#B8281A] to-[#1A0D0A] px-6 pb-14 pt-6 shadow-2xl">
        <div className="mx-auto max-w-5xl">
          {/* Top Nav */}
          <header className="flex items-center justify-between pb-14">
            <div className="flex items-center gap-2.5">
              <svg
                width="26"
                height="28"
                viewBox="0 0 26 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M13 2L3 6.2V13.5C3 19.8 7.2 25.1 13 26.8C18.8 25.1 23 19.8 23 13.5V6.2L13 2Z"
                  stroke="#141414"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <rect x="7.5" y="15" width="2.6" height="4.5" rx="0.6" fill="#141414" />
                <rect x="11.7" y="12" width="2.6" height="7.5" rx="0.6" fill="#141414" />
                <rect x="15.9" y="8.5" width="2.6" height="11" rx="0.6" fill="#141414" />
              </svg>
              <span className="text-base font-bold tracking-tight">
                <span className="text-white">Pitch</span>
                <span className="text-[#141414]">Guard</span>
              </span>
            </div>
            <div className="flex items-center gap-6 text-xs text-white/85">
              <a href="#brief" className="hidden transition hover:text-white sm:inline">
                Brief
              </a>
              <button
                type="button"
                onClick={() => setShowEthicsModal(true)}
                className="transition hover:text-white"
              >
                Guardrails
              </button>
              <a
                href="#brief"
                className="inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-4 pr-1.5 text-xs font-semibold text-[#141414] transition hover:bg-neutral-100"
              >
                Start brief
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF5722] text-white">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </a>
            </div>
          </header>

          {/* Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-1 gap-8 pb-14 sm:grid-cols-12 sm:items-end"
          >
            <div className="sm:col-span-7">
              <p className="mb-2 text-xs font-medium text-white/80">
                Equal-Access AI (€0.00 Runtime)
              </p>
              <h1 className="text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl">
                Investor
                <br />
                Prep Agent
              </h1>
            </div>
            <div className="sm:col-span-5">
              <p className="text-sm font-semibold text-white">
                Human judgment by design.
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                Drafts your investor memo, 10-slide outline, and tough Q&amp;A—then
                pauses at a mandatory human checkpoint before export.
              </p>
            </div>
          </motion.div>

          {/* 4-Column Numbered Strip */}
          <div className="grid grid-cols-2 gap-4 border-t border-white/15 pt-6 sm:grid-cols-4">
            {[
              { num: '#01', label: 'Startup Brief' },
              { num: '#02', label: 'Investor Memo' },
              { num: '#03', label: '10-Slide Deck' },
              { num: '#04', label: 'Human Checkpoint' },
            ].map((item) => (
              <div key={item.num}>
                <div className="font-mono text-[11px] font-semibold text-[#FF8A65]">
                  {item.num}
                </div>
                <div className="mt-0.5 text-xs font-medium text-white">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MAIN DARK WORKSPACE */}
      <main className="mx-auto max-w-5xl divide-y divide-white/10 px-6 pb-20">
        {/* SECTION 01: STARTUP BRIEF */}
        <section id="brief" className="py-14">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-[#FF5722]">
                Behind the Raise
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">
                01. Startup Brief
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {STARTUP_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => setBrief(preset)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    brief.name === preset.name
                      ? 'bg-[#FF5722] text-white'
                      : 'bg-white/10 text-neutral-300 hover:bg-white/15'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleRunAgent} className="space-y-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs text-neutral-400">
                  Company
                </label>
                <input
                  type="text"
                  required
                  value={brief.name}
                  onChange={(e) => setBrief({ ...brief, name: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-[#FF5722] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-neutral-400">
                  Stage
                </label>
                <select
                  value={brief.stage}
                  onChange={(e) =>
                    setBrief({
                      ...brief,
                      stage: e.target.value as StartupBrief['stage'],
                    })
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#161616] px-3.5 py-2.5 text-sm text-white focus:border-[#FF5722] focus:outline-none"
                >
                  <option value="Pre-Seed">Pre-Seed</option>
                  <option value="Seed">Seed</option>
                  <option value="Series A">Series A</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-neutral-400">
                  Target Raise
                </label>
                <input
                  type="text"
                  required
                  value={brief.targetRaise}
                  onChange={(e) =>
                    setBrief({ ...brief, targetRaise: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-[#FF5722] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-neutral-400">
                Tagline
              </label>
              <input
                type="text"
                required
                value={brief.tagline}
                onChange={(e) => setBrief({ ...brief, tagline: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white focus:border-[#FF5722] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs text-neutral-400">
                  Problem
                </label>
                <textarea
                  rows={3}
                  required
                  value={brief.problem}
                  onChange={(e) =>
                    setBrief({ ...brief, problem: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-xs leading-relaxed text-white focus:border-[#FF5722] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-neutral-400">
                  Solution
                </label>
                <textarea
                  rows={3}
                  required
                  value={brief.solution}
                  onChange={(e) =>
                    setBrief({ ...brief, solution: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-xs leading-relaxed text-white focus:border-[#FF5722] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-neutral-400">
                  Traction
                </label>
                <textarea
                  rows={3}
                  required
                  value={brief.traction}
                  onChange={(e) =>
                    setBrief({ ...brief, traction: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-xs leading-relaxed text-white focus:border-[#FF5722] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-3">
                <div className="inline-flex rounded-full border border-white/15 bg-white/5 p-1">
                  {(
                    [
                      { id: 'demo', label: 'Demo (€0)' },
                      { id: 'groq', label: 'Groq Free' },
                      { id: 'ollama', label: 'Ollama' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setRuntimeMode(mode.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        runtimeMode === mode.id
                          ? 'bg-[#FF5722] text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
                {runtimeMode === 'groq' && (
                  <input
                    type="password"
                    placeholder="Groq Free Key"
                    value={groqApiKey}
                    onChange={(e) => setGroqApiKey(e.target.value)}
                    className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white focus:border-[#FF5722] focus:outline-none"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={isRunning}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF5722] py-2 pl-5 pr-2 text-xs font-semibold text-white transition hover:bg-[#E64A19] disabled:opacity-50"
              >
                {isRunning ? 'Running...' : 'Run Agent'}
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#FF5722]">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </button>
            </div>

            {error && <p className="text-xs text-[#FF5722]">{error}</p>}
          </form>
        </section>

        {result && (
          <>
            {/* SECTION 02: PROCESS */}
            <section className="py-12">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold tracking-tight">
                  02. Agent Process
                </h2>
                <div className="flex items-center gap-4 text-xs text-neutral-400">
                  <span>{result.modelName}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#FF5722]">
                    <Clock className="h-3.5 w-3.5" />
                    {(result.timeSavedMinutes / 60).toFixed(1)} hrs saved
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {result.trace.map((step, idx) => {
                  const isPaused = step.status === 'paused_checkpoint';
                  const isDone =
                    step.status === 'completed' ||
                    (isPaused && checkpointCleared);

                  return (
                    <div
                      key={step.id}
                      className={`rounded-2xl border p-3.5 text-xs ${
                        isPaused && !checkpointCleared
                          ? 'border-[#FF5722]/60 bg-[#FF5722]/10 text-white'
                          : isDone
                          ? 'border-white/15 bg-white/5 text-white'
                          : 'border-white/5 bg-white/[0.02] text-neutral-500'
                      }`}
                    >
                      <div className="font-mono text-[11px] text-[#FF5722]">
                        0{idx + 1}
                      </div>
                      <div className="mt-1 truncate font-semibold">
                        {step.title.replace(/^\d+\.\s*/, '')}
                      </div>
                      <div className="mt-1 text-[11px] opacity-75">
                        {isPaused && !checkpointCleared
                          ? 'Needs Sign-off'
                          : isDone
                          ? 'Done'
                          : 'Locked'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SECTION 03: INVESTOR MEMO */}
            <section className="py-12">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold tracking-tight">
                  03. Investor Memo
                </h2>
                {!checkpointCleared && (
                  <button
                    type="button"
                    onClick={approveAllCheckpoint}
                    className="rounded-full bg-[#FF5722] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#E64A19]"
                  >
                    Approve All &amp; Unlock
                  </button>
                )}
              </div>

              <div className="space-y-6">
                {result.memo.map((section, idx) => (
                  <div key={section.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold">
                        <span className="mr-2 font-mono text-xs text-[#FF5722]">
                          0{idx + 1}
                        </span>
                        {section.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => toggleMemoApproval(section.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition ${
                          section.approved
                            ? 'bg-white text-[#141414]'
                            : 'border border-white/20 text-neutral-300 hover:border-[#FF5722] hover:text-[#FF5722]'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        {section.approved ? 'Approved' : 'Approve'}
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      value={section.content}
                      onChange={(e) =>
                        updateMemoContent(section.id, e.target.value)
                      }
                      className="w-full rounded-xl border border-white/15 bg-white/5 p-3.5 text-sm leading-relaxed text-neutral-200 focus:border-[#FF5722] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 04: 10-SLIDE DECK */}
            <section className="py-12">
              <h2 className="mb-8 text-xl font-bold tracking-tight">
                04. 10-Slide Pitch Deck
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {result.slides.map((slide) => (
                  <div
                    key={slide.slideNumber}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                  >
                    <div className="font-mono text-[11px] font-semibold text-[#FF5722]">
                      SLIDE {String(slide.slideNumber).padStart(2, '0')}
                    </div>
                    <h3 className="mt-1 text-sm font-bold">{slide.title}</h3>
                    <p className="mt-1 text-xs text-neutral-400">
                      {slide.keyMessage}
                    </p>
                    <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-neutral-300">
                      {slide.bulletPoints.map((bp, i) => (
                        <li key={i}>{bp}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 05: DEVIL'S ADVOCATE Q&A */}
            <section className="py-12">
              <h2 className="mb-8 text-xl font-bold tracking-tight">
                05. Devil&apos;s Advocate Q&amp;A
              </h2>
              <div className="space-y-4">
                {result.qaList.map((qa) => (
                  <div
                    key={qa.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#FF5722]">
                        {qa.category} • {qa.riskLevel} Risk
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleQaApproval(qa.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition ${
                          qa.approved
                            ? 'bg-white text-[#141414]'
                            : 'border border-white/20 text-neutral-300 hover:border-[#FF5722] hover:text-[#FF5722]'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                        {qa.approved ? 'Approved' : 'Approve'}
                      </button>
                    </div>
                    <p className="text-sm font-semibold">{qa.question}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
                      {qa.suggestedAnswer}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* SECTION 06: EXPORT */}
            <section className="py-12">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold tracking-tight">
                  06. Export Investor Pack
                </h2>
                {checkpointCleared ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                    <Unlock className="h-3.5 w-3.5" /> Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF5722]">
                    <Lock className="h-3.5 w-3.5" /> Locked
                  </span>
                )}
              </div>

              {!checkpointCleared ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FF5722]/40 bg-[#FF5722]/10 p-5">
                  <div className="flex items-center gap-2.5 text-xs">
                    <AlertCircle className="h-4 w-4 shrink-0 text-[#FF5722]" />
                    Approve all Investor Memo sections and Q&amp;As above to
                    unlock export.
                  </div>
                  <button
                    type="button"
                    onClick={approveAllCheckpoint}
                    className="rounded-full bg-[#FF5722] px-4 py-2 text-xs font-semibold text-white hover:bg-[#E64A19]"
                  >
                    Approve All &amp; Unlock
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold hover:bg-white/10"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copied ? 'Copied!' : 'Copy Markdown'}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadMarkdown}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5722] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#E64A19]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download .md Pack
                  </button>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Guardrails Modal */}
      <AnimatePresence>
        {showEthicsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md rounded-2xl border border-white/15 bg-[#161616] p-6 text-white shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-sm font-semibold">
                  Frugality &amp; Guardrails
                </h3>
                <button
                  type="button"
                  onClick={() => setShowEthicsModal(false)}
                  className="p-1 text-neutral-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ul className="space-y-2.5 text-xs leading-relaxed text-neutral-300">
                <li>
                  <strong className="text-white">€0.00 Runtime:</strong> Runs in
                  Demo Mode, Groq Free Tier, or local Ollama.
                </li>
                <li>
                  <strong className="text-white">Human Checkpoint:</strong>{' '}
                  Export stays locked until the founder approves every section.
                </li>
                <li>
                  <strong className="text-white">Privacy:</strong> No brief or
                  API key is stored on any external server.
                </li>
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
