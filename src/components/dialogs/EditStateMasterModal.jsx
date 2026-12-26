import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  FormControlLabel,
  InputAdornment,
  Stack,
  Switch,
  TextField,
  useTheme,
} from "@mui/material";
import PropTypes from "prop-types";
import useAppCss from "../../hooks/useAppCss";
import { Close, Edit, Security } from "@mui/icons-material";
import useEditStateMasterModal from "../../hooks/dialogs/useEditStateMasterModal";
import AppAlert from "../AppAlert";
import AppDialogTitle from "../core/AppDialogTitle";
import Notes from "../Notes";
import Captcha from "../Captcha";

function EditStateMasterModal({ isOpen, onClose, onSuccess, stateDetails }) {
  const theme = useTheme();
  const { RequiredFieldCss } = useAppCss();
  const {
    handleTextboxOnChange,
    handleActiveToggle,
    handleCaptchaChange,
    handleAlertOnClose,
    handleUpdateBtnClick,
    isSubmitting,
    alert,
    payload,
    captcha,
  } = useEditStateMasterModal(stateDetails, onSuccess, onClose);

  return (
    <Dialog maxWidth="sm" fullWidth open={isOpen} onClose={onClose}>
      <AppDialogTitle
        title="Edit State"
        Icon={<Edit fontSize="small" />}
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
            label="State Name"
            name="stateName"
            placeholder="Enter state name"
            size="small"
            fullWidth
            required
            value={payload.stateName}
            onChange={handleTextboxOnChange}
            disabled={isSubmitting}
            sx={RequiredFieldCss}
            inputProps={{ maxLength: 48 }}
            helperText={`${payload.stateName.length}/48 chars (Only letters, numbers, and spaces allowed)`}
          />

          <TextField
            label="Capital City Name"
            name="capitalCityName"
            placeholder="Enter capital city name"
            size="small"
            fullWidth
            value={payload.capitalCityName}
            onChange={handleTextboxOnChange}
            disabled={isSubmitting}
            inputProps={{ maxLength: 48 }}
            helperText={`${payload.capitalCityName.length}/48 chars (Optional; only letters, numbers, and spaces allowed)`}
          />

          <FormControlLabel
            control={
              <Switch
                checked={Boolean(payload.isActive)}
                onChange={handleActiveToggle}
                disabled={isSubmitting}
                color="success"
              />
            }
            label="Active"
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

          <Notes
            title="Guidelines"
            notes={[
              "State name is required, can be at most 48 characters, and can only contain letters, numbers, and spaces.",
              "Capital city name is optional, can be at most 48 characters, and can only contain letters, numbers, and spaces.",
            ]}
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
          color="warning"
          size="small"
          startIcon={
            isSubmitting ? (
              <CircularProgress
                size={16}
                sx={{ color: theme.palette.common.white }}
              />
            ) : (
              <Edit fontSize="small" />
            )
          }
          onClick={handleUpdateBtnClick}
          disabled={isSubmitting}
        >
          Update
        </Button>
      </DialogActions>
    </Dialog>
  );
}

EditStateMasterModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
  stateDetails: PropTypes.object,
};

export default EditStateMasterModal;
