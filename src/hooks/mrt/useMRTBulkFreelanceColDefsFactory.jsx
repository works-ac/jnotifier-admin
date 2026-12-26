import React, { useMemo } from "react";
import { Box, Chip, IconButton, Tooltip, Typography } from "@mui/material";
import {
  CheckCircle,
  Delete,
  Edit,
  Error as ErrorIcon,
  Sell,
} from "@mui/icons-material";

function useMRTBulkFreelanceColDefsFactory({ onEditRow, onDeleteRow }) {
  const columns = useMemo(
    () => [
      {
        accessorKey: "rowNumber",
        header: "Row #",
        size: 70,
        Cell: ({ cell }) => (
          <Typography variant="body2" fontWeight={600}>
            #{cell.getValue()}
          </Typography>
        ),
      },
      {
        accessorKey: "isValid",
        header: "Validation",
        size: 110,
        Cell: ({ row }) => {
          const record = row.original;
          if (record.isValid) {
            return (
              <Chip
                size="small"
                icon={<CheckCircle />}
                label="Valid"
                color="success"
                variant="outlined"
              />
            );
          }
          const errText = Object.values(record.errors || {}).join(" ");
          return (
            <Tooltip title={errText || "Validation error"} arrow>
              <Chip
                size="small"
                icon={<ErrorIcon />}
                label="Invalid"
                color="error"
                variant="filled"
              />
            </Tooltip>
          );
        },
      },
      {
        accessorKey: "title",
        header: "Job Title",
        size: 260,
        Cell: ({ row }) => (
          <Box>
            <Typography variant="body2" fontWeight={600}>
              {row.original.title || "(empty)"}
            </Typography>
            {row.original.errors?.title && (
              <Typography variant="caption" color="error">
                {row.original.errors.title}
              </Typography>
            )}
          </Box>
        ),
      },
      {
        accessorKey: "tags",
        header: "Tags",
        size: 200,
        Cell: ({ row }) => {
          const tagsStr = row.original.tags;
          if (!tagsStr) {
            return (
              <Typography variant="caption" color="text.secondary">
                —
              </Typography>
            );
          }
          return (
            <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
              {tagsStr
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
                .map((tag, i) => (
                  <Chip
                    key={`${tag}-${i}`}
                    label={tag}
                    size="small"
                    icon={<Sell fontSize="small" />}
                    variant="outlined"
                  />
                ))}
            </Box>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        size: 100,
        Cell: ({ row }) => (
          <Box sx={{ display: "flex", gap: 0.5 }}>
            <Tooltip title="Edit Row" arrow>
              <IconButton
                size="small"
                color="warning"
                onClick={() => onEditRow(row.original)}
              >
                <Edit fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Remove Row" arrow>
              <IconButton
                size="small"
                color="error"
                onClick={() => onDeleteRow(row.original.id)}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ),
      },
    ],
    [onEditRow, onDeleteRow],
  );

  return { columns };
}

export default useMRTBulkFreelanceColDefsFactory;
