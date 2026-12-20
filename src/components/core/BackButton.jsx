import { ArrowBack } from "@mui/icons-material";
import { Button } from "@mui/material";
import PropTypes from "prop-types";
import React from "react";
import { useNavigate } from "react-router-dom";

function BackButton({ fallbackPath = "/settings", label = "Back", sx }) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(fallbackPath);
    }
  };

  return (
    <Button
      variant="text"
      startIcon={<ArrowBack fontSize="small" />}
      onClick={handleBack}
      size="small"
      sx={{ mb: 1.5, textTransform: "none", fontWeight: 600, ...sx }}
    >
      {label}
    </Button>
  );
}

BackButton.propTypes = {
  fallbackPath: PropTypes.string,
  label: PropTypes.string,
  sx: PropTypes.object,
};

export default React.memo(BackButton);
