import { useCallback, useMemo, useState } from "react";
import { Chip, IconButton, Paper } from "@mui/material";
import {
  Delete,
  Edit,
  Lock,
  Pause,
  PlayCircle,
  Sell,
  Visibility,
} from "@mui/icons-material";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import useAppCss from "../useAppCss";
import useEditWindowConfig from "../core/useEditWindowConfig";
import AppTooltip from "../../components/core/AppTooltip";
import { getToastNotification } from "../../helpers";
import {
  activateFreelanceJob,
  archiveFreelanceJob,
  deleteFreelanceJob,
} from "../../services/FreelanceJobService";

function useMRTFreelanceJobsColDefsFactory(onRefresh) {
  const { GlobalChipCss } = useAppCss();
  const { editWindowDays, isEditLocked } = useEditWindowConfig();
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [row, setRow] = useState(null);
  const [dialogContent, setDialogContent] = useState("");
  const [loading, setLoading] = useState({
    archive: false,
    activate: false,
    delete: false,
  });

  const handleViewBtn = useCallback((rowDetails) => {
    setRow(rowDetails);
    setShowViewDialog(true);
  }, []);

  const handleEditBtn = useCallback(
    (rowDetails) => {
      if (!rowDetails || isEditLocked(rowDetails?.createdAt)) return;
      setRow(rowDetails);
      setShowEditDialog(true);
    },
    [isEditLocked],
  );

  const handleArchiveBtn = useCallback((rowDetails) => {
    setRow(rowDetails);
    setDialogContent(
      "Are you sure you want to mark this freelance job as archived? It will no longer appear on the public portal.",
    );
    setShowStatusDialog(true);
  }, []);

  const handleActivateBtn = useCallback((rowDetails) => {
    setRow(rowDetails);
    setDialogContent(
      "Are you sure you want to mark this freelance job as active? It will be visible to users on the public portal.",
    );
    setShowStatusDialog(true);
  }, []);

  const handleDeleteBtn = useCallback((rowDetails) => {
    setRow(rowDetails);
    setDialogContent(
      "Are you sure you want to delete this freelance job? This action cannot be undone.",
    );
    setShowDeleteDialog(true);
  }, []);

  const toggleStatus = useCallback(async () => {
    if (!row) return;
    const isCurrentlyActive = Boolean(row.isActive);
    const key = isCurrentlyActive ? "archive" : "activate";
    setLoading((prev) => ({ ...prev, [key]: true }));

    try {
      if (isCurrentlyActive) {
        await archiveFreelanceJob(row.id);
        toast.success(
          "Freelance job marked as archived.",
          getToastNotification(),
        );
      } else {
        await activateFreelanceJob(row.id);
        toast.success(
          "Freelance job marked as active.",
          getToastNotification(),
        );
      }
      setShowStatusDialog(false);
      await onRefresh?.();
    } catch (error) {
      const message =
        error?.response?.data?.error?.message ??
        error?.message ??
        "Failed to update freelance job status.";
      toast.error(message, getToastNotification());
    } finally {
      setLoading((prev) => ({ ...prev, [key]: false }));
    }
  }, [row, onRefresh]);

  const removeFreelanceJob = useCallback(async () => {
    if (!row) return;
    setLoading((prev) => ({ ...prev, delete: true }));

    try {
      await deleteFreelanceJob(row.id);
      toast.success(
        "Freelance job deleted successfully.",
        getToastNotification(),
      );
      setShowDeleteDialog(false);
      await onRefresh?.();
    } catch (error) {
      const message =
        error?.response?.data?.error?.message ??
        error?.message ??
        "Failed to delete freelance job.";
      toast.error(message, getToastNotification());
    } finally {
      setLoading((prev) => ({ ...prev, delete: false }));
    }
  }, [row, onRefresh]);

  const FreelanceJobColumns = useMemo(
    () => [
      {
        accessorKey: "id",
        header: "ID",
        size: 70,
      },
      {
        accessorKey: "title",
        header: "Job Title",
      },
      {
        accessorKey: "tags",
        header: "Tags",
        Cell: ({ cell }) => {
          const value = cell?.getValue() ?? "";

          if (!value) return null;

          return value
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
            .map((item) => (
              <Chip
                label={item}
                key={item}
                sx={{ ...GlobalChipCss, m: 0.5 }}
                icon={<Sell fontSize="small" color="success" />}
              />
            ));
        },
        size: 220,
      },
      {
        accessorKey: "isActive",
        header: "Status",
        Cell: ({ cell }) => {
          const value = cell?.getValue() ?? false;
          if (!value) {
            return (
              <Chip
                label="In-Active"
                sx={(theme) => ({
                  ...GlobalChipCss,
                  borderColor: theme.palette.error.main,
                  color: theme.palette.error.main,
                })}
              />
            );
          }
          return (
            <Chip
              label="Active"
              sx={(theme) => ({
                ...GlobalChipCss,
                borderColor: theme.palette.success.main,
                color: theme.palette.success.main,
              })}
            />
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Created At",
        Cell: ({ cell }) => {
          const val = cell?.getValue();
          if (!val) return null;
          return (
            <Chip
              label={dayjs(val).format("YYYY-MM-DD")}
              sx={GlobalChipCss}
              variant="outlined"
            />
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        Cell: ({ row: tableRow }) => {
          const rowData = tableRow?.original ?? {};
          const isActive = Boolean(rowData?.isActive);
          const isLocked = isEditLocked(rowData?.createdAt);

          return (
            <Paper
              variant="elevation"
              elevation={1}
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 2,
                backgroundColor: "transparent",
                p: 1,
                maxWidth: "max-content",
              }}
            >
              <AppTooltip
                title={
                  isLocked
                    ? `Content locked. Freelance jobs can only be edited within ${editWindowDays} days of creation.`
                    : "Edit"
                }
              >
                <span>
                  <IconButton
                    color="warning"
                    onClick={() => handleEditBtn(rowData)}
                    disabled={isLocked}
                  >
                    {isLocked ? (
                      <Lock fontSize="small" />
                    ) : (
                      <Edit fontSize="small" />
                    )}
                  </IconButton>
                </span>
              </AppTooltip>

              {isActive ? (
                <AppTooltip title="Mark as archived">
                  <IconButton
                    color="success"
                    onClick={() => handleArchiveBtn(rowData)}
                  >
                    <Pause fontSize="small" />
                  </IconButton>
                </AppTooltip>
              ) : (
                <AppTooltip title="Mark as active">
                  <IconButton
                    color="error"
                    onClick={() => handleActivateBtn(rowData)}
                  >
                    <PlayCircle fontSize="small" />
                  </IconButton>
                </AppTooltip>
              )}

              <AppTooltip title="Delete freelance job">
                <IconButton
                  color="error"
                  onClick={() => handleDeleteBtn(rowData)}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </AppTooltip>

              <AppTooltip title="View details">
                <IconButton
                  color="primary"
                  onClick={() => handleViewBtn(rowData)}
                >
                  <Visibility fontSize="small" />
                </IconButton>
              </AppTooltip>
            </Paper>
          );
        },
      },
    ],
    [
      GlobalChipCss,
      editWindowDays,
      isEditLocked,
      handleEditBtn,
      handleArchiveBtn,
      handleActivateBtn,
      handleDeleteBtn,
      handleViewBtn,
    ],
  );

  return {
    FreelanceJobColumns,
    row,
    showViewDialog,
    setShowViewDialog,
    showEditDialog,
    setShowEditDialog,
    showStatusDialog,
    setShowStatusDialog,
    showDeleteDialog,
    setShowDeleteDialog,
    dialogContent,
    loading,
    toggleStatus,
    removeFreelanceJob,
  };
}

export default useMRTFreelanceJobsColDefsFactory;
