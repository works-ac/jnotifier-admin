import React, { useCallback, useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import {
  CalendarMonth,
  Email,
  Feedback,
  Message,
  Person,
  ReportProblem,
} from "@mui/icons-material";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import AppDialogTitle from "../core/AppDialogTitle";
import AppAlert from "../AppAlert";
import ConfirmationDialog from "../ConfirmationDialog";
import CircularProgressLoader from "../CircluarProgressLoader";
import useAppAlert from "../../hooks/useAppAlert";
import {
  getFeedbackById,
  markFeedbackAsAbusive,
} from "../../services/FeedbackService";
import { getToastNotification } from "../../helpers";

function ViewFeedBack({
  open = false,
  onClose = () => {},
  feedbackId = null,
  onFeedbackUpdated = () => {},
}) {
  const { alert, handleAlertOnClose, reset, showErrorMsg } = useAppAlert();
  const [feedback, setFeedback] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMarkingAbuse, setIsMarkingAbuse] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const loadFeedback = useCallback(async () => {
    if (!feedbackId) return;
    setIsLoading(true);
    reset();

    try {
      const res = await getFeedbackById(feedbackId);
      setFeedback(res?.data?.data?.feedback || null);
    } catch (err) {
      setFeedback(null);
      showErrorMsg(err);
    } finally {
      setIsLoading(false);
    }
  }, [feedbackId, reset, showErrorMsg]);

  useEffect(() => {
    if (open && feedbackId) {
      void loadFeedback();
    } else if (!open) {
      setFeedback(null);
      setConfirmOpen(false);
      reset();
    }
  }, [open, feedbackId]);

  const handleConfirmMarkAbuse = useCallback(async () => {
    if (!feedback?.id) return;
    setIsMarkingAbuse(true);
    try {
      const res = await markFeedbackAsAbusive(feedback.id);
      const updated = res?.data?.data?.feedback;
      setFeedback((prev) =>
        updated || (prev ? { ...prev, abusive: true } : prev),
      );
      setConfirmOpen(false);
      toast.success(
        res?.data?.data?.message || "Feedback marked as abusive/offensive.",
        getToastNotification({ position: "top-right" }),
      );
      onFeedbackUpdated();
    } catch (err) {
      setConfirmOpen(false);
      showErrorMsg(err);
    } finally {
      setIsMarkingAbuse(false);
    }
  }, [feedback?.id, onFeedbackUpdated, showErrorMsg]);

  const role = feedback?.userRole || "ROLE_USER";

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="sm"
        fullWidth
        scroll="paper"
      >
        <AppDialogTitle
          title={feedback?.id ? `Feedback #${feedback.id}` : "Feedback Details"}
          Icon={<Feedback fontSize="small" />}
          onClose={onClose}
        />

        <DialogContent dividers>
          <AppAlert
            alert={alert}
            handleAlertOnClose={handleAlertOnClose}
            type={alert?.type}
          />

          {isLoading && (
            <Box sx={{ py: 4 }}>
              <CircularProgressLoader text="Loading feedback details..." />
            </Box>
          )}

          {feedback && (
            <Stack spacing={2.5}>
              <Grid
                container
                spacing={2}
                sx={{ justifyContent: "space-between" }}
              >
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "center" }}
                  >
                    <Person fontSize="small" color="action" />

                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Submitted By
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 700, wordBreak: "break-all" }}
                      >
                        {feedback.submittedBy || "—"} (
                        {role.replace("ROLE_", "")})
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "center" }}
                  >
                    <Email fontSize="small" color="action" />

                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Email
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{ wordBreak: "break-all", fontWeight: 700 }}
                      >
                        {feedback.email || "—"}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "center" }}
                  >
                    <CalendarMonth fontSize="small" color="action" />

                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Submitted On
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 700, wordBreak: "break-all" }}
                      >
                        {feedback.createdAt
                          ? dayjs(feedback.createdAt).format(
                              "DD MMM YYYY, hh:mm A",
                            )
                          : "—"}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: "center" }}
                  >
                    <Feedback fontSize="small" color="action" />

                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Feedback Type
                      </Typography>

                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 700, wordBreak: "break-all" }}
                        color={feedback.abusive ? "error" : "textPrimary"}
                      >
                        {feedback.abusive
                          ? "Marked as Abusive / Offensive"
                          : "Normal"}
                      </Typography>
                    </Box>
                  </Stack>
                </Grid>
              </Grid>

              <Stack
                direction="column"
                sx={{ justifyContent: "center" }}
                spacing={1}
              >
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: "center" }}
                >
                  <Message fontSize="small" color="action" />

                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Message
                    </Typography>
                  </Box>
                </Stack>

                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    bgcolor: "action.hover",
                    borderRadius: 1.5,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
                  >
                    {feedback.message}
                  </Typography>
                </Paper>
              </Stack>
            </Stack>
          )}
        </DialogContent>

        <DialogActions>
          <Button
            variant="contained"
            color="error"
            size="small"
            startIcon={
              isMarkingAbuse ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <ReportProblem fontSize="small" />
              )
            }
            disabled={
              isLoading || isMarkingAbuse || !feedback || feedback.abusive
            }
            onClick={() => setConfirmOpen(true)}
          >
            {feedback?.abusive
              ? "Already Marked Abusive"
              : "Mark as Abuse / Offensive"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmationDialog
        open={confirmOpen}
        heading="Mark Feedback as Abusive"
        Icon={ReportProblem}
        text="Are you sure you want to mark this feedback as abusive/offensive?"
        isLoading={isMarkingAbuse}
        onSuccess={handleConfirmMarkAbuse}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}

export default React.memo(ViewFeedBack);
