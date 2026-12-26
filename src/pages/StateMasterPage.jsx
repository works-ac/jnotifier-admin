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
import { Add, LocationCity, QuestionMark } from "@mui/icons-material";
import useMRTStateMasterColDefsFactory from "../hooks/mrt/useMRTStateMasterColDefsFactory";
import {
  MaterialReactTable,
  useMaterialReactTable,
} from "material-react-table";
import useStateMaster from "../hooks/features/useStateMaster";
import AppAlert from "../components/AppAlert";
import FlexBox from "../components/styled/FlexBox";
import AddNewStateMasterModal from "../components/dialogs/AddNewStateMasterModal";
import EditStateMasterModal from "../components/dialogs/EditStateMasterModal";
import ConfirmationDialog from "../components/ConfirmationDialog";

function StateMasterPage() {
  const theme = useTheme();
  const { GlobalPaperCss, GlobalTableCss } = useAppCss();
  const {
    handleAlertOnClose,
    setPagination,
    fetchAllStates,
    handleAddDialogOnToggle,
    showAddDialog,
    alert,
    isLoading,
    states,
    pagination,
    paginationMetadata,
  } = useStateMaster();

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
    deactivateState,
    activateState,
    removeState,
  } = useMRTStateMasterColDefsFactory(fetchAllStates);

  const table = useMaterialReactTable({
    columns,
    data: states,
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
            Icon={LocationCity}
            color={theme.palette.primary.main}
            iconColor={theme.palette.warning.main}
            text="State Master"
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
        <AddNewStateMasterModal
          isOpen={showAddDialog}
          onClose={handleAddDialogOnToggle}
          onSuccess={fetchAllStates}
        />
      )}

      {showEditDialog && (
        <EditStateMasterModal
          key={row?.id}
          isOpen={showEditDialog}
          stateDetails={row}
          onClose={() => setShowEditDialog(false)}
          onSuccess={fetchAllStates}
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
          onSuccess={row?.isActive ? deactivateState : activateState}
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
          onSuccess={removeState}
        />
      )}
    </>
  );
}

export default StateMasterPage;
