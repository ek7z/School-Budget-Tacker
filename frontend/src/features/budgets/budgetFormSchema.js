import { z } from 'zod';

export const budgetHeaderSchema = z.object({
  school_name: z.string().min(1, 'School name is required.'),
  school_year: z.string().min(1, 'School year is required.'),
  avg_gain_per_capita: z.coerce.number().nonnegative('Average gain must be zero or higher.'),
  total_enrollment: z.coerce.number().int('Enrollment must be a whole number.').positive('Enrollment is required.'),
  months_count: z.coerce.number().int().positive(),
  prepared_by_name: z.string().optional(),
  recommending_approval_name: z.string().optional(),
  approved_by_name: z.string().optional(),
  notes: z.string().optional(),
  status: z.string().optional()
});
