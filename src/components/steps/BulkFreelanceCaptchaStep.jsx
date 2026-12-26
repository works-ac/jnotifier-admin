import React from "react";
import {
  Box,
  Divider,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { Security } from "@mui/icons-material";
import PropTypes from "prop-types";
import Captcha from "../Captcha";
import useAppCss from "../../hooks/useAppCss";

function BulkFreelanceCaptchaStep({
  validCount,
  captcha,
  isSubmitting,
  onCaptchaChange,
}) {
  const { RequiredFieldCss } = useAppCss();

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
          Step 4: Verify Captcha &amp; Submit
        </Typography>
        <Typography variant="body2" color="text.secondary">
          All {validCount} job(s) are mapped. Enter the captcha below to create
          them.
        </Typography>
      </Paper>

      <Divider />

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <Captcha />

        <TextField
          label="Captcha Code"
          name="captcha"
          placeholder="Ex:- edh26w"
          value={captcha}
          onChange={(e) => onCaptchaChange(e.target.value)}
          fullWidth
          required
          disabled={isSubmitting}
          sx={RequiredFieldCss}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Security fontSize="small" color="primary" />
                </InputAdornment>
              ),
            },
          }}
          helperText="Please enter the captcha characters shown above."
        />
      </Box>
    </Box>
  );
}

BulkFreelanceCaptchaStep.propTypes = {
  validCount: PropTypes.number.isRequired,
  captcha: PropTypes.string.isRequired,
  isSubmitting: PropTypes.bool.isRequired,
  onCaptchaChange: PropTypes.func.isRequired,
};

export default React.memo(BulkFreelanceCaptchaStep);
