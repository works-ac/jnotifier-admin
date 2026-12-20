import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import React from "react";
import useAppCss from "../../hooks/useAppCss";
import { Close, Email, Message, Subject } from "@mui/icons-material";
import useEmailLinkGenModal from "../../hooks/dialogs/useEmailLinkGenModal";
import Notes from "../Notes";

function EmailLinkGeneratorModal({ onClose, isOpen }) {
  const theme = useTheme();
  const { GlobalDialogTitle, RequiredFieldCss } = useAppCss();
  const {
    details,
    emailError,
    showCnfTxt,
    handleSubmitBtn,
    handleTextBoxOnChange,
  } = useEmailLinkGenModal();

  return (
    <Dialog maxWidth="md" open={isOpen} onClose={onClose} fullWidth>
      <Box
        sx={{
          ...GlobalDialogTitle,
          justifyContent: "center",
          flexDirection: "column",
          alignItems: "start",
          py: 0,
          rowGap: 0,
        }}
      >
        <Box
          component="div"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            width: "100%",
            p: 1,
          }}
        >
          <IconButton
            aria-label="Close"
            onClick={onClose}
            sx={(theme) => ({
              color: "white",
              borderRadius: 2,
              "&:hover": {
                color: "white",
                backgroundColor: theme.palette.error.main,
              },
            })}
          >
            <Close fontSize="medium" />
          </IconButton>
        </Box>

        <DialogTitle sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Email fontSize="small" />
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, fontFamily: "Roboto" }}
          >
            Email Link Generator
          </Typography>
        </DialogTitle>
      </Box>

      <DialogContent>
        <TextField
          label="Email"
          placeholder="Ex:- support@example.com"
          value={details.email}
          name="email"
          onChange={handleTextBoxOnChange}
          error={Boolean(emailError)}
          helperText={emailError}
          sx={{ ...RequiredFieldCss, my: 1 }}
          required
          fullWidth
          autoComplete="off"
          autoFocus
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Email fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          type="email"
        />

        <TextField
          label="Subject"
          placeholder="Application regarding job posting"
          value={details.subject}
          name="subject"
          onChange={handleTextBoxOnChange}
          fullWidth
          autoComplete="off"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Subject fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          type="text"
          sx={{ my: 1 }}
        />

        <TextField
          label="Message"
          placeholder="Please find my details attached."
          value={details.message}
          name="message"
          onChange={handleTextBoxOnChange}
          fullWidth
          autoComplete="off"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Message fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          multiline
          sx={{ my: 1 }}
        />

        {showCnfTxt && (
          <Box component="div" sx={{ my: 1 }}>
            <Typography
              variant="body1"
              color="success"
              sx={{ fontWeight: 700 }}
            >
              Your link has been copied to the clipboard!!!
            </Typography>
          </Box>
        )}

        <Box component="div" sx={{ my: 1 }}>
          <Notes
            note="All the fields marked with asterisk (*) are mandatory to fill"
            noteColor={theme.palette.secondary.main}
          />
        </Box>
      </DialogContent>

      <DialogActions>
        <Button
          variant="contained"
          size="small"
          onClick={() =>
            handleSubmitBtn(details.email, details.subject, details.message)
          }
        >
          Generate
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default React.memo(EmailLinkGeneratorModal);
