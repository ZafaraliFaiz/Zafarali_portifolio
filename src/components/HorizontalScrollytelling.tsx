import React, { useState, useEffect, useRef } from "react";
import {
  GraduationCap,
  Layers,
  Smartphone,
  Cpu,
  Server,
  Wifi,
  WifiOff,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  FileDown,
  BookOpen,
  Sparkles,
  MessageCircle,
  Zap,
  Terminal,
  ShieldCheck,
  Check,
  ExternalLink,
} from "lucide-react";
import { TiltCard } from "./TiltCard";
import { StoreBadges } from "./StoreBadges";
import { scrollToTarget } from "./SmoothScroll";
import { PERSONAL_INFO } from "../data/portfolioData";

interface HorizontalScrollytellingProps {
  onOpenResume: () => void;
  onOpenTerminal: () => void;
}

export const HorizontalScrollytelling: React.FC<HorizontalScrollytellingProps> = ({
  onOpenResume,
  onOpenTerminal,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressTextRef = useRef<HTMLSpanElement | null>(null);
  const progressPercentBadgeRef = useRef<HTMLSpanElement | null>(null);
  const maxTranslateRef = useRef(0);
  const activeChapterRef = useRef(0);
  const touchStartX = useRef<number | null>(null);

  const [activeChapter, setActiveChapter] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  // Mobile uses the browser's native vertical flow. Keeping the desktop
  // scrollytelling transform on touch screens makes every swipe do extra work
  // and makes the page feel like it is fighting the browser.
  useEffect(() => {
    // The layout breakpoint is viewport-based. A coarse pointer can also be
    // present on a full-size desktop touchscreen, where horizontal
    // scrollytelling should remain enabled.
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  // Chapter 2 interactive simulation: ERP Sales Order Dispatch & Stock Deduction
  const [erpStockCount, setErpStockCount] = useState<number>(450);
  const [erpInvoiceNum, setErpInvoiceNum] = useState<number>(1042);
  const [erpDispatchStatus, setErpDispatchStatus] = useState<
    "idle" | "deducting" | "billed"
  >("idle");
  const [erpLog, setErpLog] = useState(
    "SKU-WHT-300 batch #24B verified at 450 units. Ledger online.",
  );

  // Chapter 3 interactive simulation: TAIN Elect AI offline state
  const [simOnline, setSimOnline] = useState(false);
  const [offlineQueueCount, setOfflineQueueCount] = useState(3);

  // Chapters Meta
  const chapters = [
    {
      id: "foundation",
      num: "01",
      title: "Academic Rigor & Algorithmic Foundations",
      shortTitle: "Academic Rigor",
      tag: "Double 9.05 CGPA Distinction",
    },
    {
      id: "enterprise",
      num: "02",
      title: "High-Throughput ERP Billing & Inventory Reconciliation",
      shortTitle: "Enterprise ERP",
      tag: "AgroStock & Greentop Systems",
    },
    {
      id: "mobile",
      num: "03",
      title: "Offline-First Mobile Resilience & Local Sync",
      shortTitle: "Offline Mobile",
      tag: "TAIN Elect AI React Native",
    },
    {
      id: "genai",
      num: "04",
      title: "Applied Gen-AI & Peer-Reviewed Research",
      shortTitle: "Gen-AI Research",
      tag: "Published Journal Paper 2026",
    },
    {
      id: "devops",
      num: "05",
      title: "Cloud DevOps & Production Scaling",
      shortTitle: "DevOps & Scale",
      tag: "Docker, AWS & CI/CD Delivery",
    },
  ];

  // Measure track width and calculate maximum horizontal travel
  useEffect(() => {
    let measureFrame: number | null = null;

    const measure = () => {
      if (!trackRef.current) return;
      if (isMobile) {
        maxTranslateRef.current = 0;
        if (containerRef.current) containerRef.current.style.height = "auto";
        return;
      }

      // Each chapter stops at the same inset, including DevOps & Scale.
      const lastCard = trackRef.current.lastElementChild as HTMLElement;
      const maxDist = lastCard.offsetLeft;
      maxTranslateRef.current = maxDist;
      if (containerRef.current) {
        // The pinned interval and horizontal travel use the same pixel range.
        // Keeping these values identical guarantees the final card lands at
        // the end of the pin instead of leaving a blank tail after chapter 4.
        containerRef.current.style.height = `${(stickyRef.current?.offsetHeight ?? window.innerHeight) + maxDist}px`;
      }
    };

    measure();
    measureFrame = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    const resizeObserver = trackRef.current
      ? new ResizeObserver(measure)
      : null;
    if (resizeObserver && trackRef.current) resizeObserver.observe(trackRef.current);

    return () => {
      window.removeEventListener("resize", measure);
      if (measureFrame !== null) cancelAnimationFrame(measureFrame);
      resizeObserver?.disconnect();
    };
  }, [isMobile]);

  // Sync vertical scroll to horizontal progress via direct DOM transform (ZERO React re-renders during scroll!)
  useEffect(() => {
    if (isMobile && trackRef.current) {
      trackRef.current.style.transform = "translate3d(0, 0, 0)";
    }

    const handleScroll = () => {
      if (!containerRef.current) return;
      if (isMobile) return;
      const rect = containerRef.current.getBoundingClientRect();
      const scrollableDist = maxTranslateRef.current;
      if (scrollableDist <= 0) return;

      const scrolled = -rect.top;
      const normProgress = Math.max(0, Math.min(1, scrolled / scrollableDist));

      // Direct DOM updates: 120 FPS buttery smooth without triggering React component tree re-renders
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(-${Math.min(maxTranslateRef.current, normProgress * maxTranslateRef.current)}px, 0, 0)`;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${normProgress * 100}%`;
      }
      if (progressTextRef.current) {
        progressTextRef.current.textContent = `${Math.round(normProgress * 100)}% Narrative Completed`;
      }
      if (progressPercentBadgeRef.current) {
        progressPercentBadgeRef.current.textContent = `${Math.round(normProgress * 100)}%`;
      }

      const chapterIdx = Math.min(4, Math.round(normProgress * 4));
      if (chapterIdx !== activeChapterRef.current) {
        activeChapterRef.current = chapterIdx;
        setActiveChapter(chapterIdx);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMobile]);

  // Jump to specific chapter via vertical scroll positioning
  const scrollToChapter = (index: number) => {
    if (isMobile) {
      activeChapterRef.current = index;
      setActiveChapter(index);
      return;
    }
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const scrollableDist = maxTranslateRef.current;
    const targetScrollY = window.scrollY + rect.top + (index / 4) * scrollableDist;
    scrollToTarget(targetScrollY, { duration: 0.9, offset: 0 });
  };

  const handlePrev = () => {
    if (activeChapter > 0) scrollToChapter(activeChapter - 1);
  };

  const handleNext = () => {
    if (activeChapter < 4) scrollToChapter(activeChapter + 1);
  };

  // Touch swipe gesture handling for mobile devices
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 45) {
      if (diff > 0 && activeChapter < 4) {
        scrollToChapter(activeChapter + 1);
      } else if (diff < 0 && activeChapter > 0) {
        scrollToChapter(activeChapter - 1);
      }
    }
    touchStartX.current = null;
  };

  // Keep the mobile carousel telemetry meaningful even though it no longer
  // derives progress from the page's vertical scroll distance.
  useEffect(() => {
    if (!isMobile) return;
    const progress = activeChapter / 4;
    if (progressBarRef.current) progressBarRef.current.style.width = `${progress * 100}%`;
    if (progressTextRef.current) {
      progressTextRef.current.textContent = `${Math.round(progress * 100)}% Narrative Completed`;
    }
    if (progressPercentBadgeRef.current) {
      progressPercentBadgeRef.current.textContent = `${Math.round(progress * 100)}%`;
    }
  }, [activeChapter, isMobile]);

  // Simulation helpers
  const handleDispatchOrder = () => {
    if (erpStockCount <= 25) {
      setErpLog("⚠️ Reorder alert: Stock < 25 units. Replenishing demo batch to 450...");
      setErpStockCount(450);
      return;
    }
    setErpDispatchStatus("deducting");
    setErpLog(`Dispatching B2B Order #INV-${erpInvoiceNum}... Verifying batch SKU-WHT-300.`);
    setTimeout(() => {
      const deduction = 25;
      const newStock = erpStockCount - deduction;
      const nextInv = erpInvoiceNum + 1;
      setErpStockCount(newStock);
      setErpInvoiceNum(nextInv);
      setErpDispatchStatus("billed");
      setErpLog(`✓ Invoiced ₹38,500 (+18% GST). Deducted ${deduction} units (Balance: ${newStock}). jsPDF invoice generated.`);
      setTimeout(() => setErpDispatchStatus("idle"), 1200);
    }, 600);
  };

  const handleToggleOnline = () => {
    setSimOnline((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => setOfflineQueueCount(0), 600);
      } else {
        setOfflineQueueCount(3);
      }
      return next;
    });
  };

  return (
    <section
      id="journey"
      ref={containerRef}
      className="relative w-full"
      style={{ height: isMobile ? "auto" : undefined }}
    >
      {/* Sticky Fullscreen Scrollytelling Viewport (100dvh for mobile toolbars) */}
      <div
        ref={stickyRef}
        className="md:sticky md:top-0 w-full h-auto md:h-screen md:h-[100dvh] overflow-visible md:overflow-hidden flex flex-col justify-between px-3 sm:px-8 py-3 sm:py-5 bg-gradient-to-b from-white/95 via-slate-50/90 to-sky-50/80 md:backdrop-blur-md z-10 relative"
      >
        {/* Viewport Ambient Engineering Grid Pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-40 z-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(14, 165, 233, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(14, 165, 233, 0.08) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />

        {/* Viewport Horizon Gradient Border Laser Lines */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500/40 via-sky-500/50 via-purple-500/40 to-blue-500/40 pointer-events-none z-20" />
        <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-sky-400/20 via-slate-300/40 to-indigo-400/20 pointer-events-none z-20" />

        {/* Soft Ambient Radial Cosmic Glows in Viewport Corners */}
        <div className="hidden md:block absolute -top-40 -left-40 w-[32rem] h-[32rem] rounded-full bg-gradient-to-br from-emerald-400/15 via-teal-300/10 to-transparent blur-3xl pointer-events-none z-0" />
        <div className="hidden md:block absolute -bottom-40 -right-40 w-[34rem] h-[34rem] rounded-full bg-gradient-to-tl from-indigo-400/15 via-purple-400/10 to-transparent blur-3xl pointer-events-none z-0" />
        <div className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[48rem] h-[24rem] rounded-full bg-sky-400/8 blur-[120px] pointer-events-none z-0" />
        
        {/* Scrollytelling Header */}
        <div className="w-full max-w-7xl mx-auto flex flex-col gap-2 z-30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200/80 text-sky-800 text-[11px] font-mono uppercase tracking-wider font-bold shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                  <span>Engineering Journey</span>
                </span>
                <span className="text-slate-300 font-mono text-xs hidden sm:inline">•</span>
                <span className="text-xs font-mono text-slate-500 font-semibold hidden sm:inline">
                  Chapter 0{activeChapter + 1} of 05
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-display mt-1 tracking-tight">
                Architectural Storytelling &amp; Technical Milestones
              </h2>
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="text-[11px] font-mono text-slate-400 hidden md:inline">
                Scroll down or navigate:
              </span>
              <button
                onClick={handlePrev}
                disabled={activeChapter === 0}
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-sky-600 hover:border-sky-300 disabled:opacity-30 disabled:hover:border-slate-200 disabled:hover:text-slate-400 transition-all shadow-2xs active:scale-95"
                title="Previous Chapter"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNext}
                disabled={activeChapter === 4}
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-sky-600 hover:border-sky-300 disabled:opacity-30 disabled:hover:border-slate-200 disabled:hover:text-slate-400 transition-all shadow-2xs active:scale-95"
                title="Next Chapter"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chapter Timeline Pills */}
          <div className="grid grid-cols-2 md:flex md:flex-nowrap items-center gap-2 overflow-visible md:overflow-x-auto py-2 scrollbar-none">
            {chapters.map((ch, idx) => (
              <button
                key={ch.id}
                onClick={() => scrollToChapter(idx)}
                className={`flex items-center gap-2 px-2.5 py-2.5 md:px-3 md:py-1.5 rounded-2xl md:rounded-xl text-[11px] md:text-xs font-mono transition-all whitespace-nowrap shrink-0 border text-left ${
                  activeChapter === idx
                    ? "bg-slate-900 text-white font-bold border-slate-900 shadow-sm scale-[1.02]"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900 font-medium"
                }`}
              >
                <span className="opacity-70 text-[10px] font-bold">{ch.num}</span>
                <span>{ch.shortTitle}</span>
              </button>
            ))}
          </div>

          {/* Architectural Stage Meter & Segmented CAD Stepper Track */}
          <div className="flex flex-col gap-1.5 mt-1">
            {/* Stage Telemetry Metadata Row */}
            <div className="flex items-center justify-between text-[11px] font-mono font-bold px-2.5 py-2 md:px-0 md:py-0 rounded-xl md:rounded-none bg-white/75 md:bg-transparent border border-slate-200/80 md:border-0 shadow-sm md:shadow-none">
              <div className="flex items-center gap-1.5 text-slate-700">
                <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                <span className="text-sky-700 uppercase tracking-wider">
                  STAGE 0{activeChapter + 1} //
                </span>
                <span className="text-slate-800 font-extrabold hidden sm:inline">
                  {chapters[activeChapter].tag}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest hidden md:inline">
                  MILESTONE TELEMETRY
                </span>
                <span
                  ref={progressPercentBadgeRef}
                  className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-sky-700 text-[10px] font-mono font-black shadow-2xs"
                >
                  0%
                </span>
              </div>
            </div>

            {/* Architectural Ruler Groove Track with Segmented Station Dots */}
            <div className="relative w-full h-2.5 sm:h-3 bg-slate-200/90 rounded-full p-0.5 border border-slate-300/80 shadow-inner">
              <div
                ref={progressBarRef}
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 via-sky-500 via-purple-500 to-blue-600 transition-all duration-75 shadow-sm relative"
                style={{ width: "0%" }}
              >
                {/* Active Leading Beacon Dot */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-white shadow-[0_0_8px_rgba(14,165,233,0.9),0_0_14px_rgba(59,130,246,0.6)] border border-sky-400" />
              </div>

              {/* Segmented Chapter Station Dots (01 to 05) */}
              <div className="absolute inset-0 px-1 pointer-events-none flex items-center justify-between">
                {chapters.map((ch, idx) => {
                  const isPassed = activeChapter >= idx;
                  const isCurrent = activeChapter === idx;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => scrollToChapter(idx)}
                      className="relative flex items-center justify-center p-1 pointer-events-auto cursor-pointer group"
                      title={`Jump to Chapter ${ch.num}: ${ch.shortTitle}`}
                    >
                      <span
                        className={`block rounded-full transition-all duration-300 ${
                          isCurrent
                            ? "w-2.5 h-2.5 bg-white ring-2 ring-sky-500 shadow-[0_0_8px_#38bdf8]"
                            : isPassed
                              ? "w-1.5 h-1.5 bg-white ring-1 ring-slate-400"
                              : "w-1.5 h-1.5 bg-slate-400/80 ring-1 ring-slate-300"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* The Horizontal Scrolling Track (with Touch Swipe Support) */}
        <div
          className="w-full overflow-visible md:my-auto z-10 py-2 touch-pan-y relative"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            ref={trackRef}
            className="flex flex-col md:flex-row items-stretch md:items-center gap-4 sm:gap-5 md:will-change-transform relative"
            style={{
              transform: "translate3d(0, 0, 0)",
            }}
          >
            {/* Continuous Architectural Timeline Data-Rail */}
            <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 pointer-events-none z-0 flex items-center">
              <div className="w-full h-px border-t-2 border-dashed border-sky-400/25" />
            </div>

            {/* ======================================================== */}
            {/* CHAPTER 01: Academic Rigor & CS Foundations              */}
            {/* ======================================================== */}
            <div className={`journey-card w-[88vw] sm:w-[86vw] max-w-[900px] min-w-[280px] shrink-0 relative ${activeChapter === 0 ? "mobile-journey-card-active" : "mobile-journey-card-hidden"}`}>
              {/* Chapter 01 Background Watermark Number & Themed Aura */}
              <div className="absolute -top-14 sm:-top-18 -left-4 sm:-left-8 text-[12rem] sm:text-[16rem] lg:text-[20rem] font-black font-display text-emerald-950/[0.04] pointer-events-none select-none z-0 leading-none tracking-tighter">
                01
              </div>
              <div className="absolute -top-5 left-1 font-mono text-[10px] font-bold text-emerald-800/40 uppercase tracking-widest pointer-events-none select-none z-0">
                // EPOCH.01: ACADEMIC_RIGOR_SPPU
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[115%] h-[125%] bg-gradient-to-r from-emerald-500/10 via-teal-400/8 to-transparent rounded-full blur-3xl pointer-events-none z-0" />

              <TiltCard maxTilt={3.5} scale={1.008} glareOpacity={0.06} className="relative z-10">
                <div className="relative rounded-2xl bg-gradient-to-br from-[#FFFDF9] via-[#FAF6ED] to-[#F5ECE0] backdrop-blur-xl border border-[#EADBCA] hover:border-[#059669] shadow-[0_8px_30px_-6px_rgba(180,120,60,0.08),0_1px_3px_rgba(180,120,60,0.04)] hover:shadow-[0_20px_45px_-10px_rgba(5,150,105,0.16)] overflow-hidden transition-all duration-300 group">
                  {/* Top Specular Dual Hairline: Emerald to Vermillion */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#059669] via-[#10B981] to-[#E34234] opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#059669]/5 rounded-full blur-3xl pointer-events-none" />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-7 items-center">
                    {/* Left Column: Narrative & Credentials */}
                    <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2.5">
                          <span className="text-[10px] font-mono tracking-widest uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] flex items-center gap-1.5 shadow-2xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                            <span>CH-01 · FOUNDATIONS</span>
                          </span>
                          <span className="text-[#C4B5A5] font-mono text-xs">•</span>
                          <span className="text-[11px] font-mono text-[#D9381E] bg-[#FFF1EE] border border-[#FDCAC1] px-2 py-0.5 rounded-md font-bold truncate">
                            SPPU Pune
                          </span>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-black font-display text-slate-900 tracking-tight leading-snug">
                          Algorithmic Rigor &amp; Double 9.05 CGPA
                        </h3>

                        <p className="text-[#5C574F] text-xs sm:text-sm mt-2 leading-relaxed font-medium">
                          Engineering resilience begins with computer science fundamentals.
                          Secured a <strong className="text-[#059669] font-bold">9.05 CGPA in M.Sc. Computer Science</strong> and a{" "}
                          <strong className="text-[#059669] font-bold">9.05 CGPA in B.Sc. Computer Science</strong>, mastering computational complexity,
                          ACID transactional guarantees, OOP design patterns, and distributed architectures.
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#EADBCA]/70 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 text-xs font-mono text-[#065F46] font-bold">
                          <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                          <span>Academic Distinction</span>
                        </div>
                        <button
                          onClick={onOpenResume}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#059669] to-[#047857] hover:to-[#E34234] text-white text-xs font-mono font-bold transition-all shadow-sm active:scale-95"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>View Transcript</span>
                        </button>
                      </div>
                    </div>

                    {/* Right Column: Decent Sleek Metric Pods */}
                    <div className="lg:col-span-6 flex flex-col justify-center space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] hover:border-[#059669]/70 transition-colors shadow-2xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-mono text-[#78716C] font-bold uppercase tracking-wider">M.SC. COMP SCI</span>
                            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                          </div>
                          <div className="text-2xl font-black font-display text-[#059669]">
                            9.05 <span className="text-xs font-mono text-[#E34234] font-bold">CGPA</span>
                          </div>
                          <div className="text-[11px] font-medium text-[#5C574F] mt-0.5">
                            2023 - 2025 · First Class Distinction
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] hover:border-[#059669]/70 transition-colors shadow-2xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-mono text-[#78716C] font-bold uppercase tracking-wider">B.SC. COMP SCI</span>
                            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                          </div>
                          <div className="text-2xl font-black font-display text-[#059669]">
                            9.05 <span className="text-xs font-mono text-[#E34234] font-bold">CGPA</span>
                          </div>
                          <div className="text-[11px] font-medium text-[#5C574F] mt-0.5">
                            2020 - 2023 · First Class Distinction
                          </div>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] flex items-center justify-between text-xs shadow-2xs">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] flex items-center justify-center font-bold">
                            <Zap className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">Top 1% Theoretical Foundations</div>
                            <div className="text-[11px] text-[#5C574F] font-medium">ACID DBs, Complexity, Data Structures</div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-[#FFF1EE] text-[#D9381E] text-[10px] font-mono font-bold border border-[#FDCAC1]">
                          VERIFIED
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>

            {/* ======================================================== */}
            {/* CHAPTER 02: Enterprise ERP Billing & Inventory           */}
            {/* ======================================================== */}
            <div className={`journey-card w-[88vw] sm:w-[86vw] max-w-[900px] min-w-[280px] shrink-0 relative ${activeChapter === 1 ? "mobile-journey-card-active" : "mobile-journey-card-hidden"}`}>
              {/* Chapter 02 Background Watermark Number & Themed Aura */}
              <div className="absolute -top-14 sm:-top-18 -left-4 sm:-left-8 text-[12rem] sm:text-[16rem] lg:text-[20rem] font-black font-display text-amber-950/[0.04] pointer-events-none select-none z-0 leading-none tracking-tighter">
                02
              </div>
              <div className="absolute -top-5 left-1 font-mono text-[10px] font-bold text-amber-800/40 uppercase tracking-widest pointer-events-none select-none z-0">
                // EPOCH.02: ENTERPRISE_ERP_SCALE
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[115%] h-[125%] bg-gradient-to-r from-amber-500/10 via-orange-400/8 to-transparent rounded-full blur-3xl pointer-events-none z-0" />

              <TiltCard maxTilt={3.5} scale={1.008} glareOpacity={0.06} className="relative z-10">
                <div className="relative rounded-2xl bg-gradient-to-br from-[#FFFDF9] via-[#FAF6ED] to-[#F5ECE0] backdrop-blur-xl border border-[#EADBCA] hover:border-[#E34234] shadow-[0_8px_30px_-6px_rgba(180,120,60,0.08),0_1px_3px_rgba(180,120,60,0.04)] hover:shadow-[0_20px_45px_-10px_rgba(227,66,52,0.16)] overflow-hidden transition-all duration-300 group">
                  {/* Top Specular Dual Hairline: Vermillion to Emerald */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#E34234] via-[#F25430] to-[#059669] opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#E34234]/5 rounded-full blur-3xl pointer-events-none" />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-7 items-center">
                    {/* Left Column: Narrative & Metrics */}
                    <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2.5">
                          <span className="text-[10px] font-mono tracking-widest uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#FFF1EE] text-[#D9381E] border border-[#FDCAC1] flex items-center gap-1.5 shadow-2xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E34234] animate-pulse" />
                            <span>CH-02 · ENTERPRISE</span>
                          </span>
                          <span className="text-[#C4B5A5] font-mono text-xs">•</span>
                          <span className="text-[11px] font-mono text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-0.5 rounded-md font-bold truncate">
                            AgroStock ERP
                          </span>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-black font-display text-slate-900 tracking-tight leading-snug">
                          High-Throughput ERP &amp; Stock Reconciliation
                        </h3>

                        <p className="text-[#5C574F] text-xs sm:text-sm mt-2 leading-relaxed font-medium">
                          Engineered multi-warehouse inventory pipelines with atomic stock deduction
                          routines that prevent overselling across simultaneous wholesale counters, compute tiered pricing
                          with automated 18% GST calculation, and generate instant client-ready vector PDF invoices.
                        </p>
                      </div>

                      {/* 3 Clean Metrics */}
                      <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[#EADBCA]/70">
                        <div className="p-2 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] shadow-2xs">
                          <div className="text-[10px] text-[#78716C] font-mono font-bold">CATALOG</div>
                          <div className="text-sm font-black font-mono text-[#E34234]">10,000+</div>
                        </div>
                        <div className="p-2 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] shadow-2xs">
                          <div className="text-[10px] text-[#78716C] font-mono font-bold">DISCREPANCY</div>
                          <div className="text-sm font-black font-mono text-[#059669]">0.00%</div>
                        </div>
                        <div className="p-2 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] shadow-2xs">
                          <div className="text-[10px] text-[#78716C] font-mono font-bold">PDF LATENCY</div>
                          <div className="text-sm font-black font-mono text-slate-900">&lt;150ms</div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Sleek Interactive Simulator Terminal */}
                    <div className="lg:col-span-6 flex flex-col justify-center space-y-3">
                      <div className="p-4 rounded-xl bg-slate-900 text-white shadow-md border border-slate-800">
                        {/* Terminal Header */}
                        <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#E34234]" />
                            <span className="w-2 h-2 rounded-full bg-amber-400" />
                            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                            <span className="text-[10px] font-mono text-slate-400 ml-1.5">
                              dispatch-daemon // SKU-WHT-300
                            </span>
                          </div>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-bold ${
                            erpStockCount > 100
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : "bg-[#E34234]/20 text-[#FDCAC1] border border-[#E34234]/40"
                          }`}>
                            {erpStockCount} Units In Stock
                          </span>
                        </div>

                        {/* Inventory Progress Bar */}
                        <div className="my-2.5">
                          <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                            <span>Warehouse Fill Level</span>
                            <span>{Math.round((erpStockCount / 450) * 100)}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#10B981] to-[#E34234] transition-all duration-300"
                              style={{ width: `${(erpStockCount / 450) * 100}%` }}
                            />
                          </div>
                        </div>

                        {/* Interactive Dispatch Button */}
                        <div className="flex items-center justify-between gap-2 my-2">
                          <button
                            onClick={handleDispatchOrder}
                            disabled={erpDispatchStatus === "deducting"}
                            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#059669] to-[#E34234] hover:opacity-95 text-white text-xs font-mono font-bold transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-md active:scale-98"
                          >
                            <Zap className="w-3.5 h-3.5" />
                            <span>
                              {erpDispatchStatus === "deducting" ? "Deducting Stock..." : "Dispatch B2B Order (-25 Bags)"}
                            </span>
                          </button>
                        </div>

                        {/* Live Telemetry Log */}
                        <div className="text-[11px] font-mono text-[#10B981] bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 truncate">
                          &gt; {erpLog}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>

            {/* ======================================================== */}
            {/* CHAPTER 03: Offline-First Mobile Resilience & Published  */}
            {/* ======================================================== */}
            <div className={`journey-card w-[88vw] sm:w-[86vw] max-w-[900px] min-w-[280px] shrink-0 relative ${activeChapter === 2 ? "mobile-journey-card-active" : "mobile-journey-card-hidden"}`}>
              {/* Chapter 03 Background Watermark Number & Themed Aura */}
              <div className="absolute -top-14 sm:-top-18 -left-4 sm:-left-8 text-[12rem] sm:text-[16rem] lg:text-[20rem] font-black font-display text-sky-950/[0.04] pointer-events-none select-none z-0 leading-none tracking-tighter">
                03
              </div>
              <div className="absolute -top-5 left-1 font-mono text-[10px] font-bold text-sky-800/40 uppercase tracking-widest pointer-events-none select-none z-0">
                // EPOCH.03: OFFLINE_MOBILE_RESILIENCE
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[115%] h-[125%] bg-gradient-to-r from-sky-500/12 via-cyan-400/8 to-transparent rounded-full blur-3xl pointer-events-none z-0" />

              <TiltCard maxTilt={3.5} scale={1.008} glareOpacity={0.06} className="relative z-10">
                <div className="relative rounded-2xl bg-gradient-to-br from-[#FFFDF9] via-[#FAF6ED] to-[#F5ECE0] backdrop-blur-xl border border-[#EADBCA] hover:border-[#059669] shadow-[0_8px_30px_-6px_rgba(180,120,60,0.08),0_1px_3px_rgba(180,120,60,0.04)] hover:shadow-[0_20px_45px_-10px_rgba(5,150,105,0.16)] overflow-hidden transition-all duration-300 group">
                  {/* Top Specular Dual Hairline: Emerald to Vermillion */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#059669] via-[#10B981] to-[#E34234] opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#059669]/5 rounded-full blur-3xl pointer-events-none" />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-7 items-center">
                    {/* Left Column: Narrative & Store Badges */}
                    <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2.5">
                          <span className="text-[10px] font-mono tracking-widest uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] flex items-center gap-1.5 shadow-2xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                            <span>CH-03 · MOBILE</span>
                          </span>
                          <span className="text-[#C4B5A5] font-mono text-xs">•</span>
                          <span className="text-[11px] font-mono text-[#D9381E] bg-[#FFF1EE] border border-[#FDCAC1] px-2 py-0.5 rounded-md font-bold truncate">
                            TAIN Elect AI
                          </span>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-black font-display text-slate-900 tracking-tight leading-snug">
                          Offline-First Field Resilience &amp; Store Releases
                        </h3>

                        <p className="text-[#5C574F] text-xs sm:text-sm mt-2 leading-relaxed font-medium">
                          Engineered for field operations in zero-connectivity rural zones. Built on React Native
                          (Expo Router) with a deterministic local SQLite write-queue. Published under
                          <strong className="text-slate-900 font-bold"> Apple iOS Unlisted Distribution</strong> and deployed to production via the
                          <strong className="text-[#059669] font-bold"> Google Play Store</strong>.
                        </p>
                      </div>

                      {/* Store Badges Row */}
                      <div className="pt-3 border-t border-[#EADBCA]/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <span className="text-xs font-mono text-[#78716C] font-bold">Store Publications:</span>
                        <StoreBadges
                          appStoreUrl="https://apps.apple.com/us/app/tain-electai/id6807301293"
                          playStoreUrl="https://play.google.com/store/apps/details?id=com.elitespro.BEMS&pcampaignid=web_share"
                          variant="compact"
                        />
                      </div>
                    </div>

                    {/* Right Column: Network Cockpit */}
                    <div className="lg:col-span-6 flex flex-col justify-center space-y-3">
                      <div className="p-4 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] space-y-3 shadow-2xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {simOnline ? (
                              <div className="flex items-center gap-1.5 text-[#065F46] font-mono text-xs font-bold">
                                <Wifi className="w-4 h-4 text-[#059669]" />
                                <span>ONLINE (Cloud Sync Active)</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 text-[#D9381E] font-mono text-xs font-bold">
                                <WifiOff className="w-4 h-4 text-[#E34234]" />
                                <span>OFFLINE (Local SQLite Active)</span>
                              </div>
                            )}
                          </div>

                          <button
                            onClick={handleToggleOnline}
                            className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all border shadow-2xs active:scale-95 ${
                              simOnline
                                ? "bg-[#FFF1EE] text-[#D9381E] border-[#FDCAC1] hover:bg-[#FEE2DC]"
                                : "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] hover:bg-[#D1FAE5]"
                            }`}
                          >
                            {simOnline ? "Cut Network" : "Restore Network"}
                          </button>
                        </div>

                        <div className="p-2.5 rounded-lg bg-[#FFFDF8] border border-[#EADBCA] flex items-center justify-between text-xs font-mono">
                          <span className="text-[#5C574F] font-medium">Pending Write Queue:</span>
                          <span className={`font-bold ${offlineQueueCount === 0 ? "text-[#059669]" : "text-[#E34234]"}`}>
                            {offlineQueueCount === 0 ? "✓ 0 Records (Synced)" : `${offlineQueueCount} updates buffered`}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                          <div className="p-2 rounded-lg bg-[#FFFDF8] border border-[#EADBCA]">
                            <div className="text-[10px] text-[#78716C] font-mono font-bold">IOS</div>
                            <div className="font-bold text-[#059669] mt-0.5">Apple Unlisted</div>
                          </div>
                          <div className="p-2 rounded-lg bg-[#FFFDF8] border border-[#EADBCA]">
                            <div className="text-[10px] text-[#78716C] font-mono font-bold">ANDROID</div>
                            <div className="font-bold text-[#E34234] mt-0.5">Play Console</div>
                          </div>
                          <div className="p-2 rounded-lg bg-[#FFFDF8] border border-[#EADBCA]">
                            <div className="text-[10px] text-[#78716C] font-mono font-bold">STACK</div>
                            <div className="font-bold text-slate-900 mt-0.5">Expo + SQLite</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>

            {/* ======================================================== */}
            {/* CHAPTER 04: Applied Gen-AI & Peer-Reviewed Research      */}
            {/* ======================================================== */}
            <div className={`journey-card w-[88vw] sm:w-[86vw] max-w-[900px] min-w-[280px] shrink-0 relative ${activeChapter === 3 ? "mobile-journey-card-active" : "mobile-journey-card-hidden"}`}>
              {/* Chapter 04 Background Watermark Number & Themed Aura */}
              <div className="absolute -top-14 sm:-top-18 -left-4 sm:-left-8 text-[12rem] sm:text-[16rem] lg:text-[20rem] font-black font-display text-purple-950/[0.04] pointer-events-none select-none z-0 leading-none tracking-tighter">
                04
              </div>
              <div className="absolute -top-5 left-1 font-mono text-[10px] font-bold text-purple-800/40 uppercase tracking-widest pointer-events-none select-none z-0">
                // EPOCH.04: APPLIED_GEN_AI_RESEARCH
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[115%] h-[125%] bg-gradient-to-r from-purple-500/12 via-fuchsia-400/8 to-transparent rounded-full blur-3xl pointer-events-none z-0" />

              <TiltCard maxTilt={3.5} scale={1.008} glareOpacity={0.06} className="relative z-10">
                <div className="relative rounded-2xl bg-gradient-to-br from-[#FFFDF9] via-[#FAF6ED] to-[#F5ECE0] backdrop-blur-xl border border-[#EADBCA] hover:border-[#E34234] shadow-[0_8px_30px_-6px_rgba(180,120,60,0.08),0_1px_3px_rgba(180,120,60,0.04)] hover:shadow-[0_20px_45px_-10px_rgba(227,66,52,0.16)] overflow-hidden transition-all duration-300 group">
                  {/* Top Specular Dual Hairline: Vermillion to Emerald */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#E34234] via-[#F25430] to-[#059669] opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#E34234]/5 rounded-full blur-3xl pointer-events-none" />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-7 items-center">
                    {/* Left Column: Narrative & Paper Download */}
                    <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2.5">
                          <span className="text-[10px] font-mono tracking-widest uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#FFF1EE] text-[#D9381E] border border-[#FDCAC1] flex items-center gap-1.5 shadow-2xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E34234] animate-pulse" />
                            <span>CH-04 · AI RESEARCH</span>
                          </span>
                          <span className="text-[#C4B5A5] font-mono text-xs">•</span>
                          <span className="text-[11px] font-mono text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-0.5 rounded-md font-bold truncate">
                            ISSN: 2582-8436
                          </span>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-black font-display text-slate-900 tracking-tight leading-snug">
                          Peer-Reviewed Gen-AI Research &amp; LangChain Agents
                        </h3>

                        <p className="text-[#5C574F] text-xs sm:text-sm mt-2 leading-relaxed font-medium">
                          Published original empirical research investigating Generative AI systems, prompt optimization,
                          and autonomous reasoning models. Engineered LangChain agent systems with structured JSON schema
                          validation and multi-provider failover routing between Gemini 2.5 and OpenAI GPT-4o.
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#EADBCA]/70 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 text-xs font-mono text-[#065F46] font-bold">
                          <BookOpen className="w-4 h-4 text-[#059669]" />
                          <span>Peer-Reviewed Journal</span>
                        </div>
                        <a
                          href="/research-paper-genai-inamdar-2026.pdf"
                          download="GenAI_Research_Paper_Inamdar_2026.pdf"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#059669] to-[#E34234] hover:opacity-95 text-white text-xs font-mono font-bold transition-all shadow-sm active:scale-95"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>Download Paper PDF</span>
                        </a>
                      </div>
                    </div>

                    {/* Right Column: Decent Scientific Dossier Preview */}
                    <div className="lg:col-span-6 flex flex-col justify-center space-y-3">
                      <div className="p-4 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] space-y-3 shadow-2xs">
                        <div className="flex items-center justify-between text-[10px] font-mono text-[#78716C] pb-2 border-b border-[#EADBCA]">
                          <span className="uppercase font-bold text-[#E34234]">CITATION PREVIEW · 030117.PDF</span>
                          <span className="font-bold text-[#059669]">VOL. 13 · ISSUE 1 · 2026</span>
                        </div>

                        <div className="text-sm font-display italic font-bold text-slate-900">
                          &ldquo;A Study on Generative AI&rdquo;
                        </div>

                        <div className="text-[11px] font-mono text-[#5C574F]">
                          Authors: Zafarali Faizahmed Inamdar, Dr. Jyoti Malhotra
                        </div>

                        <div className="p-2.5 rounded-lg bg-[#FFFDF8] border border-[#EADBCA] flex items-center justify-between text-xs">
                          <span className="font-mono text-[#5C574F] text-[11px] font-medium">Provider Routing:</span>
                          <span className="px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#065F46] font-mono font-bold text-[10px] border border-[#A7F3D0]">
                            Gemini 2.5 ⇄ GPT-4o
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>

            {/* ======================================================== */}
            {/* CHAPTER 05: Cloud Infrastructure & Scale                 */}
            {/* ======================================================== */}
            <div className={`journey-card w-[88vw] sm:w-[86vw] max-w-[900px] min-w-[280px] shrink-0 relative ${activeChapter === 4 ? "mobile-journey-card-active" : "mobile-journey-card-hidden"}`}>
              {/* Chapter 05 Background Watermark Number & Themed Aura */}
              <div className="absolute -top-14 sm:-top-18 -left-4 sm:-left-8 text-[12rem] sm:text-[16rem] lg:text-[20rem] font-black font-display text-blue-950/[0.04] pointer-events-none select-none z-0 leading-none tracking-tighter">
                05
              </div>
              <div className="absolute -top-5 left-1 font-mono text-[10px] font-bold text-blue-800/40 uppercase tracking-widest pointer-events-none select-none z-0">
                // EPOCH.05: HIGH_AVAILABILITY_DEVOPS
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[115%] h-[125%] bg-gradient-to-r from-blue-500/12 via-indigo-400/8 to-transparent rounded-full blur-3xl pointer-events-none z-0" />

              <TiltCard maxTilt={3.5} scale={1.008} glareOpacity={0.06} className="relative z-10">
                <div className="relative rounded-2xl bg-gradient-to-br from-[#FFFDF9] via-[#FAF6ED] to-[#F5ECE0] backdrop-blur-xl border border-[#EADBCA] hover:border-[#059669] shadow-[0_8px_30px_-6px_rgba(180,120,60,0.08),0_1px_3px_rgba(180,120,60,0.04)] hover:shadow-[0_20px_45px_-10px_rgba(5,150,105,0.16)] overflow-hidden transition-all duration-300 group">
                  {/* Top Specular Dual Hairline: Emerald to Vermillion */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#059669] via-[#10B981] to-[#E34234] opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute -top-16 -right-16 w-64 h-64 bg-[#059669]/5 rounded-full blur-3xl pointer-events-none" />

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-7 items-center">
                    {/* Left Column: Narrative & Action Channels */}
                    <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2.5">
                          <span className="text-[10px] font-mono tracking-widest uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] flex items-center gap-1.5 shadow-2xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                            <span>CH-05 · INFRASTRUCTURE</span>
                          </span>
                          <span className="text-[#C4B5A5] font-mono text-xs">•</span>
                          <span className="text-[11px] font-mono text-[#D9381E] bg-[#FFF1EE] border border-[#FDCAC1] px-2 py-0.5 rounded-md font-bold truncate">
                            AWS &amp; Docker
                          </span>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-black font-display text-slate-900 tracking-tight leading-snug">
                          Cloud DevOps &amp; 99.9% Production Delivery
                        </h3>

                        <p className="text-[#5C574F] text-xs sm:text-sm mt-2 leading-relaxed font-medium">
                          Code creates enterprise value when it reliably runs in production. Deployed on AWS EC2
                          with Docker multi-stage containers, automated GitHub Actions CI/CD pipelines, NGINX SSL,
                          and Prometheus-ready health telemetry. Available for immediate engineering impact.
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#EADBCA]/70 flex items-center justify-between gap-3">
                        <div className="text-xs text-[#5C574F] font-mono">
                          WhatsApp: <strong className="text-[#059669] font-bold">{PERSONAL_INFO.phone}</strong>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href="https://wa.me/919860800543?text=Hi%20Zafarali,%20I%20reviewed%20your%20engineering%20journey%20and%20would%20like%20to%20connect."
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#059669] to-[#047857] hover:to-[#E34234] text-white text-xs font-mono font-bold transition-all shadow-sm active:scale-95"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                          <button
                            onClick={onOpenTerminal}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-[#E34234] text-white text-xs font-mono font-bold transition-all shadow-sm active:scale-95"
                          >
                            <Terminal className="w-3.5 h-3.5 text-[#10B981]" />
                            <span>CLI</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: 4 Minimalist Telemetry Tiles */}
                    <div className="lg:col-span-6 flex flex-col justify-center space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] text-center shadow-2xs">
                          <div className="text-[10px] text-[#78716C] font-mono font-bold uppercase">AVAILABILITY</div>
                          <div className="text-lg font-black text-[#059669] font-mono mt-0.5">99.9% Uptime</div>
                          <div className="text-[10px] text-[#5C574F] mt-0.5 font-medium">SLA Guaranteed</div>
                        </div>

                        <div className="p-3 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] text-center shadow-2xs">
                          <div className="text-[10px] text-[#78716C] font-mono font-bold uppercase">CONTAINERS</div>
                          <div className="text-lg font-black text-slate-900 font-mono mt-0.5">Docker Multi</div>
                          <div className="text-[10px] text-[#5C574F] mt-0.5 font-medium">Minimal Images</div>
                        </div>

                        <div className="p-3 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] text-center shadow-2xs">
                          <div className="text-[10px] text-[#78716C] font-mono font-bold uppercase">AUTOMATION</div>
                          <div className="text-lg font-black text-[#E34234] font-mono mt-0.5">GitHub CI/CD</div>
                          <div className="text-[10px] text-[#5C574F] mt-0.5 font-medium">Zero-Downtime</div>
                        </div>

                        <div className="p-3 rounded-xl bg-[#FAF3E7]/90 border border-[#EADFCB] text-center shadow-2xs">
                          <div className="text-[10px] text-[#78716C] font-mono font-bold uppercase">RESPONSE</div>
                          <div className="text-lg font-black text-[#059669] font-mono mt-0.5">&lt; 24h</div>
                          <div className="text-[10px] text-[#5C574F] mt-0.5 font-medium">Direct Inquiry</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>

          </div>
        </div>

        {/* Scrollytelling Bottom Flow Navigation Footer */}
        <div className="hidden md:flex w-full max-w-7xl mx-auto items-center justify-between pt-2 border-t border-slate-200/80 z-30 text-xs font-mono text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping" />
            <span className="text-[11px] text-slate-500">
              <span className="md:hidden">Scroll down to explore the journey</span>
              <span className="hidden md:inline">Scroll down or drag horizontally to advance through narrative</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span ref={progressTextRef} className="text-[11px] text-slate-700 font-bold">
              0% Narrative Completed
            </span>
            <a
              href="#projects"
              className="text-[11px] text-slate-600 hover:text-slate-900 underline font-semibold"
            >
              Skip to Projects ↓
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};
