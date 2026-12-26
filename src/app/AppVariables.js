const parsedJobStartDateMaxPastDays = Number.parseInt(
  import.meta.env.VITE_JOB_START_DATE_MAX_PAST_DAYS,
  10,
);

const parsedBulkFreelanceExcelMaxSizeMb = Number.parseInt(
  import.meta.env.VITE_BULK_FREELANCE_EXCEL_MAX_SIZE_MB,
  10,
);

export const AppVariables = Object.freeze({
  WHATSAPP_CHANNEL_LINK: import.meta.env.VITE_WHATSAPP_CHANNEL_LINK,
  TELEGRAM_CHANNEL_LINK: import.meta.env.VITE_TELEGRAM_CHANNEL_LINK,
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  JOB_START_DATE_MAX_PAST_DAYS:
    Number.isFinite(parsedJobStartDateMaxPastDays) &&
    parsedJobStartDateMaxPastDays >= 0
      ? parsedJobStartDateMaxPastDays
      : 10,
  BULK_FREELANCE_EXCEL_MAX_SIZE_MB:
    Number.isFinite(parsedBulkFreelanceExcelMaxSizeMb) &&
    parsedBulkFreelanceExcelMaxSizeMb > 0
      ? Math.min(6, parsedBulkFreelanceExcelMaxSizeMb)
      : 5,
});
