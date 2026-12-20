import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  IconButton,
  Paper,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import {
  CheckCircle,
  CloudDownload,
  CloudUpload,
  Delete,
  Edit,
  Error as ErrorIcon,
  InsertDriveFile,
  Sell,
  TableChart,
} from "@mui/icons-material";
import PropTypes from "prop-types";
import {
  MaterialReactTable,
  useMaterialReactTable,
} from "material-react-table";
import { toast } from "react-toastify";
import AppDialogTitle from "../core/AppDialogTitle";
import AppAlert from "../AppAlert";
import useAppCss from "../../hooks/useAppCss";
import EditBulkFreelanceJobRowModal from "./EditBulkFreelanceJobRowModal";
import { parseBulkFreelanceJobExcel } from "../../helpers/excelParser";
import {
  bulkCreateFreelanceJobs,
  downloadBulkFreelanceTemplate,
} from "../../services/FreelanceJobService";
import { getToastNotification } from "../../helpers";

const MAX_BULK_FREELANCE_JOBS = 25;

function BulkFreelanceJobCreationModal({ open, onClose, onSuccess }) {
  const theme = useTheme();
  const { GlobalTableCss } = useAppCss();
  const fileInputRef = useRef(null);

  const [rows, setRows] = useState([]);
  const [skippedUploadedCount, setSkippedUploadedCount] = useState(0);
  const [fileName, setFileName] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [editingRow, setEditingRow] = useState(null);

  const validCount = useMemo(
    () => rows.filter((r) => r.isValid).length,
    [rows],
  );
  const invalidCount = useMemo(
    () => rows.filter((r) => !r.isValid).length,
    [rows],
  );

  const handleDownloadTemplate = async () => {
    try {
      setIsDownloading(true);
      const response = await downloadBulkFreelanceTemplate();
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = globalThis.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "bulk-freelance-job-creation-template.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      globalThis.URL.revokeObjectURL(url);
    } catch {
      setAlert({
        type: "error",
        message: "Failed to download template. Please try again.",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (
      !file.name.endsWith(".xlsx") &&
      !file.name.endsWith(".xls") &&
      !file.type.includes("spreadsheet")
    ) {
      setAlert({
        type: "error",
        message: "Please upload a valid Excel file (.xlsx).",
      });
      return;
    }

    try {
      setIsParsing(true);
      setAlert(null);
      const { rows: parsedRows, skippedUploadedCount: skipped } =
        await parseBulkFreelanceJobExcel(file);
      setRows(parsedRows);
      setSkippedUploadedCount(skipped);
      setFileName(file.name);
    } catch (err) {
      setAlert({
        type: "error",
        message: err.message || "Failed to parse the Excel file.",
      });
      setRows([]);
      setSkippedUploadedCount(0);
      setFileName("");
    } finally {
      setIsParsing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleUpdateRow = useCallback((updatedRow) => {
    setRows((prev) =>
      prev.map((r) => (r.id === updatedRow.id ? updatedRow : r)),
    );
  }, []);

  const handleDeleteRow = useCallback((rowId) => {
    setRows((prev) => prev.filter((r) => r.id !== rowId));
  }, []);

  const handleReset = () => {
    setRows([]);
    setSkippedUploadedCount(0);
    setFileName("");
    setAlert(null);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    handleReset();
    onClose();
  };

  const handleSubmit = async () => {
    if (rows.length === 0) {
      setAlert({
        type: "error",
        message: "No freelance jobs to submit.",
      });
      return;
    }

    if (rows.length > MAX_BULK_FREELANCE_JOBS) {
      setAlert({
        type: "error",
        message: `You can create at most ${MAX_BULK_FREELANCE_JOBS} freelance jobs at a time.`,
      });
      return;
    }

    if (invalidCount > 0) {
      setAlert({
        type: "error",
        message:
          "Please fix all validation errors in the preview before submitting.",
      });
      return;
    }

    setIsSubmitting(true);
    setAlert(null);

    try {
      const payload = rows.map((r) => ({
        title: r.title,
        description: r.description,
        tags: r.tags || "",
      }));

      await bulkCreateFreelanceJobs(payload);

      toast.success(
        `Successfully created ${rows.length} freelance job${rows.length !== 1 ? "s" : ""}!`,
        getToastNotification(),
      );
      handleReset();
      await onSuccess?.();
      onClose();
    } catch (err) {
      const msg =
        err?.response?.data?.error?.message ||
        err?.message ||
        "Failed to create freelance jobs. Please review errors and try again.";
      setAlert({
        type: "error",
        message: msg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: "rowNumber",
        header: "#",
        size: 60,
        Cell: ({ cell }) => (
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {cell.getValue()}
          </Typography>
        ),
      },
      {
        accessorKey: "isValid",
        header: "Validation",
        size: 110,
        Cell: ({ row }) => {
          const isValid = row.original.isValid;
          const errors = row.original.errors || {};
          const errorList = Object.values(errors)
            .map((msg) => `• ${msg}`)
            .join("\n");

          if (isValid) {
            return (
              <Chip
                label="Valid"
                color="success"
                size="small"
                variant="outlined"
                icon={<CheckCircle fontSize="small" />}
              />
            );
          }

          return (
            <Tooltip
              title={
                <Box sx={{ whiteSpace: "pre-line", p: 0.5 }}>
                  <Typography variant="caption" sx={{ fontWeight: 700 }}>
                    Errors:
                  </Typography>
                  <Typography variant="caption" component="div">
                    {errorList}
                  </Typography>
                </Box>
              }
              arrow
            >
              <Chip
                label="Errors"
                color="error"
                size="small"
                variant="outlined"
                icon={<ErrorIcon fontSize="small" />}
                sx={{ cursor: "pointer" }}
              />
            </Tooltip>
          );
        },
      },
      {
        accessorKey: "title",
        header: "Job Title",
        Cell: ({ row, cell }) => {
          const hasError = Boolean(row.original.errors?.title);
          return (
            <Tooltip
              title={hasError ? row.original.errors.title : ""}
              arrow
              disableHoverListener={!hasError}
            >
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: hasError ? "error.main" : "inherit",
                }}
              >
                {cell.getValue() || "Missing"}
              </Typography>
            </Tooltip>
          );
        },
      },
      {
        accessorKey: "tags",
        header: "Job Tags",
        size: 200,
        Cell: ({ row, cell }) => {
          const val = cell.getValue() || "";
          const hasError = Boolean(row.original.errors?.tags);
          if (!val) {
            return (
              <Typography variant="caption" color="text.secondary">
                —
              </Typography>
            );
          }
          return (
            <Tooltip
              title={hasError ? row.original.errors.tags : ""}
              arrow
              disableHoverListener={!hasError}
            >
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                {val
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
                  .map((t) => (
                    <Chip
                      key={t}
                      label={t}
                      size="small"
                      color={hasError ? "error" : "default"}
                      sx={{ fontSize: "0.75rem" }}
                      icon={
                        <Sell
                          fontSize="inherit"
                          color={hasError ? "error" : "success"}
                        />
                      }
                    />
                  ))}
              </Box>
            </Tooltip>
          );
        },
      },
      {
        accessorKey: "description",
        header: "Job Description",
        size: 280,
        Cell: ({ row, cell }) => {
          const val = cell.getValue() || "";
          const hasError = Boolean(row.original.errors?.description);
          const preview =
            val.length > 90 ? `${val.slice(0, 90).trim()}…` : val;

          return (
            <Tooltip
              title={
                hasError
                  ? row.original.errors.description
                  : val || "Missing description"
              }
              arrow
            >
              <Typography
                variant="body2"
                sx={{
                  color: hasError ? "error.main" : "text.secondary",
                  whiteSpace: "pre-line",
                }}
              >
                {preview || "Missing"}
              </Typography>
            </Tooltip>
          );
        },
      },
      {
        accessorKey: "excelStatus",
        header: "Status",
        size: 110,
        Cell: ({ cell }) => (
          <Chip
            label={cell.getValue() || "Pending"}
            size="small"
            variant="outlined"
            color="info"
          />
        ),
      },
      {
        id: "actions",
        header: "Action",
        size: 100,
        Cell: ({ row }) => (
          <Paper
            elevation={0}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 0.5,
              backgroundColor: "transparent",
            }}
          >
            <Tooltip title="Edit Row" arrow>
              <IconButton
                size="small"
                color="warning"
                onClick={() => setEditingRow(row.original)}
              >
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Remove Row" arrow>
              <IconButton
                size="small"
                color="error"
                onClick={() => handleDeleteRow(row.original.id)}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </Paper>
        ),
      },
    ],
    [handleDeleteRow],
  );

  const table = useMaterialReactTable({
    columns,
    data: rows,
    ...GlobalTableCss,
    enablePagination: true,
    enableSorting: true,
    enableColumnFilters: false,
    enableDensityToggle: false,
    enableFullScreenToggle: false,
    initialState: {
      density: "compact",
      pagination: { pageSize: 10, pageIndex: 0 },
    },
    muiTablePaperProps: {
      elevation: 1,
      sx: {
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
      },
    },
  });

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="xl"
        fullWidth
        scroll="paper"
        PaperProps={{ sx: { borderRadius: 3, minHeight: "60vh" } }}
      >
        <AppDialogTitle
          Icon={<TableChart fontSize="small" />}
          onClose={handleClose}
          title="Bulk Freelance Job Creation"
          bgColor="primary.main"
        />

        <Divider />

        <DialogContent sx={{ py: 2.5 }}>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            style={{ display: "none" }}
          />

          {alert && (
            <AppAlert
              alert={alert}
              handleAlertOnClose={() => setAlert(null)}
              type={alert.type}
            />
          )}

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1.5,
              mb: 2,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Button
                variant="outlined"
                color="primary"
                startIcon={<CloudUpload fontSize="small" />}
                onClick={() => fileInputRef.current?.click()}
                disabled={isParsing || isSubmitting}
              >
                {fileName ? "Change Excel File" : "Upload Excel File"}
              </Button>

              <Button
                variant="outlined"
                color="secondary"
                startIcon={
                  isDownloading ? (
                    <CircularProgress size={16} />
                  ) : (
                    <CloudDownload fontSize="small" />
                  )
                }
                onClick={handleDownloadTemplate}
                disabled={isDownloading}
              >
                Download Template
              </Button>

              {fileName && (
                <Chip
                  icon={<InsertDriveFile fontSize="small" />}
                  label={fileName}
                  variant="outlined"
                  color="primary"
                  onDelete={handleReset}
                />
              )}
            </Box>

            {rows.length > 0 && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
                <Chip
                  label={`Total: ${rows.length}`}
                  size="small"
                  variant="outlined"
                />
                <Chip
                  label={`Valid: ${validCount}`}
                  color="success"
                  size="small"
                  variant="outlined"
                />
                {invalidCount > 0 && (
                  <Chip
                    label={`Invalid: ${invalidCount}`}
                    color="error"
                    size="small"
                    variant="outlined"
                  />
                )}
                {skippedUploadedCount > 0 && (
                  <Chip
                    label={`Skipped (Uploaded): ${skippedUploadedCount}`}
                    color="warning"
                    size="small"
                    variant="outlined"
                  />
                )}
              </Box>
            )}
          </Box>

          {isParsing && (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                py: 8,
                gap: 2,
              }}
            >
              <CircularProgress size={40} color="primary" />
              <Typography variant="body1" color="text.secondary">
                Reading and validating Excel sheet...
              </Typography>
            </Box>
          )}

          {!isParsing && rows.length === 0 && (
            <Paper
              variant="outlined"
              sx={{
                p: 5,
                textAlign: "center",
                borderRadius: 3,
                borderStyle: "dashed",
                borderWidth: 2,
                borderColor: theme.palette.primary.light,
                bgcolor: (t) => t.palette.action.hover,
                cursor: "pointer",
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <CloudUpload
                sx={{ fontSize: 56, color: "primary.main", mb: 1.5 }}
              />
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Upload Excel Sheet to Create Freelance Jobs in Bulk
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ maxWidth: 560, mx: "auto", mb: 2 }}
              >
                Upload the completed{" "}
                <code>bulk-freelance-job-creation-template.xlsx</code>. Rows
                marked with Status <strong>Uploaded</strong> are skipped
                automatically, and up to {MAX_BULK_FREELANCE_JOBS} freelance
                jobs can be created at a time.
              </Typography>
              <Button
                variant="contained"
                color="primary"
                startIcon={<CloudUpload fontSize="small" />}
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                Select Excel File
              </Button>
            </Paper>
          )}

          {!isParsing && rows.length > 0 && (
            <Box sx={{ mt: 1 }}>
              {invalidCount > 0 && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ display: "block", mb: 1, fontWeight: 600 }}
                >
                  * Some rows have errors (marked in red). Click the Edit button
                  in the Action column to fix errors before submitting.
                </Typography>
              )}
              <MaterialReactTable table={table} />
            </Box>
          )}
        </DialogContent>

        <Divider />

        <DialogActions sx={{ px: 3, py: 2 }}>
          {rows.length > 0 && (
            <Button
              variant="outlined"
              color="inherit"
              onClick={handleReset}
              disabled={isSubmitting}
            >
              Clear
            </Button>
          )}
          <Button
            variant="outlined"
            color="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={handleSubmit}
            disabled={
              rows.length === 0 ||
              rows.length > MAX_BULK_FREELANCE_JOBS ||
              invalidCount > 0 ||
              isSubmitting ||
              isParsing
            }
            startIcon={
              isSubmitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <CloudUpload fontSize="small" />
              )
            }
          >
            {isSubmitting
              ? "Creating Freelance Jobs..."
              : `Create ${validCount} Freelance Job${validCount !== 1 ? "s" : ""}`}
          </Button>
        </DialogActions>
      </Dialog>

      {editingRow && (
        <EditBulkFreelanceJobRowModal
          key={editingRow.id}
          open={Boolean(editingRow)}
          row={editingRow}
          onClose={() => setEditingRow(null)}
          onSave={handleUpdateRow}
        />
      )}
    </>
  );
}

BulkFreelanceJobCreationModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
};

export default React.memo(BulkFreelanceJobCreationModal);
