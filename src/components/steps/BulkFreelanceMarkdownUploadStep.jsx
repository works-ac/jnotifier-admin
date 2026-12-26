import React from "react";
import { Box, Chip, Paper, Stack, Typography } from "@mui/material";
import { Description } from "@mui/icons-material";
import PropTypes from "prop-types";
import FileUpload from "../core/FileUpload";

function BulkFreelanceMarkdownUploadStep({
  validCount,
  mdFiles,
  isSubmitting,
  onMdFilesChange,
  onRemoveMdFile,
}) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Paper
        variant="elevation"
        sx={{
          p: 2,
          borderRadius: 2,
          bgcolor: (theme) => theme.palette.custom.sky.A200,
        }}
        elevation={2}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Step 2: Upload JD Markdown (.md) Files &amp; Captcha
        </Typography>

        <Stack direction="column" spacing={0.5} sx={{ mt: 1, px: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Upload <strong>{validCount}</strong> Markdown (.md) job description
            file(s) in the same order as your reviewed jobs below (max 5 MB
            each, 10–2000 characters).
          </Typography>

          <Typography variant="body2" color="text.secondary">
            After uploading, you will map each Markdown file to its
            corresponding job in the next step. Please ensure that the files are
            named appropriately for easy identification.
          </Typography>
        </Stack>
      </Paper>

      <FileUpload
        accept=".md,text/markdown"
        acceptsMultiple
        maxSizeMB={5}
        label={`Drop ${validCount} Markdown (.md) file(s) or click to browse`}
        onFileChange={onMdFilesChange}
        disabled={isSubmitting}
        validateFile={(f) =>
          f.name.toLowerCase().endsWith(".md") || f.type === "text/markdown"
        }
        validateErrorMessage="Only .md (Markdown) files are accepted."
      />

      {mdFiles.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
            Uploaded Markdown Files ({mdFiles.length}/{validCount})
          </Typography>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            {mdFiles.map((file) => (
              <Chip
                key={file.name}
                size="small"
                icon={<Description />}
                label={file.name}
                color="primary"
                variant="outlined"
                onDelete={() => onRemoveMdFile(file.name)}
              />
            ))}
          </Box>
        </Paper>
      )}
    </Box>
  );
}

BulkFreelanceMarkdownUploadStep.propTypes = {
  validCount: PropTypes.number.isRequired,
  mdFiles: PropTypes.array.isRequired,
  isSubmitting: PropTypes.bool.isRequired,
  onMdFilesChange: PropTypes.func.isRequired,
  onRemoveMdFile: PropTypes.func.isRequired,
};

export default React.memo(BulkFreelanceMarkdownUploadStep);
