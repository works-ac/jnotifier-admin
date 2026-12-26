import { useCallback, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { AppVariables } from "../../app/AppVariables";
import { getToastNotification } from "../../helpers";
import { parseBulkFreelanceJobExcel } from "../../helpers/excelParser";
import {
  bulkCreateFreelanceJobs,
  downloadBulkFreelanceTemplate,
} from "../../services/FreelanceJobService";
import useCaptcha from "../useCaptcha";

export const MAX_BULK_FREELANCE_JOBS = 25;
export const MAX_EXCEL_SIZE_MB_CAP = 6;
export const MAX_EXCEL_SIZE_MB = Math.min(
  MAX_EXCEL_SIZE_MB_CAP,
  AppVariables.BULK_FREELANCE_EXCEL_MAX_SIZE_MB,
);

function useBulkFreelanceJobCreationModal({ onClose, onSuccess }) {
  const fileInputRef = useRef(null);
  const { captchaId } = useSelector((state) => state.captcha);
  const { reloadCaptcha } = useCaptcha();

  const [activeStep, setActiveStep] = useState(0);
  const [rows, setRows] = useState([]);
  const [skippedUploadedCount, setSkippedUploadedCount] = useState(0);
  const [fileName, setFileName] = useState("");
  const [mdFiles, setMdFiles] = useState([]);
  const [fileMappings, setFileMappings] = useState({});
  const [captcha, setCaptcha] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [editingRow, setEditingRow] = useState(null);

  const validRows = useMemo(() => rows.filter((r) => r.isValid), [rows]);
  const validCount = validRows.length;
  const invalidCount = useMemo(
    () => rows.filter((r) => !r.isValid).length,
    [rows],
  );

  const allJobsMapped = useMemo(() => {
    if (validCount === 0) return false;
    return validRows.every((r) => {
      const mappedName = fileMappings[r.id];
      return Boolean(mappedName) && mdFiles.some((f) => f.name === mappedName);
    });
  }, [validCount, validRows, fileMappings, mdFiles]);

  const handleMdFilesChange = useCallback((files) => {
    const incoming = Array.isArray(files) ? files : files ? [files] : [];
    if (incoming.length === 0) return;

    setAlert(null);
    setMdFiles((prev) => {
      const mergedMap = new Map();
      prev.forEach((f) => mergedMap.set(f.name, f));
      incoming.forEach((f) => mergedMap.set(f.name, f));
      return Array.from(mergedMap.values());
    });
  }, []);

  const handleRemoveMdFile = useCallback((targetFileName) => {
    setMdFiles((prev) => prev.filter((f) => f.name !== targetFileName));
    setFileMappings((prev) => {
      const updated = { ...prev };
      Object.keys(updated).forEach((jobId) => {
        if (updated[jobId] === targetFileName) {
          delete updated[jobId];
        }
      });
      return updated;
    });
  }, []);

  const handleMapFile = useCallback((jobId, selectedFileName) => {
    setFileMappings((prev) => ({
      ...prev,
      [jobId]: selectedFileName,
    }));
  }, []);

  const handleReset = useCallback(() => {
    setActiveStep(0);
    setRows([]);
    setSkippedUploadedCount(0);
    setFileName("");
    setMdFiles([]);
    setFileMappings({});
    setCaptcha("");
    setAlert(null);
    setEditingRow(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const handleModalClose = useCallback(() => {
    if (isSubmitting) return;
    handleReset();
    onClose();
  }, [isSubmitting, handleReset, onClose]);

  const handleDownloadTemplate = useCallback(async () => {
    try {
      setIsDownloading(true);
      const response = await downloadBulkFreelanceTemplate();
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = globalThis.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        "bulk-freelance-job-creation-template-v2.xlsx",
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      globalThis.URL.revokeObjectURL(url);
    } catch {
      setAlert({
        type: "error",
        message: "Failed to download the Excel template. Please try again.",
      });
    } finally {
      setIsDownloading(false);
    }
  }, []);

  const handleExcelFileChange = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith(".xlsx") && !lowerName.endsWith(".xls")) {
      setRows([]);
      setFileName("");
      setAlert({
        type: "error",
        message: "Only Excel files (.xlsx, .xls) are allowed.",
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const maxBytes = MAX_EXCEL_SIZE_MB * 1024 * 1024;
    if (file.size > maxBytes) {
      setRows([]);
      setFileName("");
      setAlert({
        type: "error",
        message: `Excel file size cannot exceed ${MAX_EXCEL_SIZE_MB} MB.`,
      });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setAlert(null);
    setIsParsing(true);
    try {
      const { rows: parsed, skippedUploadedCount: skipped } =
        await parseBulkFreelanceJobExcel(file);
      setRows(parsed);
      setSkippedUploadedCount(skipped);
      setFileName(file.name);
      setMdFiles([]);
      setFileMappings({});
      if (parsed.some((r) => !r.isValid)) {
        setAlert({
          type: "warning",
          message:
            "Some rows have validation errors. Please fix or delete them before proceeding.",
        });
      }
    } catch (err) {
      setRows([]);
      setFileName("");
      setAlert({
        type: "error",
        message: err?.message || "Failed to parse Excel file.",
      });
    } finally {
      setIsParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, []);

  const handleDeleteRow = useCallback((rowId) => {
    setRows((prev) => prev.filter((r) => r.id !== rowId));
    setFileMappings((prev) => {
      const updated = { ...prev };
      delete updated[rowId];
      return updated;
    });
  }, []);

  const handleSaveEditedRow = useCallback((updatedRow) => {
    setRows((prev) =>
      prev.map((r) => (r.id === updatedRow.id ? updatedRow : r)),
    );
    setEditingRow(null);
  }, []);

  const handleNextStep = useCallback(() => {
    if (activeStep === 0) {
      if (validCount === 0) {
        setAlert({
          type: "error",
          message: "Please upload an Excel file with at least 1 valid job.",
        });
        return;
      }
      if (invalidCount > 0) {
        setAlert({
          type: "error",
          message:
            "Please fix or remove all invalid rows before proceeding to Step 2.",
        });
        return;
      }
      setAlert(null);
      setActiveStep(1);
      return;
    }

    if (activeStep === 1) {
      if (mdFiles.length < validCount) {
        setAlert({
          type: "error",
          message: `Please upload at least ${validCount} Markdown (.md) JD file(s).`,
        });
        return;
      }
      setAlert(null);
      setActiveStep(2);
      return;
    }

    if (activeStep === 2) {
      if (!allJobsMapped) {
        setAlert({
          type: "error",
          message: "Please map a Markdown (.md) file to every job.",
        });
        return;
      }
      setAlert(null);
      setActiveStep(3);
    }
  }, [activeStep, validCount, invalidCount, mdFiles.length, allJobsMapped]);

  const handleSubmit = useCallback(async () => {
    if (!allJobsMapped) {
      setAlert({
        type: "error",
        message: "Please map a Markdown (.md) file to every job.",
      });
      return;
    }
    if (!captchaId || !captcha.trim()) {
      setAlert({
        type: "error",
        message: "Please enter the captcha code.",
      });
      return;
    }

    setIsSubmitting(true);
    setAlert(null);

    try {
      const payload = {
        freelanceJobs: validRows.map((r) => ({
          title: r.title.trim(),
          tags: r.tags?.trim() || "",
        })),
        captchaId,
        captcha: captcha.trim(),
      };

      const orderedFiles = validRows.map((r) =>
        mdFiles.find((f) => f.name === fileMappings[r.id]),
      );
      const formData = new FormData();
      formData.append(
        "data",
        new Blob([JSON.stringify(payload)], { type: "application/json" }),
      );
      orderedFiles.forEach((file) => {
        formData.append("files", file);
      });

      const res = await bulkCreateFreelanceJobs(formData);
      toast.success(
        res?.data?.data?.message ||
          `${validCount} freelance job(s) created successfully!`,
        getToastNotification({ position: "top-right" }),
      );
      handleReset();
      onSuccess?.();
      onClose?.();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Bulk freelance job creation failed. Please try again.";
      setAlert({ type: "error", message: msg });
      setCaptcha("");
      reloadCaptcha?.();
    } finally {
      setIsSubmitting(false);
    }
  }, [
    allJobsMapped,
    captchaId,
    captcha,
    validRows,
    mdFiles,
    fileMappings,
    validCount,
    handleReset,
    onSuccess,
    onClose,
    reloadCaptcha,
  ]);

  return {
    fileInputRef,
    activeStep,
    setActiveStep,
    rows,
    validRows,
    validCount,
    invalidCount,
    skippedUploadedCount,
    fileName,
    mdFiles,
    fileMappings,
    allJobsMapped,
    handleMdFilesChange,
    handleRemoveMdFile,
    handleMapFile,
    captcha,
    setCaptcha,
    isParsing,
    isSubmitting,
    isDownloading,
    alert,
    setAlert,
    editingRow,
    setEditingRow,
    handleModalClose,
    handleDownloadTemplate,
    handleExcelFileChange,
    handleDeleteRow,
    handleSaveEditedRow,
    handleNextStep,
    handleSubmit,
  };
}

export default useBulkFreelanceJobCreationModal;
