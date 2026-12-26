import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { Button } from '../common/Button';
import { Input, Textarea } from '../common/Input';
import { Modal } from '../common/Modal';
import { Select } from '../common/Select';
import { VENDOR_CATEGORIES } from '../../constants/vendors';
import { useToast } from '../../context/ToastContext';
import { extractApiError } from '../../services/apiClient';
import { vendorService } from '../../services/vendorService';

const blankVendor = () => ({
  name: '', category: '', subcategory: '', contactPerson: '', mobile: '', whatsapp: '', email: '',
  address: '', city: '', state: '', pinCode: '', productsServices: '', notes: '',
});

const toFormValues = (vendor) => vendor ? ({
  name: vendor.name || '', category: vendor.category || '', subcategory: vendor.subcategory || '',
  contactPerson: vendor.contactPerson || '', mobile: vendor.mobile || '', whatsapp: vendor.whatsapp || '',
  email: vendor.email || '', address: vendor.address || '', city: vendor.city || '', state: vendor.state || '',
  pinCode: vendor.pinCode || '', productsServices: (vendor.productsServices || []).join('\n'), notes: vendor.notes || '',
}) : blankVendor();

export function VendorFormModal({ isOpen, vendor = null, onClose, onSaved }) {
  const { showToast } = useToast();
  const [values, setValues] = useState(blankVendor);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setValues(toFormValues(vendor));
    setErrors({});
  }, [isOpen, vendor]);

  const updateField = (field) => (event) => {
    const value = event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (values.name.trim().length < 2) nextErrors.name = 'Enter a vendor or shop name.';
    if (!values.category) nextErrors.category = 'Select a vendor category.';
    if (!/^[+0-9()\s-]{7,24}$/.test(values.mobile.trim())) nextErrors.mobile = 'Enter a valid mobile number.';
    if (!values.city.trim()) nextErrors.city = 'Enter the vendor city.';
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) nextErrors.email = 'Enter a valid email address.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      ...values,
      name: values.name.trim(),
      mobile: values.mobile.trim(),
      whatsapp: values.whatsapp.trim(),
      email: values.email.trim(),
      productsServices: values.productsServices.split('\n').map((item) => item.trim()).filter(Boolean),
    };
    delete payload.productsServicesText;
    setIsSaving(true);
    try {
      if (vendor) await vendorService.update(vendor.id || vendor._id, payload);
      else await vendorService.create(payload);
      showToast(vendor ? 'Vendor details updated' : 'Vendor added to directory', 'success');
      await onSaved?.();
      onClose();
    } catch (error) {
      showToast(extractApiError(error, 'Could not save vendor details.'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSaving ? () => {} : onClose}
      title={vendor ? 'Edit Vendor' : 'Add Vendor'}
      subtitle="Keep supplier contact details available to the NUA-PM team."
      maxWidth="max-w-3xl"
      closeOnBackdrop={!isSaving}
      footer={(
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={isSaving}>Cancel</Button>
          <Button variant="primary" size="sm" isLoading={isSaving} loadingText="Saving..." onClick={() => document.getElementById('vendor-directory-form')?.requestSubmit()}>
            {vendor ? 'Save Changes' : 'Add Vendor'}
          </Button>
        </>
      )}
    >
      <form id="vendor-directory-form" onSubmit={submit} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Vendor / Shop Name" required value={values.name} onChange={updateField('name')} error={errors.name} leftIcon={Building2} autoComplete="organization" />
          <Select label="Category" required value={values.category} onChange={updateField('category')} error={errors.category} placeholder="Select vendor category" options={VENDOR_CATEGORIES} />
          <Input label="Subcategory" value={values.subcategory} onChange={updateField('subcategory')} placeholder="e.g. ready-mix concrete" />
          <Input label="Contact Person" value={values.contactPerson} onChange={updateField('contactPerson')} autoComplete="name" />
          <Input label="Mobile Number" required type="tel" value={values.mobile} onChange={updateField('mobile')} error={errors.mobile} autoComplete="tel" />
          <Input label="WhatsApp Number" type="tel" value={values.whatsapp} onChange={updateField('whatsapp')} autoComplete="tel" />
          <Input label="Email" type="email" value={values.email} onChange={updateField('email')} error={errors.email} autoComplete="email" />
          <Input label="City" required value={values.city} onChange={updateField('city')} error={errors.city} autoComplete="address-level2" />
          <Input label="State" value={values.state} onChange={updateField('state')} autoComplete="address-level1" />
          <Input label="PIN Code" value={values.pinCode} onChange={updateField('pinCode')} autoComplete="postal-code" />
        </div>
        <Textarea label="Full Address" rows={2} value={values.address} onChange={updateField('address')} autoComplete="street-address" />
        <Textarea label="Products / Services Supplied" rows={3} hint="Add one product or service per line." value={values.productsServices} onChange={updateField('productsServices')} />
        <Textarea label="Notes" rows={3} value={values.notes} onChange={updateField('notes')} />
      </form>
    </Modal>
  );
}

export default VendorFormModal;
