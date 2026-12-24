import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createProjectFormSchema, createTaskFormSchema } from '../src/utils/formSchemas.js';
import { applyApiFieldErrors, getSafeFormErrorMessage } from '../src/utils/formErrors.js';

const activeAdminIds = new Set(['admin-active']);
const activeEmployeeIds = new Set(['employee-active']);
const validProject = {
  name: 'Riverside House',
  type: 'Residence',
  location: 'Bhubaneswar',
  description: '',
  startDate: '2026-12-20',
  expectedCompletionDate: '2027-12-20',
  projectManager: 'admin-active',
  admins: [],
  teamMembers: [],
};

describe('Project and Task form validation', () => {
  it('flags required fields on empty Project submission', () => {
    const result = createProjectFormSchema({ activeAdminIds, activeEmployeeIds, canAssignProjectAdmins: true }).safeParse({
      name: '', type: '', location: '', description: '', startDate: '', expectedCompletionDate: '', projectManager: '', admins: [], teamMembers: [],
    });
    assert.equal(result.success, false);
    const issues = result.error.issues;
    for (const field of ['name', 'type', 'location', 'startDate', 'expectedCompletionDate', 'projectManager']) {
      assert.ok(issues.some((issue) => issue.path[0] === field), `Expected required-field error for ${field}`);
    }
    assert.equal(issues.find((issue) => issue.path[0] === 'name').message, 'Project name is required');
  });

  it('rejects invalid date ranges and clears the error when corrected', () => {
    const schema = createProjectFormSchema({ activeAdminIds, activeEmployeeIds, canAssignProjectAdmins: true });
    const invalid = schema.safeParse({ ...validProject, expectedCompletionDate: '2026-12-19' });
    assert.equal(invalid.success, false);
    assert.ok(invalid.error.issues.some((issue) => issue.path[0] === 'expectedCompletionDate'));
    assert.equal(schema.safeParse({ ...validProject, expectedCompletionDate: '2027-01-01' }).success, true);
  });

  it('requires a Project Manager and rejects an inactive Admin selection', () => {
    const schema = createProjectFormSchema({ activeAdminIds, activeEmployeeIds, canAssignProjectAdmins: true });
    const missing = schema.safeParse({ ...validProject, projectManager: '' });
    assert.ok(missing.error.issues.some((issue) => issue.path[0] === 'projectManager'));
    const inactive = schema.safeParse({ ...validProject, projectManager: 'admin-inactive' });
    assert.ok(inactive.error.issues.some((issue) => issue.path[0] === 'projectManager' && issue.message.includes('active Admin')));
  });

  it('rejects ineligible Employee assignments and accepts active project team members', () => {
    const schema = createProjectFormSchema({ activeAdminIds, activeEmployeeIds, canAssignProjectAdmins: true });
    const invalid = schema.safeParse({ ...validProject, teamMembers: ['employee-inactive'] });
    assert.ok(invalid.error.issues.some((issue) => issue.path[0] === 'teamMembers'));
    assert.equal(schema.safeParse({ ...validProject, teamMembers: ['employee-active'] }).success, true);
  });

  it('validates task assignees against active Employees on the selected project', () => {
    const eligible = new Set(['employee-active']);
    const schema = createTaskFormSchema(() => eligible);
    const validTask = { projectId: 'project-1', title: 'Prepare drawings', description: '', assignedTo: ['employee-active'], priority: 'Medium', dueDate: '' };
    assert.equal(schema.safeParse({ ...validTask, title: '', assignedTo: [] }).success, false);
    assert.ok(schema.safeParse({ ...validTask, assignedTo: ['employee-inactive'] }).error.issues.some((issue) => issue.path[0] === 'assignedTo'));
    assert.equal(schema.safeParse(validTask).success, true);
  });

  it('maps backend field errors and sanitizes general server failures', () => {
    const errors = {};
    const result = applyApiFieldErrors({ response: { status: 422, data: { errors: [
      { field: 'expectedCompletionDate', message: 'Expected date must follow start date' },
      { field: 'assignedTo.0', message: 'Choose a project Employee' },
    ] } } }, ['expectedCompletionDate', 'assignedTo'], (field, value) => { errors[field] = value.message; });
    assert.equal(result.mappedCount, 2);
    assert.equal(errors.assignedTo, 'Choose a project Employee');

    const technicalFieldError = {};
    applyApiFieldErrors({ response: { status: 422, data: { errors: [{ field: 'title', message: 'CastError stack trace' }] } } }, ['title'], (field, value) => { technicalFieldError[field] = value.message; });
    assert.equal(technicalFieldError.title, 'This value is invalid. Review it and try again.');

    const safeMessage = getSafeFormErrorMessage({ response: { status: 500, data: { message: 'MongoServerError: private stack trace' } } });
    assert.equal(safeMessage, 'The server could not complete this request. Please try again shortly.');
    assert.equal(getSafeFormErrorMessage({ response: { status: 503 } }).includes('server'), true);
  });
});
