import React, { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import {
  Description,
  Edit,
  OpenInNew,
  Title,
} from "@mui/icons-material";
import PropTypes from "prop-types";
import AppDialogTitle from "../core/AppDialogTitle";
import AppAlert from "../AppAlert";
import TagsInput from "../core/TagsInput";
import useAppCss from "../../hooks/useAppCss";
import useTagsInput from "../../hooks/core/useTagsInput";
import FlexBox from "../styled/FlexBox";
import MarkdownEditorModal from "./MarkdownEditorModal";
import useAppMdEditor from "../../hooks/core/useAppMdEditor";
import { validateBulkFreelanceJobRow } from "../../data/schema/BulkFreelanceJobSchema";

function getInitialForm(row) {
  if (!row) {
    return {
      title: "",
      description: "",
      tags: [],
    };
  }

  return {
    title: row.title || "",
    description: row.description || "",
    tags: (() => {
      if (Array.isArray(row.tags)) return row.tags;
      if (typeof row.tags === "string" && row.tags.trim()) {
        return row.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean);
      }
      return [];
    })(),
  };
}

function EditBulkFreelanceJobRowModal({ open, row, onClose, onSave }) {
  const { RequiredFieldCss } = useAppCss();
  const [form, setForm] = useState(() => getInitialForm(row));
  const [errors, setErrors] = useState(() => row?.errors || {});
  const [alert, setAlert] = useState(null);

  const { handleAddTag: addTag, handleRemoveTag } = useTagsInput(setForm);
  const { handleMdEditorSubmitBtnClick, showMdEditor, handleMdEditorDialog } =
    useAppMdEditor(setForm);

  const onMdEditorSubmit = (value, name) => {
    handleMdEditorSubmitBtnClick(value, name);
    if (errors.description) {
      setErrors((prev) => ({ ...prev, description: null }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleAddTag = (tag) => {
    addTag(tag);
    if (errors.tags) {
      setErrors((prev) => ({ ...prev, tags: null }));
    }
  };

  const handleSave = () => {
    const updatedRow = {
      ...row,
      title: form.title.trim(),
      description: form.description.trim(),
      tags: form.tags.join(", ").trim(),
    };

    const validation = validateBulkFreelanceJobRow(updatedRow);
    updatedRow.isValid = validation.isValid;
    updatedRow.errors = validation.errors;

    if (!validation.isValid) {
      setErrors(validation.errors);
      setAlert({
        type: "error",
        message: "Please fix the validation errors before saving.",
      });
      return;
    }

    onSave(updatedRow);
    onClose();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="md"
        fullWidth
        scroll="paper"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <AppDialogTitle
          Icon={<Edit fontSize="small" />}
          onClose={onClose}
          title={`Edit Freelance Job: Row #${row?.rowNumber || ""}`}
          bgColor="warning.main"
        />

        <Divider />

        <DialogContent sx={{ py: 3 }}>
          {alert && (
            <AppAlert
              alert={alert}
              handleAlertOnClose={() => setAlert(null)}
              type={alert.type}
            />
          )}

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, mt: 1 }}>
            <TextField
              label="Job Title"
              name="title"
              value={form.title}
              onChange={handleChange}
              fullWidth
              required
              error={Boolean(errors.title)}
              helperText={
                errors.title ||
                `5–100 characters (${form.title.length}/100). Allowed special characters: / ( ) space , & -`
              }
              sx={{ fontWeight: 700, ...RequiredFieldCss }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Title fontSize="small" color="primary" />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              label="Job Description"
              name="description"
              required
              value={form.description}
              onChange={handleChange}
              fullWidth
              multiline
              minRows={4}
              error={Boolean(errors.description)}
              helperText={
                errors.description ||
                `10–2000 characters (${form.description.length}/2000). Supports Markdown formatting.`
              }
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
            />

            <FlexBox sx={{ justifyContent: "flex-end" }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<OpenInNew fontSize="small" />}
                onClick={handleMdEditorDialog}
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
                isRequired={false}
              />
              {errors.tags && (
                <Typography variant="caption" color="error">
                  {errors.tags}
                </Typography>
              )}
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button variant="outlined" color="inherit" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="contained" color="warning" onClick={handleSave}>
            Update Row
          </Button>
        </DialogActions>
      </Dialog>

      {showMdEditor && (
        <MarkdownEditorModal
          isOpen={showMdEditor}
          onClose={handleMdEditorDialog}
          onSubmitHandler={onMdEditorSubmit}
          name="description"
          initialValue={form.description}
        />
      )}
    </>
  );
}

EditBulkFreelanceJobRowModal.propTypes = {
  open: PropTypes.bool.isRequired,
  row: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};

export default React.memo(EditBulkFreelanceJobRowModal);
