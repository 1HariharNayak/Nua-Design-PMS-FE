const ERROR_FIELD_ALIASES = Object.freeze({ project: 'projectId' });

const normalizeField = (field, allowedFields) => {
  const normalized = String(field || '')
    .replace(/\[\d+\]/g, '')
    .replace(/\.\d+(?=\.|$)/g, '')
    .split('.')[0];
  const aliased = ERROR_FIELD_ALIASES[normalized] || normalized;
  return allowedFields.includes(aliased) ? aliased : null;
};

const isSafeApiMessage = (message) => {
  if (typeof message !== 'string' || !message.trim() || message.length > 220) return false;
  return !/(?:\bstack\b|\btrace\b|\bexception\b|\bmongoose\b|\bmongodb\b|\bmongoservererror\b|\bcast error\b|\bvalidationerror\b|\bduplicate key\b|\be11000\b|\bnode_modules\b|\bat\s+\w+\s*\()/i.test(message);
};

export const applyApiFieldErrors = (error, allowedFields, setError) => {
  const errors = error?.response?.data?.errors;
  let mappedCount = 0;
  const fieldNames = [];

  if (Array.isArray(errors)) {
    errors.forEach((entry) => {
      const field = normalizeField(entry?.field || entry?.path || entry?.param, allowedFields);
      if (!field || !entry?.message) return;
      const message = String(entry.message);
      setError(field, {
        type: 'server',
        message: isSafeApiMessage(message) ? message : 'This value is invalid. Review it and try again.',
      });
      mappedCount += 1;
      if (!fieldNames.includes(field)) fieldNames.push(field);
    });
  }

  return { mappedCount, errorCount: Array.isArray(errors) ? errors.length : 0, fieldNames };
};

export const getSafeFormErrorMessage = (error, fallback = 'We could not save your changes. Please try again.') => {
  const status = error?.response?.status;
  if (!error?.response) return 'Could not connect to the server. Check your connection and try again.';
  if (status === 401) return 'Your session may have expired. Sign in again and retry.';
  if (status === 403) return 'You do not have permission to make this change.';
  if (status === 404) return 'The requested record could not be found. Refresh and try again.';
  if (status === 409 && isSafeApiMessage(error?.response?.data?.message)) return error.response.data.message;
  if (status === 422) return 'Please review the highlighted fields and try again.';
  if (status === 429) return 'Too many requests. Wait a moment, then try again.';
  if (status >= 500) return 'The server could not complete this request. Please try again shortly.';

  const apiMessage = error?.response?.data?.message;
  return isSafeApiMessage(apiMessage) ? apiMessage : fallback;
};

export const focusFirstFormError = (formElement, fieldName, setFocus) => {
  if (['teamMembers', 'assignedTo', 'admins'].includes(fieldName)) {
    const fieldset = formElement?.querySelector(`[data-field="${fieldName}"]`);
    const firstChoice = fieldset?.querySelector('input:not(:disabled)');
    firstChoice?.focus();
    firstChoice?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }

  setFocus(fieldName);
  const activeField = formElement?.querySelector(`[name="${fieldName}"]`);
  activeField?.scrollIntoView({ block: 'center', behavior: 'smooth' });
};
