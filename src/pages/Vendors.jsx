import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  MapPin,
  MoreHorizontal,
  Plus,
  Search,
  Store,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { DataTable } from '../components/common/Table';
import { Dropdown } from '../components/common/Dropdown';
import { EmptyState } from '../components/common/EmptyState';
import { Select } from '../components/common/Select';
import { VendorFormModal } from '../components/vendors/VendorFormModal';
import { PERMISSIONS } from '../constants/permissions';
import { VENDOR_CATEGORIES, VENDOR_STATUSES } from '../constants/vendors';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../services/apiClient';
import { vendorService } from '../services/vendorService';

const vendorId = (vendor) => vendor?.id || vendor?._id;
const vendorLocation = (vendor) => [vendor.city, vendor.state].filter(Boolean).join(', ');
const vendorInitials = (vendor) => String(vendor?.name || 'V')
  .trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();

function VendorStatus({ status }) {
  const active = status === 'Active';
  return (
    <span className={`inline-flex min-w-[78px] items-center justify-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${active ? 'border-success-border bg-success-soft text-success-text' : 'border-hairline bg-canvas text-muted'}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />{status}
    </span>
  );
}

function VendorActions({ vendor, onView, onEdit, onStatus }) {
  const nextStatus = vendor.status === 'Active' ? 'Inactive' : 'Active';
  return (
    <Dropdown
      portal
      align="right"
      widthClass="w-44"
      trigger={({ open, toggle }) => (
        <Button variant="secondary" size="xs" aria-label={`${vendor.name} actions`} aria-expanded={open} onClick={toggle}>
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    >
      {({ close }) => (
        <div className="p-1.5" role="menu" aria-label={`${vendor.name} actions`}>
          <button type="button" role="menuitem" onClick={() => { close(); onView(); }} className="w-full rounded-lg px-3 py-2 text-left text-xs font-medium text-ink transition-colors hover:bg-row-hover">View Details</button>
          <button type="button" role="menuitem" onClick={() => { close(); onEdit(); }} className="w-full rounded-lg px-3 py-2 text-left text-xs font-medium text-ink transition-colors hover:bg-row-hover">Edit Vendor</button>
          <button type="button" role="menuitem" onClick={() => { close(); onStatus(nextStatus); }} className={`w-full rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-row-hover ${nextStatus === 'Inactive' ? 'text-danger-text' : 'text-success-text'}`}>{nextStatus === 'Inactive' ? 'Deactivate' : 'Reactivate'}</button>
        </div>
      )}
    </Dropdown>
  );
}

function VendorCard({ vendor, onView, onEdit, onStatus }) {
  return (
    <article className="flex min-h-[220px] flex-col rounded-xl border border-hairline bg-card p-4 shadow-xs transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent-border bg-accent-soft text-sm font-bold text-accent">{vendorInitials(vendor)}</div>
          <div className="min-w-0">
            <button type="button" onClick={onView} className="block max-w-full truncate text-left text-sm font-semibold text-ink hover:text-accent">{vendor.name}</button>
            <div className="mt-0.5 truncate text-[11px] text-muted">{vendor.category}{vendor.subcategory ? ` · ${vendor.subcategory}` : ''}</div>
          </div>
        </div>
        <VendorActions vendor={vendor} onView={onView} onEdit={onEdit} onStatus={onStatus} />
      </div>
      <div className="mt-4 space-y-2 text-xs text-muted">
        <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 shrink-0 text-accent" /><span className="truncate">{vendorLocation(vendor) || 'Location not provided'}</span></div>
        <div className="flex items-center gap-2"><Building2 className="h-3.5 w-3.5 shrink-0 text-accent" /><span className="truncate">{vendor.contactPerson || 'Contact person not provided'}</span></div>
        <div className="font-medium text-ink">{vendor.mobile}</div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-divider pt-3">
        <VendorStatus status={vendor.status} />
        <button type="button" onClick={onView} className="text-xs font-semibold text-accent hover:underline">View details</button>
      </div>
    </article>
  );
}

export function Vendors() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const canManage = hasPermission(PERMISSIONS.VENDORS_MANAGE);

  const [vendors, setVendors] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 12, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [settledSearch, setSettledSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [city, setCity] = useState('');
  const [settledCity, setSettledCity] = useState('');
  const [status, setStatus] = useState('All');
  const [viewMode, setViewMode] = useState('table');
  const [isLoading, setIsLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [loadError, setLoadError] = useState('');
  const hasLoaded = useRef(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [isChangingStatus, setIsChangingStatus] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettledSearch(search.trim());
      setSettledCity(city.trim());
      setPagination((current) => current.page === 1 ? current : { ...current, page: 1 });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search, city]);

  const loadVendors = useCallback(async () => {
    const initial = !hasLoaded.current;
    setLoadError('');
    if (initial) setIsLoading(true);
    else setIsFiltering(true);
    try {
      const response = await vendorService.list({
        q: settledSearch || undefined,
        category: category === 'All' ? undefined : category,
        city: settledCity || undefined,
        status: status === 'All' ? undefined : status,
        page: pagination.page,
        limit: pagination.limit,
      });
      setVendors(response?.data || []);
      setPagination((current) => ({ ...current, ...(response?.meta || {}) }));
      hasLoaded.current = true;
    } catch (error) {
      setLoadError(extractApiError(error, 'Could not load the vendor directory.'));
    } finally {
      if (initial) setIsLoading(false);
      setIsFiltering(false);
    }
  }, [settledSearch, category, settledCity, status, pagination.page, pagination.limit]);

  useEffect(() => { loadVendors(); }, [loadVendors]);

  const activeOnPage = useMemo(() => vendors.filter((vendor) => vendor.status === 'Active').length, [vendors]);
  const openDetails = (vendor) => navigate(`/vendors/${vendorId(vendor)}`);
  const openEdit = (vendor) => { setEditingVendor(vendor); setFormOpen(true); };
  const openCreate = () => { setEditingVendor(null); setFormOpen(true); };

  const changeStatus = async () => {
    if (!statusTarget) return;
    setIsChangingStatus(true);
    try {
      await vendorService.updateStatus(vendorId(statusTarget.vendor), statusTarget.status);
      showToast(`${statusTarget.vendor.name} marked ${statusTarget.status.toLowerCase()}`, 'success');
      setStatusTarget(null);
      await loadVendors();
    } catch (error) {
      showToast(extractApiError(error, 'Could not update vendor status.'), 'error');
    } finally {
      setIsChangingStatus(false);
    }
  };

  const columns = [
    { key: 'name', header: 'Vendor', render: (vendor) => <button type="button" onClick={() => openDetails(vendor)} className="text-left group"><span className="block font-semibold text-ink group-hover:text-accent">{vendor.name}</span><span className="mt-0.5 block text-[11px] text-muted">{vendor.subcategory || vendor.contactPerson || 'Supplier'}</span></button> },
    { key: 'category', header: 'Category', render: (vendor) => <span className="inline-flex max-w-56 rounded-md border border-hairline bg-canvas px-2 py-1 text-[11px] font-medium text-ink">{vendor.category}</span> },
    { key: 'city', header: 'Location', render: (vendor) => <div><div className="font-medium text-ink">{vendor.city}</div><div className="text-[11px] text-muted">{vendor.state || vendor.pinCode || '—'}</div></div> },
    { key: 'contactPerson', header: 'Contact', render: (vendor) => <div><div className="font-medium text-ink">{vendor.contactPerson || '—'}</div><div className="text-[11px] text-muted">{vendor.mobile}</div></div> },
    { key: 'status', header: 'Status', render: (vendor) => <VendorStatus status={vendor.status} /> },
    ...(canManage ? [{ key: 'actions', header: 'Actions', headerClassName: 'text-right', cellClassName: 'text-right', render: (vendor) => <VendorActions vendor={vendor} onView={() => openDetails(vendor)} onEdit={() => openEdit(vendor)} onStatus={(nextStatus) => setStatusTarget({ vendor, status: nextStatus })} /> }] : []),
  ];

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 rounded-xl border border-hairline bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-accent"><Store className="h-3.5 w-3.5" /> Studio resources</div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Vendor Directory</h1>
          <p className="mt-1 text-xs text-muted">A searchable directory of suppliers and service providers.</p>
        </div>
        {canManage && <Button icon={Plus} onClick={openCreate}>Add Vendor</Button>}
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-xl border border-accent-border bg-accent-soft px-4 py-3"><span className="text-xs font-semibold text-ink">Vendors in directory</span><span className="text-xl font-bold text-accent">{pagination.total}</span></div>
        <div className="flex items-center justify-between rounded-xl border border-success-border bg-success-soft px-4 py-3"><span className="text-xs font-semibold text-ink">Active on this page</span><span className="text-xl font-bold text-success-text">{activeOnPage}</span></div>
      </div>

      <section className="space-y-3 rounded-xl border border-hairline bg-card p-3.5 shadow-xs">
        <div className="flex flex-col gap-2 xl:flex-row xl:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" aria-hidden="true" />
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search vendors, contacts, products..." aria-label="Search vendors" className="w-full rounded-lg border border-input-border bg-input-bg py-2 pl-9 pr-3 text-xs text-ink placeholder:text-input-placeholder focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select aria-label="Filter vendor category" value={category} onChange={(event) => { setCategory(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} options={[{ value: 'All', label: 'All Categories' }, ...VENDOR_CATEGORIES.map((item) => ({ value: item, label: item }))]} containerClassName="min-w-[160px]" />
            <input type="search" value={city} onChange={(event) => setCity(event.target.value)} placeholder="Filter city" aria-label="Filter vendors by city" className="min-h-[38px] w-32 rounded-lg border border-input-border bg-input-bg px-3 text-xs text-ink placeholder:text-input-placeholder focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15" />
            <Select aria-label="Filter vendor status" value={status} onChange={(event) => { setStatus(event.target.value); setPagination((current) => ({ ...current, page: 1 })); }} options={[{ value: 'All', label: 'All Statuses' }, ...VENDOR_STATUSES.map((item) => ({ value: item, label: item }))]} containerClassName="min-w-[130px]" />
            <div className="flex rounded-lg border border-hairline bg-canvas p-0.5">
              <button type="button" onClick={() => setViewMode('grid')} aria-pressed={viewMode === 'grid'} className={`rounded-md px-2.5 py-1.5 text-xs ${viewMode === 'grid' ? 'bg-card text-accent shadow-xs' : 'text-muted'}`}>Grid</button>
              <button type="button" onClick={() => setViewMode('table')} aria-pressed={viewMode === 'table'} className={`rounded-md px-2.5 py-1.5 text-xs ${viewMode === 'table' ? 'bg-card text-accent shadow-xs' : 'text-muted'}`}>Table</button>
            </div>
          </div>
        </div>

        {loadError && <div role="alert" className="flex items-start gap-2 rounded-lg border border-danger-border bg-danger-soft p-3 text-xs text-danger-text"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{loadError}</div>}

        <div className="relative" aria-busy={isLoading || isFiltering}>
          {isFiltering && <div className="absolute inset-0 z-20 flex min-h-56 items-center justify-center rounded-lg bg-card/75 backdrop-blur-[1px]" role="status" aria-live="polite"><span className="flex items-center gap-2 rounded-full border border-hairline bg-card px-4 py-2.5 text-sm font-medium text-ink shadow-md"><LoaderCircle className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />Filtering vendors...</span></div>}
          {viewMode === 'table' ? (
            <DataTable caption="Vendor directory" columns={columns} data={vendors} isLoading={isLoading} emptyTitle="No vendors found" emptyDescription="Adjust the filters or add the first vendor to this directory." emptyIcon={Store} />
          ) : isLoading ? (
            <div className="flex min-h-64 items-center justify-center rounded-xl border border-hairline bg-card"><span className="h-8 w-8 animate-spin rounded-full border-[3px] border-accent/20 border-t-accent" role="status" aria-label="Loading vendors" /></div>
          ) : vendors.length ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{vendors.map((vendor) => <VendorCard key={vendorId(vendor)} vendor={vendor} onView={() => openDetails(vendor)} onEdit={() => openEdit(vendor)} onStatus={(nextStatus) => setStatusTarget({ vendor, status: nextStatus })} />)}</div>
          ) : (
            <EmptyState title="No vendors found" description="Adjust the filters or add the first vendor to this directory." icon={Store} />
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-divider pt-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>{pagination.total} vendors · Page {pagination.page} of {Math.max(1, pagination.totalPages)}</span>
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" size="xs" aria-label="Previous page" disabled={pagination.page <= 1 || isLoading} onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))}><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="secondary" size="xs" aria-label="Next page" disabled={pagination.page >= pagination.totalPages || isLoading} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))}><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
      </section>

      {canManage && <VendorFormModal isOpen={formOpen} vendor={editingVendor} onClose={() => { setFormOpen(false); setEditingVendor(null); }} onSaved={loadVendors} />}
      {canManage && <ConfirmDialog isOpen={Boolean(statusTarget)} onClose={() => setStatusTarget(null)} onConfirm={changeStatus} isLoading={isChangingStatus} title={statusTarget?.status === 'Inactive' ? 'Deactivate vendor?' : 'Reactivate vendor?'} message={statusTarget?.status === 'Inactive' ? `Deactivate ${statusTarget?.vendor?.name}? It will remain in the directory and can be filtered by status.` : `Reactivate ${statusTarget?.vendor?.name}?`} confirmText={statusTarget?.status === 'Inactive' ? 'Deactivate' : 'Reactivate'} type={statusTarget?.status === 'Inactive' ? 'danger' : 'info'} />}
    </div>
  );
}

export default Vendors;
