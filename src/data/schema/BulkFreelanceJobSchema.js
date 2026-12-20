import z from "zod";
import {
  FREELANCE_TAGS_REGEX,
  FREELANCE_TITLE_REGEX,
} from "./FreelanceJobSchema";

export const BulkFreelanceJobRowSchema = z.object({
  title: z
    .string({ required_error: "Job title is required." })
    .trim()
    .min(5, "Job title must be at least 5 characters long.")
    .max(100, "Job title cannot exceed 100 characters.")
    .regex(
      FREELANCE_TITLE_REGEX,
      "Job title can only contain letters, numbers, spaces, and / ( ) , & - characters.",
    ),
  description: z
    .string({ required_error: "Job description is required." })
    .trim()
    .min(10, "Job description must be at least 10 characters long.")
    .max(2000, "Job description cannot exceed 2000 characters."),
  tags: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || FREELANCE_TAGS_REGEX.test(val),
      "Invalid tags. Only numbers, alphabets, spaces, dash (-), and forward slash (/) are allowed.",
    ),
});

/**
 * Validates a single parsed bulk freelance job row.
 * Returns { isValid: boolean, errors: { [fieldName]: string } }.
 */
export function validateBulkFreelanceJobRow(row) {
  const result = BulkFreelanceJobRowSchema.safeParse(row);
  if (result.success) {
    return { isValid: true, errors: {} };
  }

  const errors = {};
  result.error.issues.forEach((issue) => {
    const field = issue.path[0] || "_global";
    if (!errors[field]) {
      errors[field] = issue.message;
    }
  });

  return { isValid: false, errors };
}
