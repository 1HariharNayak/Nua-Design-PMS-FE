import { useEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { GlobalSearchModal } from './GlobalSearchModal';
import { HelpModal } from './HelpModal';
import { BirthdayCelebration } from '../dashboard/BirthdayCelebration';
import { useAuth } from '../../context/AuthContext';

const shownBirthdayCelebrations = new Set();

export function AppLayout() {
  const { currentUser } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const mobileDialogRef = useRef(null);
  const mobilePressedOutsideRef = useRef(false);
  const [birthdayOpen, setBirthdayOpen] = useState(false);

  useEffect(() => {
    const celebration = currentUser?.loginCelebration;
    if (!celebration?.birthdayToday || !currentUser?.id || !celebration.date) return;
    const storageKey = `nua-birthday-seen:${currentUser.id}:${celebration.date}`;
    if (shownBirthdayCelebrations.has(storageKey)) return;
    try {
      if (window.localStorage.getItem(storageKey)) return;
      window.localStorage.setItem(storageKey, '1');
    } catch {
      // Keep this authenticated session guarded if storage is blocked.
    }
    shownBirthdayCelebrations.add(storageKey);
    setBirthdayOpen(true);
  }, [currentUser]);

  const isOutsideMobileDialog = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  useEffect(() => {
    const handleGlobalSearchKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalSearchKey);
    return () => window.removeEventListener('keydown', handleGlobalSearchKey);
  }, []);

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;

    if (mobileSidebarOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileSidebarOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileSidebarOpen]);

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;
    const handleClose = () => setMobileSidebarOpen(false);
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, []);

  return (
    <div className="app-layout bg-canvas text-ink font-sans">
      <a
        href="#main-content"
        className="visually-hidden fixed top-3 left-3 z-[200] bg-sidebar text-white text-xs font-semibold px-3 py-2 rounded-lg shadow-md"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex shrink-0 h-full min-h-0">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
          onOpenHelp={() => setHelpOpen(true)}
        />
      </div>

      {/* Mobile Navigation Drawer using native modal dialog */}
      <dialog
        ref={mobileDialogRef}
        closedby="any"
        aria-label="Mobile navigation drawer"
        onPointerDown={(e) => {
          if ('closedBy' in HTMLDialogElement.prototype) return;
          if (mobileDialogRef.current) {
            mobilePressedOutsideRef.current = isOutsideMobileDialog(e, mobileDialogRef.current);
          }
        }}
        onPointerUp={(e) => {
          if ('closedBy' in HTMLDialogElement.prototype) return;
          if (
            mobileDialogRef.current &&
            mobilePressedOutsideRef.current &&
            isOutsideMobileDialog(e, mobileDialogRef.current)
          ) {
            setMobileSidebarOpen(false);
          }
          mobilePressedOutsideRef.current = false;
        }}
        className="md:hidden m-0 h-dvh max-h-dvh w-72 max-w-[82vw] bg-sidebar p-0 border-0 shadow-2xl backdrop:bg-[var(--color-drawer-backdrop)] open:flex open:flex-col"
      >
        <Sidebar
          isMobile={true}
          collapsed={false}
          onNavigate={() => setMobileSidebarOpen(false)}
          onOpenHelp={() => {
            setMobileSidebarOpen(false);
            setHelpOpen(true);
          }}
        />
      </dialog>

      {/* Main Content Area */}
      <div className="app-main">
        <Topbar
          onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="app-content p-4 sm:p-6 lg:p-8 custom-scrollbar focus:outline-none"
        >
          <div className="w-full space-y-6 pb-8">
            <Outlet />
          </div>
        </main>
      </div>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <HelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
      {birthdayOpen && <BirthdayCelebration name={currentUser?.fullName || currentUser?.name || 'there'} onClose={() => setBirthdayOpen(false)} />}
    </div>
  );
}

export default AppLayout;
