import React from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  InputAdornment,
  Paper,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  CheckCircle,
  Close,
  Description,
  InsertLink,
  Numbers,
  OpenInNew,
  Title,
  Transform,
  Work,
} from "@mui/icons-material";
import PropTypes from "prop-types";
import useConvertNoticeToJob from "../../hooks/dialogs/useConvertNoticeToJob";
import AppAlert from "../AppAlert";
import FileUpload from "../core/FileUpload";
import TagsInput from "../core/TagsInput";
import useAppCss from "../../hooks/useAppCss";
import Notes from "../Notes";
import AppTooltip from "../core/AppTooltip";
import WhatsAppLinkGeneratorModal from "./WhatsAppLinkGeneratorModal";
import FlexBox from "../styled/FlexBox";
import MarkdownEditorModal from "./MarkdownEditorModal";
import useAppMdEditor from "../../hooks/core/useAppMdEditor";
import AppDialogTitle from "../core/AppDialogTitle";

/**
 * ConvertNoticeToJobModal — Dialog form to convert an existing Notice into a Job listing.
 * Pre-fills title, shortDescription, and tags from the selected notice, collects job-specific
 * fields (dates, advNo, applyLink, optional .md / .pdf files), validates identically to AddJobModal,
 * and hard-deletes the notice upon successful transfer.
 */
