import {
  Box,
  Button,
  Container,
  Divider,
  Paper,
  Typography,
  useTheme,
} from "@mui/material";
import useAppCss from "../hooks/useAppCss";
import Heading from "../components/Heading";
import { Add, MiscellaneousServices, QuestionMark } from "@mui/icons-material";
import useMRTServiceMasterColDefsFactory from "../hooks/mrt/useMRTServiceMasterColDefsFactory";
import {
  MaterialReactTable,
  useMaterialReactTable,
} from "material-react-table";
import useServiceMaster from "../hooks/features/useServiceMaster";
import AppAlert from "../components/AppAlert";
import FlexBox from "../components/styled/FlexBox";
import AddNewServiceMasterModal from "../components/dialogs/AddNewServiceMasterModal";
import EditServiceMasterModal from "../components/dialogs/EditServiceMasterModal";
import ConfirmationDialog from "../components/ConfirmationDialog";

function ServiceMasterPage() {
  const theme = useTheme();
  const { GlobalPaperCss, GlobalTableCss } = useAppCss();
  const {
    handleAlertOnClose,
    setPagination,
    fetchAllServices,
    handleAddDialogOnToggle,
    showAddDialog,
    alert,
    isLoading,
    services,
    pagination,
    paginationMetadata,
  } = useServiceMaster();

  const {
    MRTColumns: columns,
    showDialog,
    setShowDialog,
    showDeleteDialog,
    setShowDeleteDialog,
    showEditDialog,
    setShowEditDialog,
    row,
    dialogContent,
    loading,
    deactivateService,
    activateService,
    removeService,
  } = useMRTServiceMasterColDefsFactory(fetchAllServices);

  const table = useMaterialReactTable({
    columns,
    data: services,
    ...GlobalTableCss,
    manualPagination: true,
    rowCount: paginationMetadata?.totalElements ?? 0,
    pageCount: paginationMetadata?.totalPages ?? 0,
    onPaginationChange: setPagination,
    state: { isLoading, pagination },
  });

  return (
    <>
      <Container maxWidth="xl" sx={{ my: 1 }}>
        <Paper variant="elevation" elevation={2} sx={GlobalPaperCss}>
          <Heading
            Icon={MiscellaneousServices}
            color={theme.palette.primary.main}
            iconColor={theme.palette.warning.main}
            text="Service Master"
          />

          <Divider />

          <AppAlert
            alert={alert}
            handleAlertOnClose={handleAlertOnClose}
            type={alert?.type}
          />

          <FlexBox
            sx={{ mt: 1, justifyContent: "flex-end", alignItems: "center" }}
          >
            <Button
              variant="outlined"
              color="success"
              size="small"
              startIcon={<Add fontSize="small" />}
              onClick={handleAddDialogOnToggle}
            >
              Add
            </Button>
          </FlexBox>

          <Box component="div" sx={{ my: 1 }}>
            <MaterialReactTable table={table} />
          </Box>
        </Paper>
      </Container>

      {showAddDialog && (
        <AddNewServiceMasterModal
          isOpen={showAddDialog}
          onClose={handleAddDialogOnToggle}
          onSuccess={fetchAllServices}
        />
      )}

      {showEditDialog && (
        <EditServiceMasterModal
          key={row?.id}
          isOpen={showEditDialog}
          serviceDetails={row}
          onClose={() => setShowEditDialog(false)}
          onSuccess={fetchAllServices}
        />
      )}

      {showDialog && (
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
          open={showDialog}
          onCancel={() => setShowDialog(false)}
          onSuccess={row?.isActive ? deactivateService : activateService}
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
          onSuccess={removeService}
        />
      )}
    </>
  );
}

export default ServiceMasterPage;
