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
import { Edit, Title } from "@mui/icons-material";
import PropTypes from "prop-types";
import AppDialogTitle from "../core/AppDialogTitle";
import AppAlert from "../AppAlert";
import TagsInput from "../core/TagsInput";
import useAppCss from "../../hooks/useAppCss";
import useTagsInput from "../../hooks/core/useTagsInput";
import { validateBulkFreelanceJobRow } from "../../data/schema/BulkFreelanceJobSchema";

function getInitialForm(row) {
  if (!row) {
    return {
      title: "",
      tags: [],
    };
  }

  return {
    title: row.title || "",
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleAddTag = (tag) => {
    addTag(tag);
    if (errors.tags) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.tags;
        return copy;
      });
    }
  };

  const handleSave = () => {
    const payload = {
      title: form.title.trim(),
      tags: form.tags.join(","),
    };

    const validation = validateBulkFreelanceJobRow(payload);
    if (!validation.isValid) {
      setErrors(validation.errors);
      setAlert({
        type: "error",
        message: "Please fix the validation errors before saving.",
      });
      return;
    }

    onSave({
      ...row,
      ...payload,
      isValid: true,
      errors: {},
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <AppDialogTitle
        title={`Edit Freelance Job Row #${row?.rowNumber ?? ""}`}
        Icon={<Edit fontSize="small" />}
        onClose={onClose}
      />

      <DialogContent dividers>
        <AppAlert
          alert={alert}
          handleAlertOnClose={() => setAlert(null)}
          type={alert?.type}
        />

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField
            label="Job Title"
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            fullWidth
            error={Boolean(errors.title)}
            helperText={errors.title}
            sx={RequiredFieldCss}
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

          <Box>
            <Typography variant="body2" fontWeight={600} sx={{ mb: 0.75 }}>
              Tags (optional)
            </Typography>
            <TagsInput
              tags={form.tags}
              onAddTag={handleAddTag}
              onRemoveTag={handleRemoveTag}
            />
            {errors.tags && (
              <Typography variant="caption" color="error">
                {errors.tags}
              </Typography>
            )}
          </Box>
        </Box>

        <Divider sx={{ mt: 2 }} />
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSave}>
          Save Row
        </Button>
      </DialogActions>
    </Dialog>
  );
}

EditBulkFreelanceJobRowModal.propTypes = {
  open: PropTypes.bool.isRequired,
  row: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};

export default React.memo(EditBulkFreelanceJobRowModal);
