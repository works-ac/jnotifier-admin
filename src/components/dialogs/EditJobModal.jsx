import React, { useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  InputAdornment,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import {
  Description,
  Drafts,
  Edit,
  InsertLink,
  Lock,
  Numbers,
  OpenInNew,
  Title,
  Work,
} from "@mui/icons-material";
import PropTypes from "prop-types";
import useAddJob from "../../hooks/useAddJob";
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
import useEditWindowConfig from "../../hooks/core/useEditWindowConfig";
import AppDialogTitle from "../core/AppDialogTitle";
import { useDispatch, useSelector } from "react-redux";
import dayjs from "dayjs";
import { saveJob } from "../../redux/slices/JobSlice";

/**
 * EditJobModal — Dialog form to edit an existing job listing.
 *
 * Layout (flexbox, 2–3 elements per row):
 *   Row 1: Title                              (full width)
 *   Row 2: Start Date | End Date | Adv No     (3 cols)
 *   Row 3: Apply Link | Short Description     (2 cols, description wider)
 *   Row 4: Tags                               (full width — single element)
 *   Row 5: Markdown file | PDF file           (2 equal cols)
 */
function EditJobModal({ open, onClose, onSuccess, applicationDetails }) {
  const theme = useTheme();
  const {
    form,
    isSubmitting,
    alert,
    showWhatsAppLinkGenDialog,
    handleWhatsAppLinkDialog,
    handleAlertOnClose,
    handleChange,
    handleDateChange,
    handleAddTag,
    handleRemoveTag,
    setFile,
    setAdvFile,
    handleEditJob,
    resetForm,
    setForm,
    handleSaveAsDraft,
  } = useAddJob(onSuccess, open);

  const { handleMdEditorSubmitBtnClick, showMdEditor, handleMdEditorDialog } =
    useAppMdEditor(setForm);
  const { RequiredFieldCss } = useAppCss();
  const { isDisabled } = useSelector((state) => state.file);
  const dispatch = useDispatch();
  const { editWindowDays, isEditLocked } = useEditWindowConfig();
  const isLocked = isEditLocked(
    applicationDetails?.createdOn ?? applicationDetails?.createdAt,
  );

  useEffect(() => {
    if (open && applicationDetails) {
      const payload = {
        title: applicationDetails.title || "",
        applicationStartDate:
          applicationDetails.applicationStartDate &&
          dayjs(applicationDetails.applicationStartDate).isValid()
            ? dayjs(applicationDetails.applicationStartDate)
            : null,
        applicationEndDate:
          applicationDetails.applicationEndDate &&
          dayjs(applicationDetails.applicationEndDate).isValid()
            ? dayjs(applicationDetails.applicationEndDate)
            : null,
        tags: (() => {
          if (typeof applicationDetails.tags === "string") {
            return applicationDetails.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean);
          }

          if (Array.isArray(applicationDetails.tags)) {
            return applicationDetails.tags;
          }

          return [];
        })(),
        shortDescription: applicationDetails.shortDescription || "",
        advNo: applicationDetails.advNo || "",
        applyLink: applicationDetails.applyLink || "",
      };

      setForm(payload);
      dispatch(saveJob(payload));
    }
  }, [open, applicationDetails, setForm, dispatch]);

  const handleClose = () => {
    if (isSubmitting) return;
    resetForm();
    onClose();
  };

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
          title="Edit Job"
          bgColor="warning.main"
        />

        <Divider />

        {/* ── Form body ── */}
        <DialogContent sx={{ py: 3 }}>
          {isLocked && (
            <Alert
              severity="warning"
              icon={<Lock fontSize="small" />}
              sx={{ mb: 2 }}
            >
              {`Content is locked. Jobs can only be edited within ${editWindowDays} days of creation.`}
            </Alert>
          )}

          <AppAlert
            alert={alert}
            handleAlertOnClose={handleAlertOnClose}
            type={alert?.type}
            maxWidth="md"
          />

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
              disabled={isSubmitting || isLocked}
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
                  disabled={isSubmitting || isLocked}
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
                  disabled={isSubmitting || isLocked}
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
                  disabled={isSubmitting || isLocked}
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
                  disabled={isSubmitting || isLocked}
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
                          sx={{
                            "&:hover": {
                              cursor: isLocked ? "not-allowed" : "pointer",
                            },
                          }}
                        >
                          <AppTooltip title="Click here to open whatsapp link generator">
                            <OpenInNew
                              fontSize="small"
                              onClick={
                                isLocked ? undefined : handleWhatsAppLinkDialog
                              }
                            />
                          </AppTooltip>
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={RequiredFieldCss}
                  helperText="Please go to utilities section, if you want custom links like whatsapp etc."
                />
              </Box>

              <Box sx={{ flex: 2, minWidth: 260 }}>
                <TextField
                  label="Short Description"
                  name="shortDescription"
                  required
                  value={form.shortDescription}
                  onChange={handleChange}
                  fullWidth
                  multiline
                  minRows={3}
                  disabled={isSubmitting || isLocked}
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
                  helperText="Please enter the description within 700 characters."
                />
              </Box>
            </Box>

            <FlexBox sx={{ justifyContent: "flex-end", mb: 1 }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<OpenInNew fontSize="small" />}
                onClick={handleMdEditorDialog}
                disabled={isSubmitting || isLocked}
              >
                Open Editor
              </Button>
            </FlexBox>

            {/* ── Row 4: Tags (full width — single element per row) ── */}
            <Box>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 1, fontWeight: 600 }}
              >
                Tags{" "}
                <Box
                  component="sup"
                  sx={(theme) => ({
                    color: theme.palette.error.main,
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
                disabled={isSubmitting || isLocked}
              />
            </Box>

            {/* ── Row 5: Markdown file | PDF file (2 equal cols) ── */}
            {!isLocked && (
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
                    label="Drop Markdown file or click to browse"
                    onFileChange={(f) => setFile(f)}
                    disabled={isSubmitting}
                    validateFile={(f) =>
                      f.name.endsWith(".md") || f.type === "text/markdown"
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
                    disabled={isSubmitting}
                    validateFile={(f) =>
                      f.type === "application/pdf" || f.name.endsWith(".pdf")
                    }
                    validateErrorMessage="Only PDF files are accepted."
                  />
                </Box>
              </Box>
            )}
          </Box>

          <Box component="div" sx={{ my: 1 }}>
            <Notes
              note="All fields marked with asterisk (*) are mandatory to fill."
              noteColor={theme.palette.secondary.main}
            />

            <Notes
              note="Kindly do not refresh the page to avoid losing the saved draft job data."
              noteColor={theme.palette.secondary.main}
            />

            <Notes
              note="Only markdown and pdf files are supported."
              noteColor={theme.palette.secondary.main}
            />
          </Box>
        </DialogContent>

        <Divider />

        {/* ── Actions ── */}
        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button
            variant="outlined"
            color="warning"
            startIcon={<Drafts fontSize="small" />}
            onClick={handleSaveAsDraft}
            disabled={isSubmitting || isLocked}
          >
            Save as Draft
          </Button>

          <Button
            variant="contained"
            color="warning"
            startIcon={
              isSubmitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <Edit fontSize="small" />
              )
            }
            onClick={() => {
              if (!isLocked) {
                handleEditJob(applicationDetails?.applicationId);
              }
            }}
            disabled={
              isSubmitting ||
              isLocked ||
              isDisabled ||
              form.shortDescription.length > 700
            }
          >
            {isSubmitting ? "Editing…" : "Edit Job"}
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

EditJobModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  applicationDetails: PropTypes.object.isRequired,
};

export default React.memo(EditJobModal);
