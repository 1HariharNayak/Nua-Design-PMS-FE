import { useState } from 'react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { CardSkeleton, TableSkeleton } from '../components/common/LoadingState';
import { Tabs } from '../components/common/Tabs';

export function ModulePlaceholderPage({
  eyebrow,
  title,
  description,
  icon: Icon,
  phaseTarget,
  plannedFeatures = [],
  primaryActionLabel,
  onPrimaryAction,
  tabs = [],
  children,
}) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id || 'overview');
  const [showSkeletonPreview, setShowSkeletonPreview] = useState(false);

  return (
    <div className="space-y-6">
      {/* Page Header matching constructa-app hierarchy */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 bg-card rounded-xl border border-hairline shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-accent" />
            <span className="text-[11px] font-bold text-accent uppercase tracking-wider">
              {eyebrow}
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-canvas text-muted border border-hairline">
              {phaseTarget}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">{title}</h1>
          <p className="text-xs sm:text-sm text-muted mt-1">{description}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowSkeletonPreview((prev) => !prev)}
          >
            {showSkeletonPreview ? 'Show Empty State' : 'Preview Loading State'}
          </Button>
          {primaryActionLabel && onPrimaryAction && (
            <Button variant="primary" size="sm" icon={Icon} onClick={onPrimaryAction}>
              {primaryActionLabel}
            </Button>
          )}
        </div>
      </div>

      {tabs.length > 0 && (
        <div className="bg-card rounded-xl border border-hairline px-5 shadow-xs">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        </div>
      )}

      {children}

      {showSkeletonPreview ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <TableSkeleton columns={5} rows={4} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <EmptyState
              icon={Icon}
              title={`${title} ready for ${phaseTarget}`}
              description={`The ${title.toLowerCase()} layout, navigation shell, and design system primitives are configured. Backend APIs and interactive workflows for this module will be implemented in ${phaseTarget}.`}
            />
          </div>

          <Card
            title="Planned Module Capabilities"
            subtitle={`Scheduled implementation: ${phaseTarget}`}
            icon={Icon}
          >
            <ul className="space-y-2 text-xs text-muted">
              {plannedFeatures.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
}

export default ModulePlaceholderPage;
