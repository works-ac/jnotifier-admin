import React, { useState } from "react";
import {
  Box,
  Button,
  Container,
  Divider,
  Paper,
  Typography,
  useTheme,
} from "@mui/material";
import { Add, CloudUpload, LaptopMac, QuestionMark } from "@mui/icons-material";
import {
  MaterialReactTable,
  useMaterialReactTable,
} from "material-react-table";
import useAppCss from "../hooks/useAppCss";
import Heading from "../components/Heading";
import AppAlert from "../components/AppAlert";
import ConfirmationDialog from "../components/ConfirmationDialog";
import AddFreelanceJobModal from "../components/dialogs/AddFreelanceJobModal";
import BulkFreelanceJobCreationModal from "../components/dialogs/BulkFreelanceJobCreationModal";
import EditFreelanceJobModal from "../components/dialogs/EditFreelanceJobModal";
import ViewFreelanceJobModal from "../components/dialogs/ViewFreelanceJobModal";
import useFreelanceJobs from "../hooks/features/useFreelanceJobs";
import useMRTFreelanceJobsColDefsFactory from "../hooks/mrt/useMRTFreelanceJobsColDefsFactory";

function FreelanceJobsPage() {
  const theme = useTheme();
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const { GlobalPaperCss, GlobalTableCss } = useAppCss();
  const {
    alert,
    handleAlertOnClose,
    isLoading,
    freelanceJobs,
    pagination,
    setPagination,
    paginationMetadata,
    showAddDialog,
    handleAddDialogToggle,
    fetchAllFreelanceJobs,
  } = useFreelanceJobs();

  const {
    FreelanceJobColumns: columns,
    row,
    showViewDialog,
    setShowViewDialog,
    showEditDialog,
    setShowEditDialog,
    showStatusDialog,
    setShowStatusDialog,
    showDeleteDialog,
    setShowDeleteDialog,
    dialogContent,
    loading,
    toggleStatus,
    removeFreelanceJob,
  } = useMRTFreelanceJobsColDefsFactory(fetchAllFreelanceJobs);

  const table = useMaterialReactTable({
    columns,
    data: freelanceJobs,
    ...GlobalTableCss,
    manualPagination: true,
    rowCount: paginationMetadata?.totalElements ?? 0,
    pageCount: paginationMetadata?.totalPages ?? 0,
    onPaginationChange: setPagination,
    state: { isLoading, pagination },
  });

  return (
    <>
      <Container maxWidth sx={{ my: 2 }}>
        <Paper variant="elevation" elevation={2} sx={GlobalPaperCss}>
          <Heading
            Icon={LaptopMac}
            color={theme.palette.primary.main}
            iconColor={theme.palette.warning.main}
            text="Freelance Jobs"
          />

          <Divider />

          <Box
            component="div"
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 1.5,
              my: 2,
            }}
          >
            <Button
              variant="outlined"
              color="primary"
              startIcon={<CloudUpload fontSize="small" />}
              onClick={() => setBulkModalOpen(true)}
            >
              Bulk Freelance Job Creation
            </Button>

            <Button
              variant="outlined"
              startIcon={<Add fontSize="small" />}
              color="success"
              onClick={handleAddDialogToggle}
            >
              Add Freelance Job
            </Button>
          </Box>

          <AppAlert
            alert={alert}
            handleAlertOnClose={handleAlertOnClose}
            type={alert?.type}
          />

          <Box component="div" sx={{ my: 1 }}>
            <MaterialReactTable table={table} />
          </Box>
        </Paper>
      </Container>

      {showAddDialog && (
        <AddFreelanceJobModal
          isOpen={showAddDialog}
          onClose={handleAddDialogToggle}
          onSuccess={fetchAllFreelanceJobs}
        />
      )}

      <BulkFreelanceJobCreationModal
        open={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        onSuccess={fetchAllFreelanceJobs}
      />

      {showEditDialog && (
        <EditFreelanceJobModal
          key={row?.id ?? "edit-freelance"}
          isOpen={showEditDialog}
          jobDetails={row}
          onClose={() => setShowEditDialog(false)}
          onSuccess={fetchAllFreelanceJobs}
        />
      )}

      {showViewDialog && (
        <ViewFreelanceJobModal
          isOpen={showViewDialog}
          jobDetails={row}
          onClose={() => setShowViewDialog(false)}
        />
      )}

      {showStatusDialog && (
        <ConfirmationDialog
          Icon={QuestionMark}
          heading="Confirmation"
          isLoading={loading.archive || loading.activate}
          text={
            <Typography
              sx={{ textAlign: "justify", fontWeight: 700 }}
              variant="body1"
            >
              {dialogContent}
            </Typography>
          }
          open={showStatusDialog}
          onCancel={() => setShowStatusDialog(false)}
          onSuccess={toggleStatus}
        />
      )}

      {showDeleteDialog && (
        <ConfirmationDialog
          Icon={QuestionMark}
          heading="Confirmation"
          isLoading={loading.delete}
          text={
            <Typography
              sx={{ textAlign: "justify", fontWeight: 700 }}
              variant="body1"
            >
              {dialogContent}
            </Typography>
          }
          open={showDeleteDialog}
          onCancel={() => setShowDeleteDialog(false)}
          onSuccess={removeFreelanceJob}
        />
      )}
    </>
  );
}

export default React.memo(FreelanceJobsPage);
