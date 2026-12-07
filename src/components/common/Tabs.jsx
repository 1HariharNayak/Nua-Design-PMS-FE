export function Tabs({ tabs = [], activeTab, onChange, ariaLabel = 'Workspace sections' }) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex border-b border-hairline space-x-1 sm:space-x-4 overflow-x-auto no-scrollbar"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-2 py-3 px-3 text-xs sm:text-sm font-medium border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              isActive
                ? 'border-accent text-accent font-semibold'
                : 'border-transparent text-muted hover:text-ink hover:border-hairline'
            }`}
          >
            {Icon && (
              <Icon
                className={`w-4 h-4 ${isActive ? 'text-accent' : 'text-muted'}`}
                aria-hidden="true"
              />
            )}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`ml-1 px-1.5 py-0.5 text-[10px] rounded-full font-bold font-mono ${
                  isActive
                    ? 'bg-accent-soft text-accent border border-accent-border'
                    : 'bg-subtle text-muted border border-hairline'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
