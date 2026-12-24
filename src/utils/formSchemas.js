import { z } from 'zod';
import { TASK_PRIORITIES } from '../constants/domain.js';

const projectFormBaseSchema = z.object({
  name: z.string().trim().min(1, 'Project name is required').min(2, 'Project name must be at least 2 characters').max(160),
  type: z.string().min(1, 'Project type is required'),
  location: z.string().trim().min(1, 'Project location is required').min(2, 'Location must be at least 2 characters').max(200),
  description: z.string().max(5000).optional(),
  startDate: z.string().min(1, 'Start date is required'),
  expectedCompletionDate: z.string().min(1, 'Expected completion date is required'),
  projectManager: z.string().optional(),
  admins: z.array(z.string()),
  teamMembers: z.array(z.string()),
});

export const createProjectFormSchema = ({ activeAdminIds = new Set(), activeEmployeeIds = new Set(), canAssignProjectAdmins = false } = {}) =>
  projectFormBaseSchema.superRefine((values, context) => {
    if (values.startDate && values.expectedCompletionDate && values.expectedCompletionDate < values.startDate) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Expected completion must be on or after Start Date',
        path: ['expectedCompletionDate'],
      });
    }
    if (canAssignProjectAdmins && values.projectManager && !activeAdminIds.has(values.projectManager)) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Select an active Admin as Project Manager', path: ['projectManager'] });
    }
    if (values.admins.some((id) => !activeAdminIds.has(id))) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Remove inactive or non-Admin users from assigned Admins', path: ['admins'] });
    }
    if (values.teamMembers.some((id) => !activeEmployeeIds.has(id))) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Remove inactive or non-Employee users from the project team', path: ['teamMembers'] });
    }
  });

const taskFormBaseSchema = z.object({
  projectId: z.string().min(1, 'Select a project'),
  title: z.string().trim().min(1, 'Task title is required').min(2, 'Task title must be at least 2 characters').max(180),
  description: z.string().max(5000).optional(),
  assignedTo: z.array(z.string()).min(1, 'Assign the task to at least one active project Employee'),
  priority: z.enum(TASK_PRIORITIES),
  dueDate: z.string().optional(),
});

export const createTaskFormSchema = (getEligibleEmployeeIds = () => new Set()) =>
  taskFormBaseSchema.superRefine((values, context) => {
    const eligibleEmployeeIds = getEligibleEmployeeIds();
    if (values.assignedTo.some((id) => !eligibleEmployeeIds.has(id))) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Choose only active Employees from the studio directory', path: ['assignedTo'] });
    }
  });
