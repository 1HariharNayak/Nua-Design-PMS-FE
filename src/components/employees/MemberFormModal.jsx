import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Mail, Phone, Shield, UserPlus, Briefcase, Hash, Lock } from 'lucide-react';
import { Modal } from '../common/Modal';
import { Input, PasswordInput } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { ROLES } from '../../constants/domain';
import { userService } from '../../services/userService';
import { extractApiError } from '../../services/apiClient';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { PERMISSIONS } from '../../constants/permissions';

const localToday = () => {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
};

const createMemberSchema = z.object({
  employeeId: z
    .string()
    .trim()
    .optional()
    .refine((val) => !val || /^[A-Za-z0-9-]{3,20}$/.test(val), {
      message: 'Employee ID must be 3-20 letters, numbers, or hyphens',
    }),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Enter a valid corporate email'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[a-z]/, 'Include at least one lowercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
  designation: z.string().trim().min(2, 'Designation is required').max(80),
  phone: z.string().trim().max(30).optional(),
  dateOfBirth: z.string().optional().refine((value) => !value || value <= localToday(), 'Date of birth cannot be in the future'),
  joiningDate: z.string().min(1, 'Date of joining is required').refine((value) => value <= localToday(), 'Date of joining cannot be in the future'),
  profileImage: z.string().optional().refine((value) => !value || value.startsWith('/uploads/') || /^https:\/\//i.test(value), 'Use an HTTPS image URL or /uploads/ path'),
  role: z.enum([ROLES.ADMIN, ROLES.EMPLOYEE]),
});

const editMemberSchema = z.object({
  employeeId: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9-]{3,20}$/, 'Employee ID must be 3-20 letters, numbers, or hyphens'),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  designation: z.string().trim().min(2, 'Designation is required').max(80),
  phone: z.string().trim().max(30).optional(),
  dateOfBirth: z.string().optional().refine((value) => !value || value <= localToday(), 'Date of birth cannot be in the future'),
  joiningDate: z.string().min(1, 'Date of joining is required').refine((value) => value <= localToday(), 'Date of joining cannot be in the future'),
  profileImage: z.string().optional().refine((value) => !value || value.startsWith('/uploads/') || /^https:\/\//i.test(value), 'Use an HTTPS image URL or /uploads/ path'),
  role: z.enum([ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.EMPLOYEE]),
});

const toDateInputValue = (value) => {
  if (!value) return '';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
};

