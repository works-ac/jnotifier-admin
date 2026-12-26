import React, { useMemo } from "react";
import { Chip, IconButton, Typography } from "@mui/material";
import { Visibility } from "@mui/icons-material";
import dayjs from "dayjs";
import AppTooltip from "../../components/core/AppTooltip";

function useMRTFeedbackColDefsFactory({ onViewFeedback } = {}) {
  const columns = useMemo(
    () => [
      {
        accessorKey: "id",
        header: "ID",
        size: 70,
        Cell: ({ cell }) => (
          <Typography variant="body2" fontWeight={600}>
            #{cell.getValue()}
          </Typography>
        ),
      },
      {
        accessorKey: "submittedBy",
        header: "Submitted By",
        size: 180,
        Cell: ({ row }) => (
          <Typography variant="body2" fontWeight={600}>
            {row.original.submittedBy || "—"}
          </Typography>
        ),
      },
      {
        accessorKey: "email",
        header: "Email",
        size: 200,
        Cell: ({ cell }) => (
          <Typography variant="body2" color="text.secondary">
            {cell.getValue() || "—"}
          </Typography>
        ),
      },
      {
        accessorKey: "userRole",
        header: "Role",
        size: 130,
        Cell: ({ cell }) => {
          const role = cell.getValue() || "ROLE_USER";
          return (
            <Chip
              size="small"
              label={role.replace("ROLE_", "")}
              color={role === "ROLE_ADMIN" ? "warning" : "primary"}
              variant="outlined"
            />
          );
        },
      },
      {
        accessorKey: "abusive",
        header: "Status",
        size: 130,
        Cell: ({ cell }) => {
          const isAbusive = Boolean(cell.getValue());
          return (
            <Chip
              size="small"
              label={isAbusive ? "Abusive" : "Normal"}
              color={isAbusive ? "error" : "success"}
              variant={isAbusive ? "filled" : "outlined"}
            />
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: "Submitted On",
        size: 170,
        Cell: ({ cell }) => (
          <Typography variant="caption" color="text.secondary">
            {cell.getValue()
              ? dayjs(cell.getValue()).format("DD MMM YYYY, hh:mm A")
              : "—"}
          </Typography>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        size: 100,
        enableSorting: false,
        enableColumnFilter: false,
        Cell: ({ row }) => (
          <AppTooltip title="View Feedback" arrow>
            <IconButton
              size="small"
              color="primary"
              onClick={() => onViewFeedback?.(row.original)}
            >
              <Visibility fontSize="small" />
            </IconButton>
          </AppTooltip>
        ),
      },
    ],
    [onViewFeedback],
  );

  return { columns };
}

export default useMRTFeedbackColDefsFactory;
