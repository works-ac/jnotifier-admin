import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  LinearProgress,
  Typography,
} from "@mui/material";
import { CloudUpload, UploadFile } from "@mui/icons-material";
import PropTypes from "prop-types";
import { useDispatch } from "react-redux";
import { setDisabled } from "../../redux/slices/FileUploadSlice";

function FileUpload({
  onFileChange,
  onReadyChange,
  accept = "*",
  maxSizeMB = 5,
  disabled = false,
  label = "Drag and drop or click to browse",
  validateFile,
  validateErrorMessage = "Invalid file format.",
  acceptsMultiple = false,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [fileProgress, setFileProgress] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [validationError, setValidationError] = useState(null);

  const inputRef = useRef(null);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setDisabled(isSimulating));
    return () => {
      dispatch(setDisabled(false));
    };
  }, [dispatch, isSimulating]);

  function simulateProgress(fileOrFiles) {
    if (acceptsMultiple) {
      setSelectedFiles(fileOrFiles);
    } else {
      setSelectedFile(fileOrFiles);
    }
    setIsSimulating(true);
    setFileProgress(0);
    onFileChange(fileOrFiles);
    onReadyChange?.(false);

    const duration = 1350;
    const intervalTime = 30;
    const steps = duration / intervalTime;
    const increment = 100 / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if (current >= 100) {
        clearInterval(timer);
        setFileProgress(100);
        setIsSimulating(false);
        onReadyChange?.(true);
      } else {
        setFileProgress(current);
      }
    }, intervalTime);
  }

  async function processFile(file) {
    setValidationError(null);

    if (validateFile) {
      try {
        const isValid = await validateFile(file);
        if (!isValid) {
          setValidationError(validateErrorMessage);
          if (inputRef.current) inputRef.current.value = "";
          return;
        }
      } catch (err) {
        setValidationError(err?.message ?? validateErrorMessage);
        if (inputRef.current) inputRef.current.value = "";
        return;
      }
    }

    simulateProgress(file);
  }

  async function processFiles(fileList) {
    setValidationError(null);
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    if (!acceptsMultiple) {
      await processFile(files[0]);
      return;
    }

    for (const file of files) {
      if (file.size / (1024 * 1024) > maxSizeMB) {
        setValidationError(
          `${file.name}: File exceeds maximum allowed size (${maxSizeMB} MB).`,
        );
        if (inputRef.current) inputRef.current.value = "";
        return;
      }

      if (validateFile) {
        try {
          const isValid = await validateFile(file);
          if (!isValid) {
            setValidationError(`${file.name}: ${validateErrorMessage}`);
            if (inputRef.current) inputRef.current.value = "";
            return;
          }
        } catch (err) {
          setValidationError(err?.message ?? validateErrorMessage);
          if (inputRef.current) inputRef.current.value = "";
          return;
        }
      }
    }

    simulateProgress(files);
  }

  async function handleInputChange(event) {
    await processFiles(event.target.files);
  }

  function handleDragOver(event) {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  }

  function handleDragLeave() {
    setIsDragging(false);
  }

  async function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    await processFiles(event.dataTransfer.files);
  }

  function handleZoneClick() {
    if (!disabled) inputRef.current?.click();
  }

  const isOversized = selectedFile
    ? selectedFile.size / (1024 * 1024) > maxSizeMB
    : false;

  return (
    <Box
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleZoneClick}
      sx={{
        border: "2.5px dashed",
        borderColor: isDragging ? "primary.dark" : "primary.main",
        borderRadius: 4,
        bgcolor: isDragging ? "primary.50" : "#dce8f8",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        py: 5,
        px: 3,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.2s ease",
        "&:hover": { bgcolor: disabled ? "#dce8f8" : "#cdddf5" },
      }}
    >
      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={acceptsMultiple}
        style={{ display: "none" }}
        onChange={handleInputChange}
        disabled={disabled}
      />

      {/* Cloud icon */}
      <CloudUpload sx={{ fontSize: 72, color: "primary.main" }} />

      {/* Upload button */}
      <Button
        variant="contained"
        color="primary"
        fullWidth
        disabled={disabled}
        startIcon={
          disabled ? (
            <CircularProgress size={16} color="inherit" />
          ) : (
            <UploadFile fontSize="small" />
          )
        }
        onClick={(e) => {
          e.stopPropagation();
          inputRef.current?.click();
        }}
        sx={{
          borderRadius: 8,
          py: 1.2,
          fontWeight: 700,
          fontSize: "1rem",
          maxWidth: 320,
        }}
      >
        {disabled ? "Uploading..." : "Upload"}
      </Button>

      {/* Hint + file info */}
      <Box
        component="div"
        sx={{
          display: "flex",
          alignItems: "center",
          flexDirection: "column",
          gap: 0.5,
          width: "100%",
        }}
      >
        <Typography variant="body2" color="primary" fontWeight={500}>
          {label}
        </Typography>

        {isSimulating && (
          <Box
            mt={1}
            width="100%"
            maxWidth={320}
            display="flex"
            flexDirection="column"
            gap={0.5}
          >
            <LinearProgress
              variant="determinate"
              value={fileProgress}
              sx={{ borderRadius: 2, height: 6 }}
            />
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={500}
              textAlign="center"
            >
              Processing... {Math.round(fileProgress)}%
            </Typography>
          </Box>
        )}

        {!isSimulating && acceptsMultiple && selectedFiles.length > 0 && (
          <Box
            mt={1}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 0.25,
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={700}
            >
              Selected {selectedFiles.length} file(s):{" "}
              {selectedFiles.map((f) => f.name).join(", ")}
            </Typography>
          </Box>
        )}

        {!isSimulating && !acceptsMultiple && selectedFile && (
          <Box
            mt={1}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Typography
              variant="caption"
              color="text.secondary"
              fontWeight={500}
            >
              Selected file: {selectedFile.name}
            </Typography>

            <Typography
              variant="caption"
              fontWeight={500}
              color={isOversized ? "error" : "text.secondary"}
            >
              File Size: {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
            </Typography>

            {isOversized && (
              <Typography variant="caption" color="error" fontWeight={700}>
                File exceeds maximum allowed size ({maxSizeMB} MB)
              </Typography>
            )}
          </Box>
        )}

        {validationError && (
          <Typography variant="caption" color="error" fontWeight={700} mt={0.5}>
            {validationError}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

FileUpload.propTypes = {
  onFileChange: PropTypes.func.isRequired,
  onReadyChange: PropTypes.func,
  accept: PropTypes.string,
  maxSizeMB: PropTypes.number,
  disabled: PropTypes.bool,
  label: PropTypes.string,
  validateFile: PropTypes.func,
  validateErrorMessage: PropTypes.string,
  acceptsMultiple: PropTypes.bool,
};

export default React.memo(FileUpload);
