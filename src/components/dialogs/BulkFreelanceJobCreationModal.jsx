import React from "react";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  Step,
  StepLabel,
  Stepper,
} from "@mui/material";
import {
  ArrowBack,
  ArrowForward,
  CloudUpload,
  TableChart,
} from "@mui/icons-material";
import PropTypes from "prop-types";
import { useMaterialReactTable } from "material-react-table";
import AppDialogTitle from "../core/AppDialogTitle";
import AppAlert from "../AppAlert";
import useAppCss from "../../hooks/useAppCss";
import EditBulkFreelanceJobRowModal from "./EditBulkFreelanceJobRowModal";
import BulkFreelanceExcelUploadStep from "../steps/BulkFreelanceExcelUploadStep";
import BulkFreelanceMarkdownUploadStep from "../steps/BulkFreelanceMarkdownUploadStep";
import BulkFreelanceFileMappingStep from "../steps/BulkFreelanceFileMappingStep";
import BulkFreelanceCaptchaStep from "../steps/BulkFreelanceCaptchaStep";
import useBulkFreelanceJobCreationModal, {
  MAX_BULK_FREELANCE_JOBS,
  MAX_EXCEL_SIZE_MB,
} from "../../hooks/dialogs/useBulkFreelanceJobCreationModal";
import useMRTBulkFreelanceColDefsFactory from "../../hooks/mrt/useMRTBulkFreelanceColDefsFactory";

const STEPS = [
  "Upload & Review Excel",
  "Upload JD Markdown Files",
  "Map Files to Jobs",
  "Verify Captcha & Submit",
];

function BulkFreelanceJobCreationModal({ open, onClose, onSuccess }) {
  const { GlobalTableCss } = useAppCss();
  const {
    fileInputRef,
    activeStep,
    setActiveStep,
    rows,
    validRows,
    validCount,
    invalidCount,
    skippedUploadedCount,
    fileName,
    mdFiles,
    fileMappings,
    allJobsMapped,
    handleMdFilesChange,
    handleRemoveMdFile,
    handleMapFile,
    captcha,
    setCaptcha,
    isParsing,
    isSubmitting,
    isDownloading,
    alert,
    setAlert,
    editingRow,
    setEditingRow,
    handleModalClose,
    handleDownloadTemplate,
    handleExcelFileChange,
    handleDeleteRow,
    handleSaveEditedRow,
    handleNextStep,
    handleSubmit,
  } = useBulkFreelanceJobCreationModal({ onClose, onSuccess });

  const { columns } = useMRTBulkFreelanceColDefsFactory({
    onEditRow: setEditingRow,
    onDeleteRow: handleDeleteRow,
  });

  const table = useMaterialReactTable({
    columns,
    data: rows,
    ...GlobalTableCss,
    enablePagination: true,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  });

  return (
    <>
      <Dialog open={open} maxWidth="lg" fullWidth>
        <AppDialogTitle
          title="Bulk Create Freelance Jobs"
          Icon={<TableChart fontSize="small" />}
          onClose={handleModalClose}
        />

        <DialogContent dividers>
          <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
            {STEPS.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <AppAlert
            alert={alert}
            handleAlertOnClose={() => setAlert(null)}
            type={alert?.type}
          />

          {activeStep === 0 && (
            <BulkFreelanceExcelUploadStep
              fileInputRef={fileInputRef}
              isDownloading={isDownloading}
              isParsing={isParsing}
              fileName={fileName}
              validCount={validCount}
              invalidCount={invalidCount}
              skippedUploadedCount={skippedUploadedCount}
              rows={rows}
              table={table}
              maxBulkJobs={MAX_BULK_FREELANCE_JOBS}
              maxExcelSizeMb={MAX_EXCEL_SIZE_MB}
              onDownloadTemplate={handleDownloadTemplate}
              onExcelFileChange={handleExcelFileChange}
            />
          )}

          {activeStep === 1 && (
            <BulkFreelanceMarkdownUploadStep
              validCount={validCount}
              mdFiles={mdFiles}
              isSubmitting={isSubmitting}
              onMdFilesChange={handleMdFilesChange}
              onRemoveMdFile={handleRemoveMdFile}
            />
          )}

          {activeStep === 2 && (
            <BulkFreelanceFileMappingStep
              validRows={validRows}
              mdFiles={mdFiles}
              fileMappings={fileMappings}
              onMapFile={handleMapFile}
            />
          )}

          {activeStep === 3 && (
            <BulkFreelanceCaptchaStep
              validCount={validCount}
              captcha={captcha}
              isSubmitting={isSubmitting}
              onCaptchaChange={setCaptcha}
            />
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          {activeStep > 0 && (
            <Button
              variant="outlined"
              startIcon={<ArrowBack fontSize="small" />}
              onClick={() => setActiveStep((prev) => prev - 1)}
              disabled={isSubmitting}
            >
              Back
            </Button>
          )}

          {activeStep < 3 ? (
            <Button
              variant="contained"
              endIcon={<ArrowForward fontSize="small" />}
              onClick={handleNextStep}
              disabled={
                (activeStep === 0 &&
                  (validCount === 0 || invalidCount > 0 || isParsing)) ||
                (activeStep === 1 && mdFiles.length < validCount) ||
                (activeStep === 2 && !allJobsMapped)
              }
            >
              Next
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={isSubmitting || !allJobsMapped || !captcha.trim()}
              startIcon={
                isSubmitting ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <CloudUpload fontSize="small" />
                )
              }
            >
              {isSubmitting ? "Submitting..." : `Submit (${validCount} Jobs)`}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {editingRow && (
        <EditBulkFreelanceJobRowModal
          open={Boolean(editingRow)}
          row={editingRow}
          onClose={() => setEditingRow(null)}
          onSave={handleSaveEditedRow}
        />
      )}
    </>
  );
}

BulkFreelanceJobCreationModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
};

export default React.memo(BulkFreelanceJobCreationModal);
