import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  InputAdornment,
  Stack,
  TextField,
  useTheme,
} from "@mui/material";
import PropTypes from "prop-types";
import useAppCss from "../../hooks/useAppCss";
import {
  Add,
  Close,
  MiscellaneousServices,
  Security,
} from "@mui/icons-material";
import useAddNewServiceMasterModal from "../../hooks/dialogs/useAddNewServiceMasterModal";
import AppAlert from "../AppAlert";
import AppDialogTitle from "../core/AppDialogTitle";
import Notes from "../Notes";
import Captcha from "../Captcha";

function AddNewServiceMasterModal({ isOpen, onClose, onSuccess }) {
  const theme = useTheme();
  const { RequiredFieldCss } = useAppCss();
  const {
    handleTextboxOnChange,
    handleCaptchaChange,
    handleAlertOnClose,
    handleAddBtnClick,
    isSubmitting,
    alert,
    payload,
    captcha,
  } = useAddNewServiceMasterModal(onSuccess, onClose);

  return (
    <Dialog maxWidth="sm" fullWidth open={isOpen} onClose={onClose}>
      <AppDialogTitle
        title="Add Service"
        Icon={<MiscellaneousServices fontSize="small" />}
        onClose={onClose}
      />

      <Divider />

      <DialogContent sx={{ py: 3 }}>
        <AppAlert
          alert={alert}
          handleAlertOnClose={handleAlertOnClose}
          type={alert?.type}
        />

        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField
            label="Service Name"
            name="serviceName"
            placeholder="Enter service name"
            size="small"
            fullWidth
            required
            value={payload.serviceName}
            onChange={handleTextboxOnChange}
            disabled={isSubmitting}
            sx={RequiredFieldCss}
            inputProps={{ maxLength: 64 }}
            helperText={`${payload.serviceName.length}/64 chars (Only letters, numbers, space, (), comma, hyphen, / allowed)`}
          />

          <TextField
            label="Short Description"
            name="shortDescription"
            placeholder="Enter short description"
            size="small"
            fullWidth
            multiline
            value={payload.shortDescription}
            onChange={handleTextboxOnChange}
            disabled={isSubmitting}
            inputProps={{ maxLength: 128 }}
            helperText={`${payload.shortDescription.length}/128 chars (Only letters, numbers, space, (), comma, hyphen, /, apostrophe, period, & allowed)`}
          />

          <Captcha />

          <TextField
            label="Captcha"
            name="captcha"
            placeholder="Enter the captcha code"
            size="small"
            fullWidth
            required
            value={captcha}
            onChange={handleCaptchaChange}
            disabled={isSubmitting}
            sx={RequiredFieldCss}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Security fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <Divider />

          <Notes
            note="Service name can be at most 64 characters and can only contain letters, numbers, spaces, parentheses (), commas (,), hyphens (-), and forward slashes (/)."
            noteColor={theme.palette.secondary.main}
          />

          <Notes
            note="Short description can be at most 128 characters and can only contain letters, numbers, spaces, parentheses (), commas (,), hyphens (-), forward slashes (/), apostrophes ('), periods (.), and ampersands (&)."
            noteColor={theme.palette.secondary.main}
          />
        </Stack>
      </DialogContent>

      <Divider />

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          variant="outlined"
          color="error"
          size="small"
          startIcon={<Close fontSize="small" />}
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          color="success"
          size="small"
          startIcon={
            isSubmitting ? (
              <CircularProgress
                size={16}
                sx={{ color: theme.palette.common.white }}
              />
            ) : (
              <Add fontSize="small" />
            )
          }
          onClick={handleAddBtnClick}
          disabled={isSubmitting}
        >
          Add
        </Button>
      </DialogActions>
    </Dialog>
  );
}

AddNewServiceMasterModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
};

export default AddNewServiceMasterModal;
