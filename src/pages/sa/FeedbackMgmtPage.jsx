import React, { useCallback, useState } from "react";
import { Container, Divider, Paper, useTheme } from "@mui/material";
import { Feedback } from "@mui/icons-material";
import {
  MaterialReactTable,
  useMaterialReactTable,
} from "material-react-table";
import Heading from "../../components/Heading";
import AppAlert from "../../components/AppAlert";
import useAppCss from "../../hooks/useAppCss";
import useFeedbackMgmt from "../../hooks/features/useFeedbackMgmt";
import useMRTFeedbackColDefsFactory from "../../hooks/mrt/useMRTFeedbackColDefsFactory";
import ViewFeedBack from "../../components/dialogs/ViewFeedBack";

function FeedbackMgmtPage() {
  const theme = useTheme();
  const { GlobalPaperCss, GlobalTableCss } = useAppCss();
  const [selectedFeedbackId, setSelectedFeedbackId] = useState(null);
  const {
    alert,
    handleAlertOnClose,
    feedbacks,
    isLoading,
    pagination,
    setPagination,
    paginationMetadata,
    fetchFeedbacks,
  } = useFeedbackMgmt();

  const handleViewFeedback = useCallback((feedback) => {
    setSelectedFeedbackId(feedback?.id ?? null);
  }, []);

  const handleCloseViewDialog = useCallback(() => {
    setSelectedFeedbackId(null);
  }, []);

  const handleFeedbackUpdated = useCallback(() => {
    fetchFeedbacks(pagination.pageIndex, pagination.pageSize);
  }, [fetchFeedbacks, pagination.pageIndex, pagination.pageSize]);

  const { columns } = useMRTFeedbackColDefsFactory({
    onViewFeedback: handleViewFeedback,
  });

  const table = useMaterialReactTable({
    columns,
    data: feedbacks,
    ...GlobalTableCss,
    manualPagination: true,
    rowCount: paginationMetadata?.totalElements ?? 0,
    pageCount: paginationMetadata?.totalPages ?? 0,
    onPaginationChange: setPagination,
    state: { isLoading, pagination },
  });

  return (
    <Container maxWidth="xl" sx={{ my: 1 }}>
      <Paper sx={GlobalPaperCss} variant="elevation" elevation={2}>
        <Heading
          Icon={Feedback}
          color={theme.palette.primary.main}
          iconColor={theme.palette.warning.main}
          text="Feedback Management"
        />

        <Divider sx={{ mb: 2 }} />

        <AppAlert
          alert={alert}
          handleAlertOnClose={handleAlertOnClose}
          type={alert?.type}
        />

        <MaterialReactTable table={table} />
      </Paper>

      <ViewFeedBack
        open={Boolean(selectedFeedbackId)}
        feedbackId={selectedFeedbackId}
        onClose={handleCloseViewDialog}
        onFeedbackUpdated={handleFeedbackUpdated}
      />
    </Container>
  );
}

export default React.memo(FeedbackMgmtPage);
