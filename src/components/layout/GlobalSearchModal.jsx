import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight, Compass } from 'lucide-react';
import { Modal } from '../common/Modal';
import { NAV_GROUPS } from '../../constants/navigation';
import { useAuth } from '../../context/AuthContext';

export function GlobalSearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const { currentUser, hasPermission } = useAuth();
  const navigate = useNavigate();

  const searchableItems = useMemo(() => {
    const role = currentUser?.role;
    return NAV_GROUPS.flatMap((group) =>
      group.items
        .filter(
          (item) =>
            (!role || item.roles.includes(role)) &&
            (!item.permission || hasPermission(item.permission))
        )
        .map((item) => ({
          ...item,
          group: group.group,
        }))
    );
  }, [currentUser?.role, hasPermission]);

  const cleanQuery = query.toLowerCase().trim();
  const filteredRoutes = cleanQuery
    ? searchableItems.filter(
        (item) =>
          item.label.toLowerCase().includes(cleanQuery) ||
          item.group.toLowerCase().includes(cleanQuery)
      )
    : searchableItems;

  const handleSelect = (path) => {
    navigate(path);
    setQuery('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setQuery('');
        onClose();
      }}
      title="Quick Navigation & Search"
      subtitle="Jump to any NUA-PM module (live project & task search connects in Phase 5)"
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        <search>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-accent absolute left-3 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search modules (e.g., Projects, My Tasks, Calendar, Reports)..."
              aria-label="Search modules"
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-input-border bg-input-bg text-xs sm:text-sm text-ink placeholder:text-input-placeholder focus:bg-card focus:border-accent focus:ring-2 focus:ring-accent/15 focus:outline-none"
            />
          </div>
        </search>

        <div className="space-y-1 max-h-72 overflow-y-auto custom-scrollbar">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-muted px-2 pb-1">
            <Compass className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            <span>Workspace Modules</span>
          </div>

          {filteredRoutes.length === 0 ? (
            <p className="text-center py-6 text-xs text-muted">
              No modules matching &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredRoutes.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => handleSelect(item.to)}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg text-left hover:bg-row-hover transition-colors group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-accent-soft text-accent border border-accent-border flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-medium text-ink group-hover:text-accent transition-colors">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-muted">{item.group}</div>
                    </div>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-accent opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                    aria-hidden="true"
                  />
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
}

export default GlobalSearchModal;
