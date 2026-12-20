import z from "zod";
import dayjs from "dayjs";
import { AppVariables } from "../../app/AppVariables";

export const MAX_MARKDOWN_SIZE_MB = 5;
export const MAX_PDF_SIZE_MB = 50;

export const ConvertNoticeToJobSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Job application title is required")
      .max(100, "Job application title is too long"),
    applicationStartDate: z
      .string()
      .min(1, "Application start date is required")
      .refine(
        (val) => dayjs(val, "YYYY-MM-DD", true).isValid(),
        "Invalid application start date",
      )
      .refine((val) => {
        const start = dayjs(val, "YYYY-MM-DD", true);
        const today = dayjs();
        const pastCurrentDate = dayjs().subtract(
          AppVariables.JOB_START_DATE_MAX_PAST_DAYS,
          "day",
        );
        return !(start.isBefore(today, "day") && start.isBefore(pastCurrentDate, "day"));
      }, `You're not allowed to create jobs with application start date older than ${AppVariables.JOB_START_DATE_MAX_PAST_DAYS} days from today.`),
    applicationEndDate: z
      .string()
      .min(1, "Application end date is required")
      .refine(
        (val) => dayjs(val, "YYYY-MM-DD", true).isValid(),
        "Invalid application end date",
      ),
    tags: z.string().trim().min(1, "At least one job tag is required"),
    shortDescription: z
      .string()
      .trim()
      .min(1, "Short description is required")
      .max(700, "Short description is too long"),
    advNo: z
      .string()
      .trim()
      .max(100, "Advertisement number is too long")
      .optional(),
    applyLink: z
      .string()
      .trim()
      .min(1, "Apply link is required")
      .max(250, "Apply link cannot exceed 250 characters")
      .refine((val) => {
        try {
          const url = new URL(val);
          return url.protocol === "http:" || url.protocol === "https:";
        } catch {
          return false;
        }
      }, "Please enter a valid Apply Link URL (e.g. https://...)"),
  })
  .refine(
    (data) => {
      const start = dayjs(data.applicationStartDate, "YYYY-MM-DD", true);
      const end = dayjs(data.applicationEndDate, "YYYY-MM-DD", true);
      if (!start.isValid() || !end.isValid()) return true;
      return !end.isBefore(start, "day");
    },
    {
      message: "Application end date cannot be before the application start date.",
      path: ["applicationEndDate"],
    },
  );

export function validateConvertJobFiles(file, advFile) {
  if (file) {
    const isMd =
      file.name?.toLowerCase().endsWith(".md") || file.type === "text/markdown";
    if (!isMd) {
      return "Only .md (Markdown) files are accepted.";
    }
    if (file.size > MAX_MARKDOWN_SIZE_MB * 1024 * 1024) {
      return `Markdown file size cannot exceed ${MAX_MARKDOWN_SIZE_MB} MB.`;
    }
  }

  if (advFile) {
    const isPdf =
      fileExtensionMatchesPdf(advFile) || advFile.type === "application/pdf";
    if (!isPdf) {
      return "Only PDF files are accepted.";
    }
    if (advFile.size > MAX_PDF_SIZE_MB * 1024 * 1024) {
      return `PDF file size cannot exceed ${MAX_PDF_SIZE_MB} MB.`;
    }
  }

  return null;
}

function fileExtensionMatchesPdf(file) {
  return Boolean(file?.name?.toLowerCase().endsWith(".pdf"));
}
