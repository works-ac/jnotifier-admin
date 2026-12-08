import { useCallback, useState } from "react";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import useAppAlert from "../useAppAlert";
import { convertNoticeToJob } from "../../services/NoticeService";
import {
  ConvertNoticeToJobSchema,
  validateConvertJobFiles,
} from "../../data/schema/ConvertNoticeToJobSchema";
import { getToastNotification } from "../../helpers";

const INITIAL_FORM = {
  title: "",
  applicationStartDate: null,
  applicationEndDate: null,
  tags: [],
  shortDescription: "",
  advNo: "",
  applyLink: "",
};

function parseTags(rawTags) {
  if (typeof rawTags === "string") {
    return rawTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  if (Array.isArray(rawTags)) {
    return rawTags.map((t) => String(t).trim()).filter(Boolean);
  }
  return [];
}

function getInitialForm(noticeDetails) {
  if (!noticeDetails) return INITIAL_FORM;

  return {
    title: noticeDetails.title ?? "",
    applicationStartDate: null,
    applicationEndDate: null,
    tags: parseTags(noticeDetails.tags),
    shortDescription: noticeDetails.noticeDescription ?? "",
    advNo: "",
    applyLink: "",
  };
}

/**
 * useConvertNoticeToJob
 *
 * Manages pre-filled state, validation, and submission for converting a Notice into a Job.
 */
function useConvertNoticeToJob(noticeDetails, open, onSuccess, onClose) {
  const [form, setForm] = useState(() =>
    open ? getInitialForm(noticeDetails) : INITIAL_FORM,
  );
  const [file, setFile] = useState(null);
  const [advFile, setAdvFile] = useState(null);
  const [isMdReady, setIsMdReady] = useState(true);
  const [isAdvReady, setIsAdvReady] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showWhatsAppLinkGenDialog, setShowWhatsAppLinkGenDialog] =
    useState(false);

  const { alert, handleAlertOnClose, reset, showErrorMsg } = useAppAlert();

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleDateChange = useCallback((name, dayjsValue) => {
    setForm((prev) => ({ ...prev, [name]: dayjsValue }));
  }, []);

  const handleAddTag = useCallback((tag) => {
    const trimmed = tag.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(trimmed) ? prev.tags : [...prev.tags, trimmed],
    }));
  }, []);

  const handleRemoveTag = useCallback((tag) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  }, []);

  const handleWhatsAppLinkDialog = useCallback(() => {
    setShowWhatsAppLinkGenDialog((prev) => !prev);
  }, []);

  const resetForm = useCallback(() => {
    setForm(INITIAL_FORM);
    setFile(null);
    setAdvFile(null);
    setIsMdReady(true);
    setIsAdvReady(true);
    reset();
  }, [reset]);

  const handleSubmit = useCallback(async () => {
    if (!noticeDetails?.id) return;
    if (isSubmitting || !isMdReady || !isAdvReady) return;

    reset();
    setIsSubmitting(true);

    try {
      const payload = {
        title: form.title,
        applicationStartDate:
          form.applicationStartDate &&
          dayjs(form.applicationStartDate).isValid()
            ? dayjs(form.applicationStartDate).format("YYYY-MM-DD")
            : "",
        applicationEndDate:
          form.applicationEndDate && dayjs(form.applicationEndDate).isValid()
            ? dayjs(form.applicationEndDate).format("YYYY-MM-DD")
            : "",
        tags: form.tags.join(",").trim(),
        applyLink: form.applyLink,
        shortDescription: form.shortDescription,
        advNo: form.advNo,
      };

      const result = ConvertNoticeToJobSchema.safeParse(payload);
      if (!result.success) {
        const firstIssue =
          result.error?.issues?.[0]?.message ||
          "Please fill up the form correctly.";
        throw new Error(firstIssue);
      }

      const fileValidationError = validateConvertJobFiles(file, advFile);
      if (fileValidationError) {
        throw new Error(fileValidationError);
      }

      const formData = new FormData();
      formData.append("title", result.data.title);
      formData.append("applicationStartDate", result.data.applicationStartDate);
      formData.append("applicationEndDate", result.data.applicationEndDate);
      formData.append("tags", result.data.tags);
      formData.append("shortDescription", result.data.shortDescription);
      formData.append("advNo", result.data.advNo ?? "");
      formData.append("applyLink", result.data.applyLink);
      formData.append("status", true);

      if (file) formData.append("file", file);
      if (advFile) formData.append("advFile", advFile);

      await convertNoticeToJob(noticeDetails.id, formData);

      toast.success(
        "Notice converted to job and removed from notices!",
        getToastNotification(),
      );

      resetForm();
      await onSuccess?.();
      onClose?.();
    } catch (error) {
      const detailsMsg = error?.response?.data?.error?.details?.[0];
      if (detailsMsg) {
        showErrorMsg({ message: detailsMsg });
      } else {
        showErrorMsg(error);
      }
    } finally {
      setIsSubmitting(false);
    }
  }, [
    noticeDetails,
    isSubmitting,
    isMdReady,
    isAdvReady,
    form,
    file,
    advFile,
    reset,
    resetForm,
    onSuccess,
    onClose,
    showErrorMsg,
  ]);

  return {
    form,
    setForm,
    file,
    advFile,
    isMdReady,
    isAdvReady,
    setFile,
    setAdvFile,
    setIsMdReady,
    setIsAdvReady,
    isSubmitting,
    alert,
    handleAlertOnClose,
    showWhatsAppLinkGenDialog,
    handleWhatsAppLinkDialog,
    handleChange,
    handleDateChange,
    handleAddTag,
    handleRemoveTag,
    handleSubmit,
    resetForm,
  };
}

export default useConvertNoticeToJob;
