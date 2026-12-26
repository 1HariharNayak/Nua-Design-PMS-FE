import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Store,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { VendorFormModal } from '../components/vendors/VendorFormModal';
import { PERMISSIONS } from '../constants/permissions';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../services/apiClient';
import { vendorService } from '../services/vendorService';

function VendorStatus({ status }) {
  const active = status === 'Active';
  return <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${active ? 'border-success-border bg-success-soft text-success-text' : 'border-hairline bg-canvas text-muted'}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{status}</span>;
}

function InfoBlock({ icon: Icon, label, children }) {
  return <div className="flex gap-3"><span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent"><Icon className="h-4 w-4" aria-hidden="true" /></span><div className="min-w-0"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">{label}</div><div className="mt-1 break-words text-sm font-medium text-ink">{children || 'Not provided'}</div></div></div>;
}

export function VendorDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const canManage = hasPermission(PERMISSIONS.VENDORS_MANAGE);
  const [vendor, setVendor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState('');
  const [isChangingStatus, setIsChangingStatus] = useState(false);

  const loadVendor = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const response = await vendorService.get(id);
      setVendor(response?.data?.vendor || null);
    } catch (error) {
      setLoadError(extractApiError(error, 'Could not load vendor details.'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => { loadVendor(); }, [loadVendor]);

  const changeStatus = async () => {
    if (!vendor || !confirmStatus) return;
    setIsChangingStatus(true);
    try {
      const response = await vendorService.updateStatus(id, confirmStatus);
      setVendor(response?.data?.vendor || vendor);
      showToast(`${vendor.name} marked ${confirmStatus.toLowerCase()}`, 'success');
      setConfirmStatus('');
    } catch (error) {
      showToast(extractApiError(error, 'Could not update vendor status.'), 'error');
    } finally {
      setIsChangingStatus(false);
    }
  };

  if (isLoading) return <div className="flex min-h-64 items-center justify-center rounded-xl border border-hairline bg-card"><span className="h-8 w-8 animate-spin rounded-full border-[3px] border-accent/20 border-t-accent" role="status" aria-label="Loading vendor details" /></div>;
  if (loadError || !vendor) return <div className="space-y-4"><Button variant="secondary" icon={ArrowLeft} onClick={() => navigate('/vendors')}>Vendor Directory</Button>{loadError ? <div role="alert" className="flex items-start gap-2 rounded-xl border border-danger-border bg-danger-soft p-4 text-sm text-danger-text"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{loadError}</div> : <EmptyState title="Vendor not found" description="This vendor may have been removed or is no longer available." icon={Store} />}</div>;

  const phone = String(vendor.mobile || '').replace(/[^+\d]/g, '');
  const whatsapp = String(vendor.whatsapp || vendor.mobile || '').replace(/\D/g, '');
  const location = [vendor.city, vendor.state, vendor.pinCode].filter(Boolean).join(', ');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <Link to="/vendors" className="inline-flex items-center gap-1.5 hover:text-accent"><ArrowLeft className="h-3.5 w-3.5" />Vendor Directory</Link>
        <span aria-hidden="true">/</span><span className="truncate text-ink">{vendor.name}</span>
      </div>

      <header className="flex flex-col gap-4 rounded-xl border border-hairline bg-card p-5 shadow-xs sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-accent-border bg-accent-soft text-accent"><Store className="h-5 w-5" /></span>
          <div className="min-w-0"><div className="mb-1.5 flex flex-wrap items-center gap-2"><VendorStatus status={vendor.status} /><span className="rounded-md border border-hairline bg-canvas px-2 py-1 text-[11px] font-medium text-muted">{vendor.category}</span></div><h1 className="break-words text-2xl font-bold tracking-tight text-ink">{vendor.name}</h1><p className="mt-1 text-sm text-muted">{vendor.subcategory || 'Vendor profile'}</p></div>
        </div>
        {canManage && <div className="flex shrink-0 flex-wrap gap-2"><Button variant="secondary" onClick={() => setFormOpen(true)}>Edit Vendor</Button><Button variant={vendor.status === 'Active' ? 'danger' : 'success'} onClick={() => setConfirmStatus(vendor.status === 'Active' ? 'Inactive' : 'Active')}>{vendor.status === 'Active' ? 'Deactivate' : 'Reactivate'}</Button></div>}
      </header>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.85fr)]">
        <section className="space-y-5 rounded-xl border border-hairline bg-card p-5 shadow-xs">
          <div><h2 className="text-sm font-bold text-ink">Vendor Information</h2><p className="mt-1 text-xs text-muted">Contact and location details for this supplier.</p></div>
          <div className="grid gap-5 border-t border-divider pt-5 sm:grid-cols-2">
            <InfoBlock icon={Building2} label="Contact Person">{vendor.contactPerson}</InfoBlock>
            <InfoBlock icon={Phone} label="Mobile Number"><a href={`tel:${phone}`} className="hover:text-accent">{vendor.mobile}</a></InfoBlock>
            <InfoBlock icon={MessageCircle} label="WhatsApp"><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="hover:text-accent">{vendor.whatsapp || vendor.mobile}</a></InfoBlock>
            <InfoBlock icon={Mail} label="Email">{vendor.email ? <a href={`mailto:${vendor.email}`} className="hover:text-accent">{vendor.email}</a> : 'Not provided'}</InfoBlock>
            <InfoBlock icon={MapPin} label="City / State / PIN">{location}</InfoBlock>
          </div>
          <div className="border-t border-divider pt-5"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">Full Address</div><p className="mt-1 whitespace-pre-wrap text-sm text-ink">{vendor.address || 'Not provided'}</p></div>
        </section>

        <div className="space-y-4">
          <section className="rounded-xl border border-hairline bg-card p-5 shadow-xs"><h2 className="text-sm font-bold text-ink">Products &amp; Services</h2>{vendor.productsServices?.length ? <ul className="mt-3 flex flex-wrap gap-2">{vendor.productsServices.map((item) => <li key={item} className="rounded-md border border-hairline bg-canvas px-2.5 py-1.5 text-xs text-ink">{item}</li>)}</ul> : <p className="mt-2 text-xs text-muted">No products or services listed.</p>}</section>
          <section className="rounded-xl border border-hairline bg-card p-5 shadow-xs"><h2 className="text-sm font-bold text-ink">Notes</h2><p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-muted">{vendor.notes || 'No notes have been added.'}</p></section>
          <section className="rounded-xl border border-accent-border bg-accent-soft/40 p-5"><div className="text-[10px] font-bold uppercase tracking-wider text-muted">Directory record</div><p className="mt-2 text-xs text-muted">Vendor records are maintained independently of project records. Project associations can be added as a separate workflow later.</p></section>
        </div>
      </div>

      {canManage && <VendorFormModal isOpen={formOpen} vendor={vendor} onClose={() => setFormOpen(false)} onSaved={loadVendor} />}
      {canManage && <ConfirmDialog isOpen={Boolean(confirmStatus)} onClose={() => setConfirmStatus('')} onConfirm={changeStatus} isLoading={isChangingStatus} title={confirmStatus === 'Inactive' ? 'Deactivate vendor?' : 'Reactivate vendor?'} message={confirmStatus === 'Inactive' ? `Deactivate ${vendor.name}? It will remain in the directory.` : `Reactivate ${vendor.name}?`} confirmText={confirmStatus === 'Inactive' ? 'Deactivate' : 'Reactivate'} type={confirmStatus === 'Inactive' ? 'danger' : 'info'} />}
    </div>
  );
}

export default VendorDetails;
