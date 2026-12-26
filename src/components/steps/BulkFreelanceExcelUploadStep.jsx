import React from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import {
  CloudDownload,
  CloudUpload,
  InsertDriveFile,
} from "@mui/icons-material";
import PropTypes from "prop-types";
import { MaterialReactTable } from "material-react-table";

function BulkFreelanceExcelUploadStep({
  fileInputRef,
  isDownloading,
  isParsing,
  fileName,
  validCount,
  invalidCount,
  skippedUploadedCount,
  rows,
  table,
  maxBulkJobs,
  maxExcelSizeMb,
  onDownloadTemplate,
  onExcelFileChange,
}) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Paper
        variant="elevation"
        sx={{
          p: 2,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          backgroundColor: (theme) => theme.palette.custom.sky.A200,
        }}
        elevation={2}
      >
        <Box>
          <Typography variant="subtitle1" fontWeight={700}>
            Step 1: Upload Excel Template
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Please select an Excel file (.xlsx or .xls) containing the freelance
            job details. The file should follow the required format and include
            all necessary columns. You can download the template below or from
            the &quot;Settings&quot; page.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={
              isDownloading ? (
                <CircularProgress size={16} />
              ) : (
                <CloudDownload fontSize="small" />
              )
            }
            onClick={onDownloadTemplate}
            disabled={isDownloading || isParsing}
          >
            Download Template
          </Button>

          <Button
            variant="contained"
            size="small"
            startIcon={
              isParsing ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <CloudUpload fontSize="small" />
              )
            }
            onClick={() => fileInputRef.current?.click()}
            disabled={isParsing}
          >
            {isParsing ? "Parsing..." : "Upload Excel"}
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            style={{ display: "none" }}
            onChange={onExcelFileChange}
          />
        </Box>
      </Paper>

      {fileName && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          <Chip
            size="small"
            icon={<InsertDriveFile />}
            label={fileName}
            color="primary"
            variant="outlined"
          />
          <Chip size="small" label={`Valid: ${validCount}`} color="success" />
          {invalidCount > 0 && (
            <Chip
              size="small"
              label={`Invalid: ${invalidCount}`}
              color="error"
            />
          )}
          {skippedUploadedCount > 0 && (
            <Chip
              size="small"
              label={`Skipped (Uploaded): ${skippedUploadedCount}`}
              color="default"
            />
          )}
        </Box>
      )}

      <Stack direction="column" spacing={0.5} sx={{ mt: 1, px: 1 }}>
        <Typography
          variant="body2"
          sx={{ fontWeight: 700, textTransform: "uppercase" }}
        >
          Rules and Guidelines
        </Typography>

        <Box
          component="ul"
          sx={{
            listStyle: "inside",
            listStyleType: "decimal-leading-zero",
            px: 1,
          }}
        >
          <li style={{ fontSize: "12px", fontWeight: 700 }}>
            <Typography variant="caption" color="text.secondary">
              You can upload a maximum of {maxBulkJobs} jobs at once. Please
              ensure that the Excel file follows the required format and
              includes all necessary columns.
            </Typography>
          </li>

          <li style={{ fontSize: "12px", fontWeight: 700 }}>
            <Typography variant="caption" color="text.secondary">
              Only markdown (.md) files are accepted for job descriptions.
              Please ensure that the uploaded files are in the correct format
              and do not exceed the maximum file size limit.
            </Typography>
          </li>

          <li style={{ fontSize: "12px", fontWeight: 700 }}>
            <Typography variant="caption" color="text.secondary">
              Form filling rules are given in the Excel template. Please ensure
              that all required fields are filled out correctly and that the
              data is accurate and complete.
            </Typography>
          </li>

          <li style={{ fontSize: "12px", fontWeight: 700 }}>
            <Typography variant="caption" color="text.secondary">
              Please ensure that the uploaded Excel file does not exceed the
              maximum file size limit of {maxExcelSizeMb} MB. If the file is too
              large, please split it into smaller files and upload them
              separately (in one by one fashion).
            </Typography>
          </li>

          <li style={{ fontSize: "12px", fontWeight: 700 }}>
            <Typography variant="caption" color="text.secondary">
              In case you&apos;re re-using the same Excel file for multiple
              uploads, please ensure that you have changed the job status of the
              previously uploaded jobs to &quot;Uploaded&quot; before attempting
              to upload the same file again. This will prevent any conflicts or
              errors during the upload process.
            </Typography>
          </li>
        </Box>
      </Stack>

      {!isParsing && rows.length > 0 && (
        <Box sx={{ mt: 1 }}>
          {invalidCount > 0 && (
            <Typography
              variant="caption"
              color="error"
              sx={{ display: "block", mb: 1, fontWeight: 600 }}
            >
              * Some rows have errors (marked in red). Click the Edit button in
              the Action column to fix errors before proceeding.
            </Typography>
          )}
          <MaterialReactTable table={table} />
        </Box>
      )}
    </Box>
  );
}

BulkFreelanceExcelUploadStep.propTypes = {
  fileInputRef: PropTypes.object.isRequired,
  isDownloading: PropTypes.bool.isRequired,
  isParsing: PropTypes.bool.isRequired,
  fileName: PropTypes.string.isRequired,
  validCount: PropTypes.number.isRequired,
  invalidCount: PropTypes.number.isRequired,
  skippedUploadedCount: PropTypes.number.isRequired,
  rows: PropTypes.array.isRequired,
  table: PropTypes.object.isRequired,
  maxBulkJobs: PropTypes.number.isRequired,
  maxExcelSizeMb: PropTypes.number.isRequired,
  onDownloadTemplate: PropTypes.func.isRequired,
  onExcelFileChange: PropTypes.func.isRequired,
};

export default React.memo(BulkFreelanceExcelUploadStep);
