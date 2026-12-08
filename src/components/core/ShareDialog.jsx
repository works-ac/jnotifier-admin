import {
  CheckCircleOutlineOutlined,
  Close,
  ContentCopy,
  Link,
  WhatsApp,
} from "@mui/icons-material";
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from "@mui/material";
import PropTypes from "prop-types";
import React, { useMemo, useState } from "react";
import { shareOnWhatsApp, whatsAppFormatter } from "../../helpers";
import FlexBox from "../styled/FlexBox";
import AppTooltip from "./AppTooltip";

/**
 * Reusable ShareDialog component.
 *
 * Props:
 *  - open        {boolean}  Whether the dialog is visible.
 *  - onClose     {Function} Callback to close the dialog.
 *  - url         {string}   The URL to display / copy. Falls back to globalThis.location.href.
 *  - title       {string}   Optional custom dialog title.
 */
function ShareDialog({
  open,
  onClose,
  url,
  title = "Share this link",
  recruitmentTitle,
  recruitmentDesc,
  contentHeading = "New Job Update",
}) {
  const theme = useTheme();
  const shareUrl = url || globalThis.location.href;
  const whatsAppDescription = whatsAppFormatter(recruitmentDesc);

  const defaultContent = useMemo(
    () => `📢📢📢📢 ${contentHeading} 📢📢📢📢
  
  👉👉 *Job Title:* ${recruitmentTitle || ""}

  👉👉 *Job Description*

  ${whatsAppDescription}

  *CLICK THE LINK GIVEN BELOW TO APPLY 👇👇👇👇*

  🔗🔗 *${shareUrl}*`,
    [contentHeading, recruitmentTitle, whatsAppDescription, shareUrl],
  );

  const [editedContent, setEditedContent] = useState(null);
  const [copied, setCopied] = useState(false);

  const content = editedContent ?? defaultContent;

  const handleClose = () => {
    setEditedContent(null);
    setCopied(false);
    onClose();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // silently fail if clipboard is not available
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="share-dialog-title"
      aria-describedby="share-dialog-description"
      PaperProps={{
        elevation: 6,
        sx: {
          borderRadius: "12px",
          overflow: "hidden",
        },
      }}
    >
      <FlexBox sx={{ justifyContent: "flex-end", p: 1 }}>
        <Tooltip title="Close">
          <IconButton
            id="share-dialog-close-btn"
            size="small"
            onClick={handleClose}
            aria-label="close share dialog"
            sx={{
              color: theme.palette.secondary.main,
              "&:hover": {
                color: "whitesmoke",
                backgroundColor: theme.palette.error.main,
                borderRadius: 2,
              },
              transition: "color 0.25s ease",
            }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Tooltip>
      </FlexBox>

      {/* ── Header ── */}
      <DialogTitle
        id="share-dialog-title"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `1px solid ${theme.palette.secondary.A700}`,
          pb: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Link fontSize="small" sx={{ color: theme.palette.primary.A700 }} />
          <Typography
            variant="h6"
            component="span"
            sx={{
              fontWeight: 700,
              color: theme.palette.primary.main,
              fontFamily: "Inter, sans-serif",
            }}
          >
            {title}
          </Typography>
        </Box>
      </DialogTitle>

      {/* ── Content ── */}
      <DialogContent sx={{ my: 2 }}>
        <Typography
          variant="caption"
          sx={{
            display: "block",
            mb: 0.75,
            ml: 0.75,
            color: theme.palette.secondary.main,
            fontFamily: "Inter, sans-serif",
            letterSpacing: "0.03em",
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          Text
        </Typography>

        <TextField
          id="share-dialog-url-input"
          value={content}
          onChange={(e) => setEditedContent(e.target.value)}
          fullWidth
          minRows={6}
          sx={{
            textAlign: "justify",
          }}
          multiline
          helperText="You can edit and verify the text before copying or sharing it with others."
        />

        {copied && (
          <Typography
            id="share-dialog-copied-caption"
            variant="caption"
            sx={{
              display: "block",
              mt: 0.75,
              minHeight: "1.2em",
              color: theme.palette.success.main,
              fontFamily: "Inter, sans-serif",
              fontWeight: 500,
              transition: "color 0.3s ease",
              userSelect: "none",
            }}
          >
            Content copied to clipboard
          </Typography>
        )}

        <FlexBox sx={{ justifyContent: "flex-end", alignItems: "center" }}>
          <AppTooltip title="Share on WhatsApp" placement="left-end">
            <IconButton onClick={() => shareOnWhatsApp(content)}>
              <WhatsApp fontSize="small" color="success" />
            </IconButton>
          </AppTooltip>

          <AppTooltip title="Copy" placement="right-end">
            <IconButton onClick={handleCopy}>
              {copied ? (
                <CheckCircleOutlineOutlined fontSize="small" color="success" />
              ) : (
                <ContentCopy fontSize="small" color="primary" />
              )}
            </IconButton>
          </AppTooltip>
        </FlexBox>
      </DialogContent>
    </Dialog>
  );
}

ShareDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  url: PropTypes.string,
  title: PropTypes.string,
  recruitmentTitle: PropTypes.string,
  recruitmentDesc: PropTypes.string,
  contentHeading: PropTypes.string,
};

export default React.memo(ShareDialog);
