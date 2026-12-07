import { Building2, KeyRound, Layers } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export function HelpModal({ isOpen, onClose }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="NUA-PM Platform Guide"
      subtitle="Architectural workflow, role boundaries & keyboard shortcuts"
      maxWidth="max-w-xl"
      footer={
        <Button onClick={onClose} size="sm" variant="primary">
          Close Guide
        </Button>
      }
    >
      <div className="space-y-4 text-xs text-ink">
        <div className="p-3.5 bg-canvas rounded-xl border border-hairline">
          <h2 className="font-semibold text-sm text-ink flex items-center gap-2 mb-1">
            <Building2 className="w-4 h-4 text-accent" aria-hidden="true" />
            <span>About NUA-PM (NUA-DESIGN-PMS)</span>
          </h2>
          <p className="leading-relaxed text-muted">
            NUA-PM is a dedicated construction and architectural project management platform focused on project delivery, drawings, task workflows, and team coordination—without financial or billing clutter.
          </p>
        </div>

        <div>
          <h2 className="font-semibold text-ink mb-2 flex items-center gap-2 text-xs uppercase tracking-wider">
            <KeyRound className="w-4 h-4 text-accent" aria-hidden="true" />
            <span>Three-Tier Role Model</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="p-3 bg-card border border-hairline rounded-lg">
              <span className="font-semibold text-ink block">Super Admin</span>
              <p className="text-[11px] text-muted mt-1">
                Full portfolio control: create/delete projects, manage accounts, audit logs, and system settings.
              </p>
            </div>
            <div className="p-3 bg-card border border-hairline rounded-lg">
              <span className="font-semibold text-accent block">Admin</span>
              <p className="text-[11px] text-muted mt-1">
                Project lead: manage assigned sites, assign tasks, review deliverables, and approve work.
              </p>
            </div>
            <div className="p-3 bg-card border border-hairline rounded-lg">
              <span className="font-semibold text-success block">Employee</span>
              <p className="text-[11px] text-muted mt-1">
                Design &amp; site specialist: update task progress, upload drawings, and submit for review.
              </p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-semibold text-ink mb-2 flex items-center gap-2 text-xs uppercase tracking-wider">
            <Layers className="w-4 h-4 text-accent" aria-hidden="true" />
            <span>Keyboard Shortcuts</span>
          </h2>
          <ul className="space-y-1.5 text-muted">
            <li className="flex items-center justify-between p-2 rounded-lg bg-canvas border border-hairline">
              <span>Open Quick Module Search</span>
              <kbd className="px-2 py-0.5 text-[10px] font-mono bg-card border border-hairline rounded text-ink">
                Ctrl / ⌘ + K
              </kbd>
            </li>
            <li className="flex items-center justify-between p-2 rounded-lg bg-canvas border border-hairline">
              <span>Dismiss Active Modal or Drawer</span>
              <kbd className="px-2 py-0.5 text-[10px] font-mono bg-card border border-hairline rounded text-ink">
                ESC
              </kbd>
            </li>
          </ul>
        </div>
      </div>
    </Modal>
  );
}

export default HelpModal;
