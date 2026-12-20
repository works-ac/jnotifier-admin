import React from "react";
import { Add } from "@mui/icons-material";
import PropTypes from "prop-types";
import FreelanceJobFormDialog from "./FreelanceJobFormDialog";
import { createFreelanceJob } from "../../services/FreelanceJobService";

function AddFreelanceJobModal({ isOpen, onClose, onSuccess }) {
  return (
    <FreelanceJobFormDialog
      isOpen={isOpen}
      onClose={onClose}
      onSuccess={onSuccess}
      dialogTitle="Add Freelance Job"
      bgColor="primary.main"
      submitLabel="Create Freelance Job"
      submittingLabel="Creating…"
      submitColor="success"
      SubmitIcon={<Add fontSize="small" />}
      onSubmitRequest={createFreelanceJob}
      successMessage="Freelance job created successfully!"
    />
  );
}

AddFreelanceJobModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
};

export default React.memo(AddFreelanceJobModal);
