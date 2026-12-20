import React, { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  Typography,
} from "@mui/material";
import {
  Check,
  Close,
  Refresh,
  Sell,
  Share,
  Visibility,
} from "@mui/icons-material";
import PropTypes from "prop-types";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import dayjs from "dayjs";
import useAppCss from "../../hooks/useAppCss";
import useViews from "../../hooks/core/useViews";
import AppDialogTitle from "../core/AppDialogTitle";
import AppTooltip from "../core/AppTooltip";
import CircularProgressLoader from "../CircluarProgressLoader";
import FlexBox from "../styled/FlexBox";
import ShareDialog from "../core/ShareDialog";

function ViewFreelanceJobModal({
  isOpen = false,
  onClose = () => {},
  jobDetails = {},
}) {
  const { GlobalNormalChipCss, GlobalChipCss } = useAppCss();
  const [showShareDialog, setShowShareDialog] = useState(false);
  const {
    isLoading,
    isRefreshing,
    viewsDetails,
    handleGetPageViews,
    handleRefreshPageViews,
  } = useViews("/freelance-jobs");

  const jobId = jobDetails?.id;

  useEffect(() => {
    if (isOpen && jobId) {
      handleGetPageViews(jobId);
    }
  }, [jobId, isOpen, handleGetPageViews]);

  const refreshView = useCallback(async () => {
    if (isOpen && jobId) {
      await handleRefreshPageViews(jobId);
    }
  }, [jobId, isOpen, handleRefreshPageViews]);

  if (!isOpen || !jobDetails) return null;

  if (isLoading) {
    return (
      <CircularProgressLoader
        text="We're loading some of the data related to this freelance job, please wait..."
        takeHeight
      />
    );
  }

  const shareUrl =
    import.meta.env.VITE_PRODUCTION_ADMIN_PANEL_URL ||
    globalThis.location.origin;

  return (
    <>
      <Dialog
        maxWidth="lg"
        fullWidth
        open={isOpen}
        onClose={onClose}
        scroll="paper"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <AppDialogTitle
          Icon={<Visibility fontSize="small" />}
          title="Freelance Job Details"
          onClose={onClose}
        />

        <DialogContent sx={{ mt: 2 }}>
          <Box
            component="div"
            sx={{
              mb: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1.5,
            }}
          >
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              {jobDetails.title}
            </Typography>

            <Box component="div" sx={{ display: "flex", gap: 1 }}>
              <Chip
                label={jobDetails.isActive ? "Active" : "In-Active"}
                sx={(theme) => ({
                  ...GlobalNormalChipCss,
                  color: jobDetails.isActive
                    ? theme.palette.success.main
                    : theme.palette.error.main,
                  backgroundColor: "white",
                  border: jobDetails.isActive
                    ? `1px solid ${theme.palette.success.main}`
                    : `1px solid ${theme.palette.error.main}`,
                  outline: "none",
                  fontWeight: 700,
                  fontFamily: "Roboto, Arial, sans-serif",
                  textTransform: "uppercase",
                })}
                icon={
                  jobDetails.isActive ? (
                    <Check fontSize="small" color="success" />
                  ) : (
                    <Close fontSize="small" color="error" />
                  )
                }
              />

              <Chip
                label={`${viewsDetails?.views ?? 0} Views`}
                sx={(theme) => ({
                  ...GlobalNormalChipCss,
                  color: theme.palette.success.main,
                  backgroundColor: "white",
                  border: `1px solid ${theme.palette.success.main}`,
                  outline: "none",
                  fontWeight: 700,
                  fontFamily: "Roboto, Arial, sans-serif",
                  textTransform: "uppercase",
                })}
                icon={<Visibility fontSize="small" color="success" />}
              />
            </Box>
          </Box>

          <FlexBox sx={{ flexDirection: "column", mb: 1.5, pl: 0.5, gap: 0.5 }}>
            <Typography
              variant="body1"
              sx={{ fontWeight: 700, fontFamily: "Roboto, Arial, sans-serif" }}
            >
              Freelance Job ID: {jobDetails.id}
            </Typography>

            {jobDetails.createdBy && (
              <Typography
                variant="body1"
                sx={{ fontWeight: 700, fontFamily: "Roboto, Arial, sans-serif" }}
              >
                Created By: {jobDetails.createdBy}
              </Typography>
            )}

            {jobDetails.createdAt && (
              <Typography
                variant="body1"
                sx={{ fontWeight: 700, fontFamily: "Roboto, Arial, sans-serif" }}
              >
                Post Date:{" "}
                {dayjs(jobDetails.createdAt).format("DD-MM-YYYY hh:mm A")}
              </Typography>
            )}

          </FlexBox>

          {jobDetails.tags && (
            <Box
              component="div"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 1.5,
                flexWrap: "wrap",
              }}
            >
              {jobDetails.tags
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean)
                .map((item) => (
                  <Chip
                    label={item}
                    key={item}
                    sx={{
                      ...GlobalChipCss,
                      fontFamily: "Roboto, Arial, sans-serif",
                    }}
                    icon={<Sell fontSize="small" color="success" />}
                  />
                ))}
            </Box>
          )}

          <FlexBox sx={{ justifyContent: "flex-end", alignItems: "center" }}>
            <AppTooltip
              title="Click here to refresh the view count of this freelance job."
              placement="left-end"
            >
              <Chip
                label="Refresh"
                sx={(theme) => ({
                  ...GlobalNormalChipCss,
                  border: `1px solid ${theme.palette.primary.main}`,
                  backgroundColor: "transparent",
                  color: theme.palette.primary.main,
                  fontWeight: 700,
                })}
                icon={
                  isRefreshing ? (
                    <CircularProgress size={16} color="secondary" />
                  ) : (
                    <Refresh fontSize="small" color="primary" />
                  )
                }
                clickable
                onClick={refreshView}
              />
            </AppTooltip>
          </FlexBox>

          <Divider sx={{ my: 1.5 }} />

          <Box
            component="fieldset"
            sx={{
              borderRadius: 2,
              borderStyle: "dashed",
              mb: 1,
              borderColor: "primary.A700",
            }}
          >
            <Box component="legend">
              <Typography
                variant="body1"
                sx={{ fontWeight: 700, color: "primary.A700" }}
              >
                Job Description
              </Typography>
            </Box>

            <Box
              component="div"
              sx={{
                mb: 1,
                textAlign: "justify",
              }}
            >
              <Markdown remarkPlugins={[remarkGfm]}>
                {jobDetails.description ?? ""}
              </Markdown>
            </Box>
          </Box>
        </DialogContent>

        <Divider />

        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<Share fontSize="small" />}
            size="small"
            onClick={() => setShowShareDialog(true)}
          >
            Share
          </Button>

          <Button
            variant="outlined"
            color="error"
            startIcon={<Close fontSize="small" />}
            size="small"
            onClick={onClose}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {showShareDialog && (
        <ShareDialog
          open={showShareDialog}
          onClose={() => setShowShareDialog(false)}
          recruitmentTitle={jobDetails.title}
          recruitmentDesc={jobDetails.description}
          contentHeading="New Freelance Job Update"
          url={shareUrl}
          title="Share Window"
        />
      )}
    </>
  );
}

ViewFreelanceJobModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  jobDetails: PropTypes.object,
};

export default React.memo(ViewFreelanceJobModal);
