import React from "react";
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Typography,
} from "@mui/material";
import PropTypes from "prop-types";

function BulkFreelanceFileMappingStep({
  validRows,
  mdFiles,
  fileMappings,
  onMapFile,
}) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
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
          Step 3: Map Markdown Files to Jobs
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Select a Markdown (.md) JD file for each job below.
        </Typography>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            maxHeight: 320,
            overflowY: "auto",
          }}
        >
          {validRows.map((job, idx) => {
            const selectedFileName = fileMappings[job.id] || "";
            return (
              <Box
                key={job.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 2,
                  p: 1.5,
                  borderRadius: 1,
                  border: "1px solid",
                  borderColor: "divider",
                  flexWrap: { xs: "wrap", sm: "nowrap" },
                }}
              >
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ flex: 1, minWidth: 180 }}
                >
                  {idx + 1}. {job.title}
                </Typography>

                <FormControl
                  size="small"
                  sx={{ minWidth: { xs: "100%", sm: 260 } }}
                >
                  <InputLabel id={`map-file-label-${job.id}`}>
                    Select Markdown File
                  </InputLabel>
                  <Select
                    labelId={`map-file-label-${job.id}`}
                    label="Select Markdown File"
                    value={selectedFileName}
                    onChange={(e) => onMapFile(job.id, e.target.value)}
                  >
                    <MenuItem value="">
                      <em>-- Select file --</em>
                    </MenuItem>
                    {mdFiles.map((file) => (
                      <MenuItem key={file.name} value={file.name}>
                        {file.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            );
          })}
        </Box>
      </Paper>
    </Box>
  );
}

BulkFreelanceFileMappingStep.propTypes = {
  validRows: PropTypes.array.isRequired,
  mdFiles: PropTypes.array.isRequired,
  fileMappings: PropTypes.object.isRequired,
  onMapFile: PropTypes.func.isRequired,
};

export default React.memo(BulkFreelanceFileMappingStep);