function ConvertNoticeToJobModal({ open, onClose, onSuccess, noticeDetails }) {
  const theme = useTheme();
  const {
    form,
    setForm,
    isMdReady,
    isAdvReady,
    setFile,
    setAdvFile,
    setIsMdReady,
    setIsAdvReady,
    isSubmitting,
    alert,
    handleAlertOnClose,
    showWhatsAppLinkGenDialog,
    handleWhatsAppLinkDialog,
    handleChange,
    handleDateChange,
    handleAddTag,
    handleRemoveTag,
    handleSubmit,
    resetForm,
  } = useConvertNoticeToJob(noticeDetails, open, onSuccess, onClose);

  const { handleMdEditorSubmitBtnClick, showMdEditor, handleMdEditorDialog } =
    useAppMdEditor(setForm);
  const { RequiredFieldCss } = useAppCss();

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

  const isShortDescTooLong = form.shortDescription.length > 700;
  const hasExistingDetailedAdv = Boolean(noticeDetails?.noticeDetailedAdv);

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        scroll="paper"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        {/* ── Title bar ── */}
        <AppDialogTitle
          Icon={<Work fontSize="small" />}
          onClose={handleClose}
          title="Convert Notice to Job"
        />

        <Divider />

        {/* ── Form body ── */}
        <DialogContent sx={{ py: 3 }}>
          <AppAlert
            alert={alert}
            handleAlertOnClose={handleAlertOnClose}
            type={alert?.type}
            maxWidth="md"
          />

          {/* Source notice summary bar */}
          <Paper
            variant="outlined"
            sx={{
              p: 1.75,
              mb: 2.5,
              borderRadius: 2,
              bgcolor: (t) => t.palette.action.hover,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1.5,
            }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Converting Notice #{noticeDetails?.id}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Pre-filled with notice title, description, and tags. Review and
                complete the job details below.
              </Typography>
            </Box>

            {hasExistingDetailedAdv && (
              <Chip
                icon={<CheckCircle fontSize="small" />}
                label="Existing Notice Markdown Will Be Carried Over"
                size="small"
                color="success"
                variant="outlined"
              />
            )}
          </Paper>

          {/* Outer column — all rows stacked */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            {/* ── Row 1: Title (full width) ── */}
            <TextField
              label="Title"
              name="title"
              value={form.title}
              onChange={handleChange}
              fullWidth
              required
              disabled={isSubmitting}
              placeholder="e.g. Software Engineer - Government of India"
              sx={{ fontWeight: 700, ...RequiredFieldCss }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Title fontSize="small" />
                    </InputAdornment>
                  ),
                  style: { fontWeight: 700, color: theme.palette.primary.main },
                },
              }}
              helperText="It can be atmost 100 characters long."
            />

            {/* ── Row 2: Start Date | End Date | Adv No (3 cols) ── */}
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <Box sx={{ flex: 1, minWidth: 160 }}>
                <DatePicker
                  label="Application Start Date"
                  value={form.applicationStartDate}
                  onChange={(val) =>
                    handleDateChange("applicationStartDate", val)
                  }
                  format="YYYY-MM-DD"
                  disabled={isSubmitting}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true,
                      size: "small",
                    },
                  }}
                  sx={RequiredFieldCss}
                />
              </Box>

              <Box sx={{ flex: 1, minWidth: 160 }}>
                <DatePicker
                  label="Application End Date"
                  value={form.applicationEndDate}
                  onChange={(val) =>
                    handleDateChange("applicationEndDate", val)
                  }
                  format="YYYY-MM-DD"
                  disabled={isSubmitting}
                  minDate={form.applicationStartDate ?? undefined}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      required: true,
                      size: "small",
                    },
                  }}
                  sx={RequiredFieldCss}
                />
              </Box>

              <Box sx={{ flex: 1, minWidth: 160 }}>
                <TextField
                  label="Advertisement No"
                  name="advNo"
                  value={form.advNo}
                  onChange={handleChange}
                  fullWidth
                  disabled={isSubmitting}
                  placeholder="e.g. ADV/2024/001"
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Numbers fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                  helperText="Optional field. It can be atmost 100 characters long."
                />
              </Box>
            </Box>

            {/* ── Row 3: Apply Link | Short Description (2 cols) ── */}
            <Box
              sx={{
                display: "flex",
                gap: 2,
                flexWrap: "wrap",
                alignItems: "flex-start",
              }}
            >
              <Box sx={{ flex: 1, minWidth: 200 }}>
                <TextField
                  label="Apply Link"
                  name="applyLink"
                  value={form.applyLink}
                  onChange={handleChange}
                  fullWidth
                  type="url"
                  required
                  disabled={isSubmitting}
                  placeholder="https://example.gov.in/apply"
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <InsertLink fontSize="small" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment
                          position="end"
                          sx={{ "&:hover": { cursor: "pointer" } }}
                        >
                          <AppTooltip title="Click here to open whatsapp link generator">
                            <OpenInNew
                              fontSize="small"
                              onClick={handleWhatsAppLinkDialog}
                            />
                          </AppTooltip>
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={RequiredFieldCss}
                  helperText="Required URL (max 250 chars). Use the icon for WhatsApp links."
                />
              </Box>

              <Box sx={{ flex: 2, minWidth: 260 }}>
                <TextField
                  label="Short Description"
                  name="shortDescription"
                  required
                  error={isShortDescTooLong}
                  value={form.shortDescription}
                  onChange={handleChange}
                  fullWidth
                  multiline
                  minRows={3}
                  disabled={isSubmitting}
                  placeholder="Brief description of the job posting (supports Markdown)"
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment
                          position="start"
                          sx={{ alignSelf: "flex-start", mt: 1 }}
                        >
                          <Description fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={RequiredFieldCss}
                  helperText={`Please enter the description within 700 characters. (${form.shortDescription.length}/700)`}
                />
              </Box>
            </Box>

            <FlexBox sx={{ justifyContent: "flex-end", mb: 1 }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<OpenInNew fontSize="small" />}
                onClick={handleMdEditorDialog}
                disabled={isSubmitting}
              >
                Open Editor
              </Button>
            </FlexBox>

            {/* ── Row 4: Tags (full width) ── */}
            <Box>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 1, fontWeight: 600 }}
              >
                Tags{" "}
                <Box
                  component="sup"
                  sx={(t) => ({
                    color: t.palette.error.main,
                    fontWeight: 700,
                  })}
                >
                  *
                </Box>
              </Typography>

              <TagsInput
                tags={form.tags}
                onAddTag={handleAddTag}
                onRemoveTag={handleRemoveTag}
                disabled={isSubmitting}
              />
            </Box>

            {/* ── Row 5: Markdown file | PDF file (2 equal cols) ── */}
            <Box
              sx={{
                display: "flex",
                gap: 2,
                flexWrap: "wrap",
                alignItems: "stretch",
              }}
            >
              {/* Markdown upload */}
              <Box
                sx={{
                  flex: 1,
                  minWidth: 220,
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontWeight: 600 }}
                >
                  Job Detail File{" "}
                  <Typography
                    component="span"
                    variant="caption"
                    color="text.disabled"
                  >
                    (.md — max 5 MB)
                  </Typography>
                </Typography>

                <FileUpload
                  accept=".md,text/markdown"
                  maxSizeMB={5}
                  label={
                    hasExistingDetailedAdv
                      ? "Drop Markdown file to replace existing notice markdown, or leave empty to keep it"
                      : "Drop Markdown file or click to browse"
                  }
                  onFileChange={(f) => setFile(f)}
                  onReadyChange={(ready) => setIsMdReady(ready)}
                  disabled={isSubmitting}
                  validateFile={(f) =>
                    f.name.toLowerCase().endsWith(".md") ||
                    f.type === "text/markdown"
                  }
                  validateErrorMessage="Only .md (Markdown) files are accepted."
                />
              </Box>

              {/* PDF upload */}
              <Box
                sx={{
                  flex: 1,
                  minWidth: 220,
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontWeight: 600 }}
                >
                  Advertisement PDF{" "}
                  <Typography
                    component="span"
                    variant="caption"
                    color="text.disabled"
                  >
                    (.pdf — max 50 MB)
                  </Typography>
                </Typography>

                <FileUpload
                  accept=".pdf,application/pdf"
                  maxSizeMB={50}
                  label="Drop PDF file or click to browse"
                  onFileChange={(f) => setAdvFile(f)}
                  onReadyChange={(ready) => setIsAdvReady(ready)}
                  disabled={isSubmitting}
                  validateFile={(f) =>
                    f.type === "application/pdf" ||
                    f.name.toLowerCase().endsWith(".pdf")
                  }
                  validateErrorMessage="Only PDF files are accepted."
                />
              </Box>
            </Box>
          </Box>

          <Box component="div" sx={{ my: 1 }}>
            <Notes
              note="All fields marked with asterisk (*) are mandatory to fill."
              noteColor={theme.palette.secondary.main}
            />

            <Notes
              note="Only markdown and pdf files are supported."
              noteColor={theme.palette.secondary.main}
            />

            <Notes
              note="Converting this notice will create a new job listing and permanently delete this notice from Notices."
              noteColor={theme.palette.warning.main}
            />
          </Box>
        </DialogContent>

        <Divider />

        {/* ── Actions ── */}
        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button
            variant="outlined"
            color="error"
            startIcon={<Close fontSize="small" />}
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="success"
            startIcon={
              isSubmitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <Transform fontSize="small" />
              )
            }
            onClick={handleSubmit}
            disabled={
              isSubmitting || !isMdReady || !isAdvReady || isShortDescTooLong
            }
          >
            {isSubmitting ? "Converting…" : "Convert to Job"}
          </Button>
        </DialogActions>
      </Dialog>

      {showWhatsAppLinkGenDialog && (
        <WhatsAppLinkGeneratorModal
          isOpen={showWhatsAppLinkGenDialog}
          onClose={handleWhatsAppLinkDialog}
        />
      )}

      {showMdEditor && (
        <MarkdownEditorModal
          isOpen={showMdEditor}
          onClose={handleMdEditorDialog}
          onSubmitHandler={handleMdEditorSubmitBtnClick}
          name="shortDescription"
          initialValue={form.shortDescription}
        />
      )}
    </>
  );
}

ConvertNoticeToJobModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  noticeDetails: PropTypes.object,
};

export default React.memo(ConvertNoticeToJobModal);
