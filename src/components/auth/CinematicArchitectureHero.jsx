import { memo, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  ClipboardCheck,
  Eye,
  Pause,
  Play,
  Users,
} from 'lucide-react';
import heroPosterFallback from '../../assets/architecture/arch-commercial-atrium-hd.webp';
import { LOGIN_UI_CONFIG } from '../../constants/loginUiConfig';

const FEATURE_HIGHLIGHTS = [
  {
    icon: Eye,
    title: 'Project Visibility',
    desc: 'Live site progress and blueprint status',
  },
  {
    icon: Users,
    title: 'Team Collaboration',
    desc: 'Architects, PMs, and specialists aligned',
  },
  {
    icon: ClipboardCheck,
    title: 'Task Accountability',
    desc: 'Milestone sign-offs and clear ownership',
  },
];

const HERO_VIDEO_SRC = '/videos/nua-construction-animation.mp4';

const getInitialReducedMotion = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Full-bleed split-screen construction video hero preserved across auth state changes.
 */
function CinematicArchitectureHeroBase() {
  const videoRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(getInitialReducedMotion);
  const [isPaused, setIsPaused] = useState(false);
  const [hasPlaybackError, setHasPlaybackError] = useState(false);

  // Respect OS/browser prefers-reduced-motion changes dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handlePreferenceChange = () => setPrefersReducedMotion(motionQuery.matches);
    handlePreferenceChange();
    motionQuery.addEventListener('change', handlePreferenceChange);
    return () => motionQuery.removeEventListener('change', handlePreferenceChange);
  }, []);

  const shouldRenderVideo = !prefersReducedMotion && !hasPlaybackError;

  // Ensure muted attribute/property stays synced for strict browser autoplay policies
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldRenderVideo) return;
    video.defaultMuted = true;
    video.muted = true;
  }, [shouldRenderVideo]);

  // Pause video when user pauses, reduced motion is enabled, or tab becomes hidden
  useEffect(() => {
    if (!shouldRenderVideo || typeof document === 'undefined') return undefined;

    const syncPlaybackState = () => {
      const video = videoRef.current;
      if (!video) return;

      if (document.hidden || isPaused) {
        video.pause();
        return;
      }

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore transient AbortError / autoplay blocks cleanly
        });
      }
    };

    syncPlaybackState();
    document.addEventListener('visibilitychange', syncPlaybackState);
    return () => {
      document.removeEventListener('visibilitychange', syncPlaybackState);
    };
  }, [shouldRenderVideo, isPaused]);

  const hasOverlayText =
    LOGIN_UI_CONFIG.showHeroBrandHeader ||
    LOGIN_UI_CONFIG.showHeroTelemetry ||
    LOGIN_UI_CONFIG.showAnimationControls ||
    LOGIN_UI_CONFIG.showHeroText ||
    LOGIN_UI_CONFIG.showHeroFeatureCards;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0A1326] text-white select-none flex flex-col justify-between p-6 sm:p-8 lg:p-10 xl:p-12">
      {/* Layer 1: Full-Bleed Construction Animation Video with Static Fallback */}
      {shouldRenderVideo ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={heroPosterFallback}
          width={1280}
          height={720}
          aria-hidden="true"
          tabIndex={-1}
          onError={() => setHasPlaybackError(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        >
          <source
            src={HERO_VIDEO_SRC}
            type="video/mp4"
            onError={() => setHasPlaybackError(true)}
          />
        </video>
      ) : (
        <img
          src={heroPosterFallback}
          alt=""
          fetchPriority="high"
          decoding="sync"
          className="absolute inset-0 block h-full w-full object-cover object-center"
        />
      )}

      {/* Layer 2: Subtle Edge Scrims for Readability Without Dulling the Video */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 pointer-events-none transition-opacity duration-300 ${
          hasOverlayText
            ? 'h-32 bg-gradient-to-b from-[#081022]/70 via-[#0A1429]/28 to-transparent'
            : 'h-24 bg-gradient-to-b from-[#081022]/25 to-transparent'
        }`}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 pointer-events-none transition-opacity duration-300 ${
          hasOverlayText
            ? 'h-[62%] lg:h-[54%] bg-gradient-to-t from-[#071021]/92 via-[#091224]/70 to-transparent'
            : 'h-28 bg-gradient-to-t from-[#071021]/30 to-transparent'
        }`}
      />

      {/* Layer 3: Subtle Static Blueprint Perimeter Framing (Complements Construction Motion) */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 pointer-events-none overflow-hidden opacity-35"
      >
        <svg
          className="block absolute inset-0 w-full h-full"
          viewBox="0 0 800 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <line
            x1="48"
            y1="96"
            x2="752"
            y2="96"
            stroke="rgba(226, 232, 240, 0.14)"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
          <line
            x1="52"
            y1="56"
            x2="52"
            y2="844"
            stroke="rgba(226, 232, 240, 0.14)"
            strokeWidth="1"
          />
          <circle
            cx="688"
            cy="148"
            r="62"
            stroke="rgba(147, 197, 253, 0.18)"
            strokeWidth="1"
          />
          <circle
            cx="688"
            cy="148"
            r="96"
            stroke="rgba(226, 232, 240, 0.1)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <path
            d="M 44 180 L 60 180 M 46 260 L 58 260 M 44 340 L 60 340 M 46 420 L 58 420 M 44 500 L 60 500"
            stroke="rgba(226, 232, 240, 0.18)"
            strokeWidth="1"
          />
        </svg>
      </div>

      {/* Top Chrome: Gated by LOGIN_UI_CONFIG */}
      {(LOGIN_UI_CONFIG.showHeroBrandHeader ||
        LOGIN_UI_CONFIG.showHeroTelemetry ||
        LOGIN_UI_CONFIG.showAnimationControls) && (
        <div className="relative z-10 flex items-center justify-between gap-4">
          {LOGIN_UI_CONFIG.showHeroBrandHeader ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#2163EB] text-white flex items-center justify-center shadow-lg shadow-[#2163EB]/25 ring-1 ring-white/20">
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="font-heading text-base font-extrabold tracking-tight text-white leading-none">
                  NUA-PM
                </div>
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9AA8BC] mt-1">
                  Architectural PMS
                </div>
              </div>
            </div>
          ) : (
            <div />
          )}

          {(LOGIN_UI_CONFIG.showHeroTelemetry || LOGIN_UI_CONFIG.showAnimationControls) && (
            <div className="hidden sm:flex items-center gap-2.5">
              {LOGIN_UI_CONFIG.showHeroTelemetry && (
                <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#101B31]/65 border border-white/15 backdrop-blur-md text-[10px] font-mono text-[#D1D8E5]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#60A5FA]" aria-hidden="true" />
                  <span>NUA // SITE-LIVE</span>
                  <span className="text-white/30">•</span>
                  <span className="text-[#9AA8BC]">ACTIVE BUILD</span>
                </div>
              )}

              {LOGIN_UI_CONFIG.showAnimationControls && (
                <button
                  type="button"
                  onClick={() => setIsPaused((prev) => !prev)}
                  className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#101B31]/70 hover:bg-[#1B2B47]/90 border border-white/15 text-[11px] font-medium text-[#D1D8E5] hover:text-white backdrop-blur-md transition-colors cursor-pointer"
                >
                  {isPaused ? (
                    <>
                      <Play className="w-3 h-3" aria-hidden="true" />
                      <span>Play video</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3" aria-hidden="true" />
                      <span>Pause video</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Center/Bottom Narrative Content & Architectural Pillars: Gated by LOGIN_UI_CONFIG */}
      {(LOGIN_UI_CONFIG.showHeroText || LOGIN_UI_CONFIG.showHeroFeatureCards) && (
        <div className="relative z-10 max-w-xl mt-6 lg:mt-auto space-y-6">
          {LOGIN_UI_CONFIG.showHeroText && (
            <div className="space-y-3">
              <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl xl:text-[2.75rem] font-extrabold tracking-tight text-white leading-[1.12]">
                <motion.span
                  className="block"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  Building Ideas.
                </motion.span>
                <motion.span
                  className="block text-[#93C5FD]"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                >
                  Managing Progress.
                </motion.span>
              </h1>

              <motion.p
                className="text-xs sm:text-sm lg:text-[15px] text-[#D1D8E5] leading-relaxed max-w-lg"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                One workspace to coordinate projects, teams, architectural deliverables and
                construction milestones.
              </motion.p>
            </div>
          )}

          {LOGIN_UI_CONFIG.showHeroFeatureCards && (
            <motion.div
              className="hidden sm:grid grid-cols-3 gap-3 pt-2"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
            >
              {FEATURE_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="group rounded-xl bg-[#101B31]/65 hover:bg-[#17243C]/85 border border-white/12 hover:border-[#3B82F6]/45 p-3 backdrop-blur-md transition-colors duration-200"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#2163EB]/25 border border-[#3B82F6]/40 text-[#93C5FD] flex items-center justify-center mb-2 transition-transform duration-300 group-hover:-translate-y-0.5">
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    </div>
                    <div className="text-xs font-semibold text-white">{item.title}</div>
                    <div className="text-[11px] text-[#9AA8BC] mt-0.5 leading-snug">
                      {item.desc}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}

export const CinematicArchitectureHero = memo(CinematicArchitectureHeroBase);
export default CinematicArchitectureHero;
