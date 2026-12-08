import React from "react";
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
import {
  Close,
  Description,
  LaptopMac,
  Lock,
  OpenInNew,
  Title,
} from "@mui/icons-material";
import PropTypes from "prop-types";
import useAppCss from "../../hooks/useAppCss";
import useFreelanceJobFormModal from "../../hooks/dialogs/useFreelanceJobFormModal";
import useAppMdEditor from "../../hooks/core/useAppMdEditor";
import AppAlert from "../AppAlert";
import Notes from "../Notes";
import TagsInput from "../core/TagsInput";
import AppDialogTitle from "../core/AppDialogTitle";
import FlexBox from "../styled/FlexBox";
import MarkdownEditorModal from "./MarkdownEditorModal";

function FreelanceJobFormDialog({
  isOpen,
  onClose,
  onSuccess,
  initialData = null,
  dialogTitle,
  bgColor = "primary.main",
  submitLabel,
  submittingLabel,
  submitColor = "success",
  SubmitIcon,
  onSubmitRequest,
  successMessage,
  isLocked = false,
  lockMessage = "",
}) {
  const theme = useTheme();
  const { RequiredFieldCss } = useAppCss();
  const {
    form,
    setForm,
    alert,
    isSubmitting,
    handleChange,
    handleAddTag,
    handleRemoveTag,
    handleSubmit,
    handleAlertOnClose,
  } = useFreelanceJobFormModal({
    initialData,
    onSubmitRequest,
    successMessage,
    onSuccess,
    onClose,
    isLocked,
  });
  const { showMdEditor, handleMdEditorDialog, handleMdEditorSubmitBtnClick } =
    useAppMdEditor(setForm);

  const handleClose = () => {
    if (isSubmitting) return;
    onClose();
  };

  const isTitleTooLong = form.title.length > 100;
  const isDescTooLong = form.description.length > 2000;

  return (
    <>
      <Dialog
        maxWidth="md"
        fullWidth
        open={isOpen}
        onClose={handleClose}
        scroll="paper"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <AppDialogTitle
          Icon={<LaptopMac fontSize="small" />}
          onClose={handleClose}
          title={dialogTitle}
          bgColor={bgColor}
        />

        <Divider />

        <DialogContent sx={{ py: 3 }}>
          {isLocked && (
            <Alert
              severity="warning"
              icon={<Lock fontSize="small" />}
              sx={{ mb: 2 }}
            >
              {lockMessage}
            </Alert>
          )}

          <AppAlert
            alert={alert}
            handleAlertOnClose={handleAlertOnClose}
            type={alert?.type}
          />

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <TextField
              label="Job Title"
              required
              fullWidth
              name="title"
              placeholder="e.g. React / Node & UI Developer (Remote)"
              disabled={isSubmitting || isLocked}
              error={isTitleTooLong}
              sx={{ fontWeight: 700, ...RequiredFieldCss }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Title fontSize="small" color="primary" />
                    </InputAdornment>
                  ),
                  style: {
                    fontWeight: 700,
                    color: theme.palette.primary.main,
                  },
                },
              }}
              value={form.title}
              onChange={handleChange}
              autoFocus
              helperText={`Max 100 characters (${form.title.length}/100). Allowed special characters: / ( ) space , & -`}
            />

            <TextField
              label="Job Description"
              required
              fullWidth
              multiline
              minRows={4}
              name="description"
              placeholder="Describe the freelance project scope, deliverables, skills, and contact details..."
              disabled={isSubmitting || isLocked}
              error={isDescTooLong}
              sx={RequiredFieldCss}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment
                      position="start"
                      sx={{ alignSelf: "flex-start", mt: 1 }}
                    >
                      <Description fontSize="small" color="primary" />
                    </InputAdornment>
                  ),
                },
              }}
              value={form.description}
              onChange={handleChange}
              helperText={`Max 2000 characters (${form.description.length}/2000). Supports Markdown formatting.`}
            />

            <FlexBox sx={{ justifyContent: "flex-end" }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<OpenInNew fontSize="small" />}
                onClick={handleMdEditorDialog}
                disabled={isSubmitting || isLocked || isDescTooLong}
              >
                Open Editor
              </Button>
            </FlexBox>

            <Box>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 0.5, fontWeight: 600 }}
              >
                Tags (Optional)
              </Typography>

              <TagsInput
                tags={form.tags}
                onAddTag={handleAddTag}
                onRemoveTag={handleRemoveTag}
                disabled={isSubmitting || isLocked}
                isRequired={false}
              />
            </Box>

            <Box component="div">
              <Notes
                note="All fields marked with asterisk (*) are mandatory to fill."
                noteColor={theme.palette.secondary.main}
              />
            </Box>
          </Box>
        </DialogContent>

        <Divider />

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
            startIcon={
              isSubmitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                SubmitIcon
              )
            }
            disabled={isSubmitting || isLocked || isTitleTooLong || isDescTooLong}
            color={submitColor}
            onClick={handleSubmit}
          >
            {isSubmitting ? submittingLabel : submitLabel}
          </Button>
        </DialogActions>
      </Dialog>

      {showMdEditor && (
        <MarkdownEditorModal
          isOpen={showMdEditor}
          onClose={handleMdEditorDialog}
          onSubmitHandler={handleMdEditorSubmitBtnClick}
          name="description"
          initialValue={form.description}
        />
      )}
    </>
  );
}

FreelanceJobFormDialog.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
  initialData: PropTypes.object,
  dialogTitle: PropTypes.string.isRequired,
  bgColor: PropTypes.string,
  submitLabel: PropTypes.string.isRequired,
  submittingLabel: PropTypes.string.isRequired,
  submitColor: PropTypes.string,
  SubmitIcon: PropTypes.node,
  onSubmitRequest: PropTypes.func.isRequired,
  successMessage: PropTypes.string,
  isLocked: PropTypes.bool,
  lockMessage: PropTypes.string,
};

export default React.memo(FreelanceJobFormDialog);
