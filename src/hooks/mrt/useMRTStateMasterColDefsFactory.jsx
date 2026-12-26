import { useCallback, useMemo, useState } from "react";
import useAppCss from "../useAppCss";
import { Chip, IconButton, Paper, Typography } from "@mui/material";
import dayjs from "dayjs";
import { Delete, Edit, Pause, PlayCircle } from "@mui/icons-material";
import AppTooltip from "../../components/core/AppTooltip";
import { toast } from "react-toastify";
import { getToastNotification } from "../../helpers";
import {
  deleteState,
  markStateAsActive,
  markStateAsArchive,
} from "../../services/StateMasterServices";

function useMRTStateMasterColDefsFactory(onRefresh) {
  const { GlobalNormalChipCss } = useAppCss();
  const [showDialog, setShowDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [row, setRow] = useState(null);
  const [dialogContent, setDialogContent] = useState("");
  const [loading, setLoading] = useState({
    archive: false,
    activate: false,
    delete: false,
  });

  const handleEditBtn = useCallback(function (rowDetails) {
    setRow(rowDetails);
    setShowEditDialog(true);
  }, []);

  const handleMarkAsArchivedBtn = useCallback(function (rowDetails) {
    setRow(rowDetails);
    setShowDialog(true);
    setDialogContent(
      "Are you sure you want to mark this state as in-active? This will make the state inactive.",
    );
  }, []);

  const handleMarkAsActiveBtn = useCallback(function (rowDetails) {
    setRow(rowDetails);
    setShowDialog(true);
    setDialogContent(
      "Are you sure you want to mark this state as active? This will make the state active.",
    );
  }, []);

  const handleDeleteBtn = useCallback(function (rowDetails) {
    setRow(rowDetails);
    setShowDeleteDialog(true);
    setDialogContent(
      "Are you sure you want to delete this state? This action cannot be undone.",
    );
  }, []);

  const deactivateState = useCallback(
    async function () {
      if (!row) return;
      setLoading((prev) => ({ ...prev, archive: true }));

      try {
        await markStateAsArchive(row.id);
        toast.success("State marked as in-active.", getToastNotification());
        setShowDialog(false);
        if (typeof onRefresh === "function") await onRefresh();
      } catch (error) {
        const message =
          error?.response?.data?.error?.message ??
          error?.response?.data?.msg ??
          error?.message ??
          "Failed to mark this state as in-active.";
        toast.error(message, getToastNotification());
      } finally {
        setLoading((prev) => ({ ...prev, archive: false }));
      }
    },
    [row, onRefresh],
  );

  const activateState = useCallback(
    async function () {
      if (!row) return;
      setLoading((prev) => ({ ...prev, activate: true }));

      try {
        await markStateAsActive(row.id);
        toast.success("State marked as active.", getToastNotification());
        setShowDialog(false);
        if (typeof onRefresh === "function") await onRefresh();
      } catch (error) {
        const message =
          error?.response?.data?.error?.message ??
          error?.response?.data?.msg ??
          error?.message ??
          "Failed to mark this state as active.";
        toast.error(message, getToastNotification());
      } finally {
        setLoading((prev) => ({ ...prev, activate: false }));
      }
    },
    [row, onRefresh],
  );

  const removeState = useCallback(
    async function () {
      if (!row) return;
      setLoading((prev) => ({ ...prev, delete: true }));

      try {
        await deleteState(row.id);
        toast.success("State deleted successfully.", getToastNotification());
        setShowDeleteDialog(false);
        if (typeof onRefresh === "function") await onRefresh();
      } catch (error) {
        const message =
          error?.response?.data?.error?.message ??
          error?.response?.data?.msg ??
          error?.message ??
          "Failed to delete this state.";
        toast.error(message, getToastNotification());
      } finally {
        setLoading((prev) => ({ ...prev, delete: false }));
      }
    },
    [row, onRefresh],
  );

  const MRTColumns = useMemo(
    () => [
      {
        accessorKey: "id",
        header: "ID",
        size: 80,
      },
      {
        accessorKey: "stateName",
        header: "State Name",
        size: 200,
      },
      {
        accessorKey: "capitalCityName",
        header: "Capital City Name",
        size: 200,
        Cell: ({ cell }) => (
          <Typography variant="body2" color="text.secondary">
            {cell.getValue() || "—"}
          </Typography>
        ),
      },
      {
        accessorKey: "isActive",
        header: "Active Status",
        size: 130,
        Cell: ({ cell }) => {
          const isActive = Boolean(cell?.getValue());
          return (
            <Chip
              label={isActive ? "Active" : "In-Active"}
              color={isActive ? "success" : "error"}
              size="small"
              sx={GlobalNormalChipCss}
            />
          );
        },
      },
      {
        accessorKey: "isDeleted",
        header: "Deleted Status",
        size: 130,
        Cell: ({ cell }) => {
          const isDeleted = Boolean(cell?.getValue());
          return (
            <Chip
              label={isDeleted ? "Deleted" : "Not Deleted"}
              color={isDeleted ? "error" : "success"}
              size="small"
              sx={GlobalNormalChipCss}
            />
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Posted Date",
        Cell: ({ cell }) => {
          const value = cell?.getValue() ?? null;
          return value ? dayjs(new Date(value)).format("DD-MM-YYYY") : "—";
        },
      },
      {
        accessorKey: "updatedAt",
        header: "Last Modified Date",
        Cell: ({ cell }) => {
          const value = cell?.getValue() ?? null;
          return value ? dayjs(new Date(value)).format("DD-MM-YYYY") : "—";
        },
      },
      {
        accessorKey: "actions",
        header: "Actions",
        Cell: ({ row }) => {
          const rowData = row?.original ?? {};
          const isActive = rowData?.isActive ?? false;
          const isDeleted = rowData?.isDeleted ?? false;

          return (
            <Paper
              variant="elevation"
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 2,
                backgroundColor: "transparent",
                p: 0.5,
                maxWidth: "max-content",
              }}
              elevation={1}
            >
              {!isDeleted && (
                <AppTooltip title="Edit">
                  <IconButton
                    color="warning"
                    onClick={() => handleEditBtn(rowData)}
                    size="small"
                  >
                    <Edit fontSize="small" />
                  </IconButton>
                </AppTooltip>
              )}

              {isActive && !isDeleted && (
                <AppTooltip title="Mark this state as in-active">
                  <IconButton
                    color="warning"
                    onClick={() => handleMarkAsArchivedBtn(rowData)}
                    size="small"
                  >
                    <Pause fontSize="small" />
                  </IconButton>
                </AppTooltip>
              )}

              {!isActive && !isDeleted && (
                <AppTooltip title="Mark this state as active">
                  <IconButton
                    color="success"
                    onClick={() => handleMarkAsActiveBtn(rowData)}
                    size="small"
                  >
                    <PlayCircle fontSize="small" />
                  </IconButton>
                </AppTooltip>
              )}

              {!isDeleted && (
                <AppTooltip title="Delete this state">
                  <IconButton
                    color="error"
                    onClick={() => handleDeleteBtn(rowData)}
                    size="small"
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                </AppTooltip>
              )}
            </Paper>
          );
        },
      },
    ],
    [
      GlobalNormalChipCss,
      handleDeleteBtn,
      handleEditBtn,
      handleMarkAsActiveBtn,
      handleMarkAsArchivedBtn,
    ],
  );

  return {
    MRTColumns,
    showDialog,
    setShowDialog,
    showDeleteDialog,
    setShowDeleteDialog,
    showEditDialog,
    setShowEditDialog,
    row,
    dialogContent,
    loading,
    deactivateState,
    activateState,
    removeState,
  };
}

export default useMRTStateMasterColDefsFactory;