export function MemberFormModal({ isOpen, onClose, member = null, onSaved }) {
  const isEditing = Boolean(member);
  const { showToast } = useToast();
  const { hasPermission } = useAuth();
  const canManageAllRoles = hasPermission(PERMISSIONS.USERS_CREATE_ADMIN);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(isEditing ? editMemberSchema : createMemberSchema),
    mode: 'onTouched',
    defaultValues: {
      employeeId: '',
      fullName: '',
      email: '',
      password: '',
      designation: '',
      phone: '',
      dateOfBirth: '',
      joiningDate: '',
      profileImage: '',
      role: ROLES.EMPLOYEE,
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setServerError('');
    if (member) {
      reset({
        employeeId: member.employeeId || '',
        fullName: member.fullName || member.name || '',
        email: member.email || '',
        password: '',
        designation: member.designation || '',
        phone: member.phone || '',
        dateOfBirth: member.dateOfBirth || '',
        joiningDate: toDateInputValue(member.joiningDate),
        profileImage: member.profileImage || '',
        role: member.role || ROLES.EMPLOYEE,
      });
    } else {
      reset({
        employeeId: '',
        fullName: '',
        email: '',
        password: '',
        designation: '',
        phone: '',
        dateOfBirth: '',
        joiningDate: localToday(),
        profileImage: '',
        role: ROLES.EMPLOYEE,
      });
    }
  }, [isOpen, member, reset]);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      if (isEditing) {
        const res = await userService.updateUser(member.id, {
          employeeId: values.employeeId,
          fullName: values.fullName,
          designation: values.designation,
          phone: values.phone || '',
          role: values.role,
          dateOfBirth: values.dateOfBirth || null,
          joiningDate: values.joiningDate || undefined,
          profileImage: values.profileImage || '',
        });
        showToast(`Updated ${res?.data?.user?.fullName || values.fullName}`);
      } else {
        const payload = {
          fullName: values.fullName,
          email: values.email,
          password: values.password,
          designation: values.designation,
          phone: values.phone || '',
          role: values.role,
          dateOfBirth: values.dateOfBirth || undefined,
          joiningDate: values.joiningDate || undefined,
          profileImage: values.profileImage || '',
        };
        if (values.employeeId?.trim()) {
          payload.employeeId = values.employeeId.trim().toUpperCase();
        }
        const res = await userService.createUser(payload);
        showToast(`Provisioned ${res?.data?.user?.fullName || values.fullName}`);
      }

      if (onSaved) await onSaved();
      onClose();
    } catch (error) {
      setServerError(extractApiError(error, 'Failed to save team member account.'));
    }
  };

  const isTargetSuperAdmin = member?.role === ROLES.SUPER_ADMIN;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit ${member.role === ROLES.EMPLOYEE ? 'Employee' : 'Team Member'} Profile` : (canManageAllRoles ? 'Add Team Member' : 'Add Employee')}
      subtitle={canManageAllRoles ? 'Manage an Employee or Admin account' : 'Create or update an Employee profile'}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-lg bg-danger-soft border border-danger-border text-danger-text text-xs"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Full Name"
              placeholder="e.g. Ananya Das"
              leftIcon={UserPlus}
              required
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <Input
              label="Employee ID"
              placeholder={isEditing ? 'NUA-010' : 'Auto (e.g. NUA-010)'}
              leftIcon={Hash}
              className="font-mono uppercase"
              error={errors.employeeId?.message}
              {...register('employeeId')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Date of Birth"
              type="date"
              error={errors.dateOfBirth?.message}
              {...register('dateOfBirth')}
            />
            <Input
              label="Date of Joining"
              type="date"
              required
              error={errors.joiningDate?.message}
              {...register('joiningDate')}
            />
          </div>

          <Input
            label="Profile Photo URL"
            type="url"
            placeholder="https://... or /uploads/..."
            error={errors.profileImage?.message}
            {...register('profileImage')}
          />

          {!isEditing && (
            <Input
              label="Corporate Email"
              type="email"
              placeholder="name@nuadesigns.local"
              leftIcon={Mail}
              required
              error={errors.email?.message}
              {...register('email')}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Designation"
              placeholder="Structural BIM Engineer"
              leftIcon={Briefcase}
              required
              error={errors.designation?.message}
              {...register('designation')}
            />
            <Input
              label="Phone Number"
              placeholder="+91-9000000010"
              leftIcon={Phone}
              error={errors.phone?.message}
              {...register('phone')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Assigned Role"
              required
              disabled={isTargetSuperAdmin}
              error={errors.role?.message}
              options={
                isTargetSuperAdmin
                  ? [{ value: ROLES.SUPER_ADMIN, label: 'Super Admin' }]
                  : canManageAllRoles
                    ? [
                        { value: ROLES.EMPLOYEE, label: 'Employee (Specialist)' },
                        { value: ROLES.ADMIN, label: 'Admin (Project PM)' },
                      ]
                    : [{ value: ROLES.EMPLOYEE, label: 'Employee (Specialist)' }]
              }
              {...register('role')}
            />

            {!isEditing ? (
              <PasswordInput
                label="Initial Password"
                placeholder="Min 8 chars, Aa1..."
                leftIcon={Lock}
                required
                error={errors.password?.message}
                {...register('password')}
              />
            ) : (
              <div className="p-2.5 rounded-lg bg-canvas border border-hairline flex items-center gap-2 text-[11px] text-muted self-end min-h-[38px]">
                <Shield className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                <span>Passwords reset only via user self-service or recovery flow.</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-divider">
            <Button type="button" variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              loadingText={isEditing ? 'Saving changes...' : 'Creating account...'}
            >
              {isEditing ? 'Save Member' : 'Create Account'}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}

export default MemberFormModal;
