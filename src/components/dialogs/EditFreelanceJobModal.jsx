import React, { useCallback } from "react";
import { Edit } from "@mui/icons-material";
import PropTypes from "prop-types";
import FreelanceJobFormDialog from "./FreelanceJobFormDialog";
import { updateFreelanceJob } from "../../services/FreelanceJobService";
import useEditWindowConfig from "../../hooks/core/useEditWindowConfig";

function EditFreelanceJobModal({ isOpen, onClose, onSuccess, jobDetails }) {
  const { editWindowDays, isEditLocked } = useEditWindowConfig();
  const isLocked = isEditLocked(jobDetails?.createdAt);

  const handleUpdateRequest = useCallback(
    (payload) => updateFreelanceJob(jobDetails?.id, payload),
    [jobDetails?.id],
  );

  return (
    <FreelanceJobFormDialog
      isOpen={isOpen}
      onClose={onClose}
      onSuccess={onSuccess}
      initialData={jobDetails}
      dialogTitle="Edit Freelance Job"
      bgColor="warning.main"
      submitLabel="Update Freelance Job"
      submittingLabel="Updating…"
      submitColor="warning"
      SubmitIcon={<Edit fontSize="small" />}
      onSubmitRequest={handleUpdateRequest}
      successMessage="Freelance job updated successfully!"
      isLocked={isLocked}
      lockMessage={`Content is locked. Freelance jobs can only be edited within ${editWindowDays} days of creation.`}
    />
  );
}

EditFreelanceJobModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
  jobDetails: PropTypes.object,
};

export default React.memo(EditFreelanceJobModal);
