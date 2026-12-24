import { useRef } from 'react';
import { Building2 } from 'lucide-react';
import { APP_CONFIG } from '../../constants/theme';
import { CinematicArchitectureHero } from '../../components/auth/CinematicArchitectureHero';

export function AuthLayout({ children, footerNote, variant = 'centered' }) {
  const stageRef = useRef(null);

  if (variant === 'split') {
    return (
      <div className="flex-1 min-h-0 h-full w-full overflow-y-auto overflow-x-hidden bg-canvas text-ink font-sans custom-scrollbar">
        <div className="min-h-full w-full grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Cinematic Slow-Motion Architectural Showcase */}
          <aside
            ref={stageRef}
            aria-label="Architectural showcase"
            className="relative hidden sm:block lg:col-span-7 xl:col-span-7 min-h-[300px] lg:min-h-0 lg:sticky lg:top-0 lg:h-dvh overflow-hidden border-b lg:border-b-0 lg:border-r border-[var(--color-hero-divider)]"
          >
            <CinematicArchitectureHero stageRef={stageRef} />
          </aside>

          {/* Right: Clean, Focused, Stationary Login Workspace Panel */}
          <main
            id="main-content"
            className="lg:col-span-5 xl:col-span-5 flex flex-col justify-center items-center px-4 py-7 sm:px-8 sm:py-10 lg:px-10 xl:px-14 bg-canvas"
          >
            <div className="w-full max-w-md">
              <div className="bg-card rounded-3xl border border-hairline p-6 sm:p-8 lg:p-9 shadow-[0_24px_64px_-36px_rgba(16,27,49,0.32)] dark:shadow-[0_24px_64px_-36px_rgba(0,0,0,0.8)]">
                {children}
              </div>

              <footer className="text-center mt-6 text-[11px] leading-relaxed text-muted">
                <span>
                  {footerNote || `${APP_CONFIG.name} • NUA Designs Project Management Platform`}
                </span>
              </footer>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 h-full w-full overflow-y-auto overflow-x-hidden bg-canvas text-ink font-sans custom-scrollbar">
      <div className="min-h-full w-full flex flex-col justify-center items-center p-4 sm:p-6">
        <div className="w-full max-w-md">
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent text-white shadow-md mb-4">
              <Building2 className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="font-heading text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
              {APP_CONFIG.name}
            </div>
            <p className="text-[11px] sm:text-xs text-muted mt-1 uppercase font-semibold tracking-wider">
              Construction &amp; Architectural Project Management
            </p>
          </div>

          <main id="main-content" className="bg-card rounded-xl border border-hairline p-6 sm:p-8 shadow-md">
            {children}
          </main>

          <footer className="text-center mt-6 text-xs text-muted">
            <span>
              {footerNote || `${APP_CONFIG.name} • NUA Designs Project Management Platform`}
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
