import React, { useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Paper,
  Typography,
  useTheme,
} from "@mui/material";
import { Campaign, CheckCircle, Description } from "@mui/icons-material";
import PropTypes from "prop-types";
import { toast } from "react-toastify";
import AppDialogTitle from "../core/AppDialogTitle";
import AppAlert from "../AppAlert";
import FileUpload from "../core/FileUpload";
import Notes from "../Notes";
import { uploadJobUpdates } from "../../services/JobService";
import { getToastNotification } from "../../helpers";

function UploadJobUpdatesModal({ open, job, onClose, onSuccess }) {
  const theme = useTheme();

  const [mdFile, setMdFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  const existingUpdatesCount = job?.updates?.length || 0;
  const hasExistingUpdates = existingUpdatesCount > 0;

  const handleClose = () => {
    if (isSubmitting) return;
    setMdFile(null);
    setAlert(null);
    onClose();
  };

  const handleUpload = async () => {
    if (!mdFile) {
      setAlert({
        type: "error",
        message: "Please select a Markdown (.md) file to upload.",
      });
      return;
    }

    const formData = new FormData();
    formData.append("file", mdFile);

    setIsSubmitting(true);
    setAlert(null);

    try {
      await uploadJobUpdates(job.applicationId, formData);
      toast.success(
        "Job updates uploaded successfully!",
        getToastNotification({ position: "top-right" }),
      );
      setMdFile(null);
      onSuccess();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to upload job updates. Please try again.";
      setAlert({ type: "error", message: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <AppDialogTitle
        title="Upload Job Updates"
        Icon={<Campaign fontSize="small" />}
        onClose={handleClose}
      />

      <DialogContent dividers>
        <AppAlert
          alert={alert}
          handleAlertOnClose={() => setAlert(null)}
          type={alert?.type}
        />

        <Paper
          variant="outlined"
          sx={{
            p: 1.5,
            mb: 2.5,
            bgcolor: "action.hover",
            borderRadius: 2,
          }}
        >
          <Typography variant="subtitle2" fontWeight={700} noWrap>
            {job?.title}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Application ID: #{job?.applicationId}
          </Typography>

          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1 }}>
            <Chip
              size="small"
              icon={hasExistingUpdates ? <CheckCircle /> : undefined}
              label={
                hasExistingUpdates
                  ? "Existing Updates Present"
                  : "No Updates Yet"
              }
              color={hasExistingUpdates ? "success" : "default"}
              variant={hasExistingUpdates ? "filled" : "outlined"}
            />
          </Box>
        </Paper>

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            <Description fontSize="small" color="primary" />
            <Typography variant="subtitle2" fontWeight={600}>
              Job Updates (Markdown)
            </Typography>
            {hasExistingUpdates && (
              <Typography variant="caption" color="text.secondary">
                (will be pushed to existing updates)
              </Typography>
            )}
          </Box>

          <FileUpload
            accept=".md,text/markdown"
            maxSizeMB={5}
            label="Drop Markdown (.md) file or click to browse"
            onFileChange={(f) => setMdFile(f)}
            disabled={isSubmitting}
            validateFile={(f) =>
              f.name.endsWith(".md") || f.type === "text/markdown"
            }
            validateErrorMessage="Only .md (Markdown) files are accepted."
          />
        </Box>

        <Divider sx={{ my: 1.5 }} />

        <Notes
          note="Uploading a new Markdown file will push a new update to the Updates section shown on the public job details page."
          noteColor={theme.palette.text.secondary}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button onClick={handleClose} disabled={isSubmitting} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          startIcon={
            isSubmitting ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <Campaign fontSize="small" />
            )
          }
          onClick={handleUpload}
          disabled={isSubmitting || !mdFile}
        >
          {isSubmitting ? "Uploading..." : "Upload Updates"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

UploadJobUpdatesModal.propTypes = {
  open: PropTypes.bool.isRequired,
  job: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
};

export default React.memo(UploadJobUpdatesModal);
