import z from "zod";

export const FREELANCE_TITLE_REGEX = /^[A-Za-z0-9/(),&.\s-]+$/;
export const FREELANCE_TAGS_REGEX = /^[A-Za-z0-9\s,/-]+$/;

export const FreelanceJobSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Job title is required.")
    .max(100, "Job title cannot exceed 100 characters.")
    .regex(
      FREELANCE_TITLE_REGEX,
      "Job title can only contain letters, numbers, spaces, and / ( ) , & . - characters.",
    ),
  description: z
    .string()
    .trim()
    .min(1, "Job description is required.")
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
