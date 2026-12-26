import {
  CalendarMonth,
  Check,
  Close,
  Delete,
  DeleteForever,
  Download,
  ExpandMore,
  Link,
  Refresh,
  Sell,
  Share,
  Visibility,
} from "@mui/icons-material";
import {
  Accordion,
  AccordionActions,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Divider,
  IconButton,
  Typography,
  useTheme,
} from "@mui/material";
import React, { useCallback, useEffect } from "react";
import useAppCss from "../../hooks/useAppCss";
import Markdown from "react-markdown";
import CircularProgressLoader from "../../components/CircluarProgressLoader";
import PropTypes from "prop-types";
import useViews from "../../hooks/core/useViews";
import FlexBox from "../styled/FlexBox";
import AppTooltip from "../core/AppTooltip";
import remarkGfm from "remark-gfm";
import dayjs from "dayjs";
import useViewJobModal from "../../hooks/dialogs/useViewJobModal";
import ShareDialog from "../core/ShareDialog";
import AppDialogTitle from "../core/AppDialogTitle";
import ConfirmationDialog from "../ConfirmationDialog";
import { deleteJobUpdate } from "../../services/JobService";
import { toast } from "react-toastify";
import { getToastNotification } from "../../helpers";

function ViewJobModal({ isOpen = false, onClose = () => {}, jobDetails = {} }) {
  const theme = useTheme();
  const [updatesList, setUpdatesList] = React.useState(
    jobDetails?.updates || [],
  );
  const [deletingUpdateId, setDeletingUpdateId] = React.useState(null);
  const [pendingDeleteUpdate, setPendingDeleteUpdate] = React.useState(null);

  useEffect(() => {
    setUpdatesList(jobDetails?.updates || []);
  }, [jobDetails?.updates]);

  const confirmDeleteUpdate = useCallback(async () => {
    if (!pendingDeleteUpdate) return;
    const { id } = pendingDeleteUpdate;
    setDeletingUpdateId(id);
    try {
      await deleteJobUpdate(id);
      setUpdatesList((prev) =>
        prev.map((u) => (u.id === id ? { ...u, isActive: false } : u)),
      );
      setPendingDeleteUpdate(null);
      toast.success(
        "Job update deleted successfully!",
        getToastNotification({ position: "top-right" }),
      );
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to delete job update.",
        getToastNotification({ position: "top-right" }),
      );
    } finally {
      setDeletingUpdateId(null);
    }
  }, [pendingDeleteUpdate]);
  const { GlobalNormalChipCss, GlobalChipCss, GlobalAccordianCss } =
    useAppCss();
  const {
    isLoading,
    isRefreshing,
    viewsDetails,
    handleGetPageViews,
    handleRefreshPageViews,
  } = useViews("/jobs");
  const {
    handleDownloadAdvPdfBtn,
    handleShareDialogOnClose,
    handleCopyLinkBtn,
    isCopied,
    showShareDialog,
    isDownloading,
  } = useViewJobModal(jobDetails);

  useEffect(() => {
    if (isOpen && jobDetails) {
      handleGetPageViews(jobDetails.applicationId);
    }
  }, [jobDetails, isOpen]);

  const refreshView = useCallback(
    async function () {
      if (isOpen && jobDetails) {
        await handleRefreshPageViews(jobDetails.applicationId);
      }
    },
    [jobDetails, isOpen],
  );

  if (!isOpen) return null;

  if (isLoading)
    return (
      <CircularProgressLoader
        text="We're loading some of the data related to this notice, please wait..."
        takeHeight
      />
    );

  return (
    <>
      <Dialog maxWidth="lg" fullWidth open={isOpen}>
        <AppDialogTitle
          Icon={<Visibility fontSize="small" />}
          title="View details"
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
            }}
          >
            <Typography variant="h3" sx={{ fontWeight: 700 }}>
              {jobDetails.title}
            </Typography>

            <Box component="div" sx={{ display: "flex", gap: 1 }}>
              <Chip
                label={jobDetails.status ? "Active" : "In-Active"}
                sx={(theme) => ({
                  ...GlobalNormalChipCss,
                  color: jobDetails.status
                    ? theme.palette.success.main
                    : theme.palette.error.main,
                  backgroundColor: "white",
                  border: jobDetails.status
                    ? `1px solid ${theme.palette.success.main}`
                    : `1px solid ${theme.palette.error.main}`,
                  outline: "none",
                  fontWeight: 700,
                  fontFamily: "Roboto, Arial, sans-serif",
                  textTransform: "uppercase",
                })}
                icon={
                  jobDetails?.status ? (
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

              {jobDetails?.isDeleted && (
                <Chip
                  label="Deleted"
                  sx={(theme) => ({
                    ...GlobalNormalChipCss,
                    color: theme.palette.error.main,
                    backgroundColor: "white",
                    border: `1px solid ${theme.palette.error.main}`,
                    outline: "none",
                    fontWeight: 700,
                    fontFamily: "Roboto, Arial, sans-serif",
                    textTransform: "uppercase",
                  })}
                  icon={<DeleteForever fontSize="small" color="error" />}
                />
              )}
            </Box>
          </Box>

          <FlexBox sx={{ my: 1, flexDirection: "column" }}>
            <Typography
              variant="body1"
              sx={{ fontWeight: 700, fontFamily: "Roboto, Arial, sans-serif" }}
            >
              Application ID: {jobDetails?.applicationId}
            </Typography>

            {jobDetails?.advNo && (
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 700,
                  fontFamily: "Roboto, Arial, sans-serif",
                }}
              >
                Advertisement No: {jobDetails?.advNo}
              </Typography>
            )}

            <Typography
              variant="body1"
              sx={{ fontWeight: 700, fontFamily: "Roboto, Arial, sans-serif" }}
            >
              Posted on: {dayjs(jobDetails?.createdOn).format("DD-MM-YYYY")}
            </Typography>

            <Typography
              variant="body1"
              sx={{ fontWeight: 700, fontFamily: "Roboto, Arial, sans-serif" }}
            >
              Last modified date:{" "}
              {dayjs(jobDetails?.lastUpdatedOn).format("DD-MM-YYYY")}
            </Typography>
          </FlexBox>

          <Box
            component="div"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              mb: 1,
              flexWrap: "wrap",
            }}
          >
            {jobDetails.tags
              ?.split(",")
              .filter((item) => item.trim())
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

          <FlexBox sx={{ gap: 1 }}>
            <Chip
              label={jobDetails?.applicationStartDate}
              sx={GlobalChipCss}
              icon={<CalendarMonth fontSize="small" color="success" />}
            />

            <Chip
              label={jobDetails?.applicationEndDate}
              sx={GlobalChipCss}
              icon={<CalendarMonth fontSize="small" color="success" />}
            />
          </FlexBox>

          <FlexBox sx={{ justifyContent: "flex-end", alignItems: "center" }}>
            <AppTooltip
              title="Click here to refresh the view count of this job listing."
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

          <Divider sx={{ my: 1 }} />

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
                Short Description
              </Typography>
            </Box>

            <Box
              component="div"
              sx={{
                mb: 1,
                textAlign: "justify",
              }}
            >
              <Markdown rehypePlugins={[remarkGfm]}>
                {jobDetails.shortDescription}
              </Markdown>
            </Box>
          </Box>

          {jobDetails.viewPageDescription && (
            <Accordion sx={GlobalAccordianCss} defaultExpanded>
              <AccordionSummary
                aria-controls={`detailed-jobs-content`}
                id={`detailed-jobs-header`}
                expandIcon={<ExpandMore fontSize="small" />}
              >
                <Typography
                  variant="h6"
                  sx={{
                    textTransform: "uppercase",
                    fontWeight: 700,
                    color: theme.palette.primary.A700,
                  }}
                >
                  Detailed Advertisement
                </Typography>
              </AccordionSummary>

              <AccordionDetails>
                <Box
                  component="div"
                  sx={{ mb: 2, fontFamily: "Arial", textAlign: "justify" }}
                >
                  <Markdown remarkPlugins={[remarkGfm]}>
                    {jobDetails?.viewPageDescription}
                  </Markdown>
                </Box>
              </AccordionDetails>
            </Accordion>
          )}

          {updatesList?.length > 0 && (
            <Accordion sx={GlobalAccordianCss} defaultExpanded>
              <AccordionSummary
                aria-controls="admin-updates-content"
                id="admin-updates-header"
                expandIcon={<ExpandMore fontSize="small" />}
              >
                <Typography
                  variant="h6"
                  sx={{
                    textTransform: "uppercase",
                    fontWeight: 700,
                    color: theme.palette.primary.A700,
                  }}
                >
                  Updates ({updatesList.length})
                </Typography>
              </AccordionSummary>

              <AccordionDetails>
                {updatesList.map((u, index) => (
                  <Accordion
                    key={u.id ?? index}
                    variant="outlined"
                    defaultExpanded={index === updatesList.length - 1}
                    sx={{
                      mb: 1.5,
                      borderRadius: 1.5,
                      "&:before": { display: "none" },
                      "&:last-child": { mb: 0 },
                    }}
                  >
                    <AccordionSummary
                      aria-controls={`admin-update-${index + 1}-content`}
                      id={`admin-update-${index + 1}-header`}
                      expandIcon={<ExpandMore fontSize="small" />}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          gap: 0.25,
                          flexWrap: "wrap",
                        }}
                      >
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 700,
                            color: theme.palette.primary.main,
                          }}
                        >
                          Update {index + 1}
                        </Typography>

                        <FlexBox
                          sx={{
                            gap: 1,
                            flexWrap: "wrap",
                            alignItems: "center",
                            px: 0.5,
                          }}
                        >
                          {u.createdAt && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ fontWeight: 700 }}
                            >
                              Posted on:
                            </Typography>
                          )}

                          {u.createdAt && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {dayjs(u.createdAt).format(
                                "DD MMM YYYY, hh:mm A",
                              )}
                            </Typography>
                          )}

                          <Chip
                            size="small"
                            label={u.isActive ? "Active" : "Inactive"}
                            color={u.isActive ? "success" : "error"}
                            variant="outlined"
                            sx={{ fontSize: "12px", borderRadius: 2 }}
                          />
                        </FlexBox>
                      </Box>
                    </AccordionSummary>

                    <AccordionDetails>
                      <Markdown remarkPlugins={[remarkGfm]}>
                        {u.content}
                      </Markdown>
                    </AccordionDetails>

                    <AccordionActions>
                      <AppTooltip title="Delete Update" placement="top">
                        <IconButton
                          color="error"
                          size="small"
                          disabled={deletingUpdateId === u.id || !u.isActive}
                          onClick={() =>
                            setPendingDeleteUpdate({
                              id: u.id,
                              number: index + 1,
                            })
                          }
                          aria-label={`Delete Update ${index + 1}`}
                        >
                          {deletingUpdateId === u.id ? (
                            <CircularProgress size={16} color="error" />
                          ) : (
                            <Delete fontSize="small" />
                          )}
                        </IconButton>
                      </AppTooltip>
                    </AccordionActions>
                  </Accordion>
                ))}
              </AccordionDetails>
            </Accordion>
          )}
        </DialogContent>

        <DialogActions sx={{ backgroundColor: "secondary.A50" }}>
          <Button
            variant="outlined"
            color="success"
            disabled={isDownloading || !jobDetails?.advUri}
            startIcon={
              isDownloading ? (
                <CircularProgress size={16} color="secondary" />
              ) : (
                <Download fontSize="small" />
              )
            }
            size="small"
            onClick={handleDownloadAdvPdfBtn}
          >
            Download Advertisement PDF
          </Button>

          <Button
            variant="outlined"
            color="primary"
            startIcon={<Share fontSize="small" />}
            size="small"
            onClick={handleShareDialogOnClose}
          >
            Share
          </Button>

          <Button
            variant="outlined"
            color={isCopied ? "success" : "secondary"}
            startIcon={
              isCopied ? <Check fontSize="small" /> : <Link fontSize="small" />
            }
            onClick={() =>
              handleCopyLinkBtn(
                import.meta.env.VITE_PRODUCTION_ADMIN_PANEL_URL +
                  "/jobs/" +
                  jobDetails?.applicationId,
              )
            }
            size="small"
          >
            {isCopied ? "Copied" : "Copy Job Link"}
          </Button>
        </DialogActions>
      </Dialog>

      {showShareDialog && (
        <ShareDialog
          onClose={handleShareDialogOnClose}
          open={showShareDialog}
          recruitmentDesc={jobDetails?.shortDescription}
          recruitmentTitle={jobDetails?.title}
          url={
            import.meta.env.VITE_PRODUCTION_ADMIN_PANEL_URL +
            "/jobs/" +
            jobDetails?.applicationId
          }
          title="Share Window"
        />
      )}
      <ConfirmationDialog
        open={Boolean(pendingDeleteUpdate)}
        isLoading={Boolean(deletingUpdateId)}
        Icon={DeleteForever}
        heading="Confirm Delete Update"
        text={`Are you sure you want to delete Update ${pendingDeleteUpdate?.number}?`}
        onCancel={() => {
          if (!deletingUpdateId) setPendingDeleteUpdate(null);
        }}
        onSuccess={confirmDeleteUpdate}
      />
    </>
  );
}

ViewJobModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  jobDetails: PropTypes.object,
};

export default ViewJobModal;
