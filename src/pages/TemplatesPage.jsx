import React, { useCallback, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CircularProgress,
  Container,
  Divider,
  Grid,
  Paper,
  Typography,
  useTheme,
} from "@mui/material";
import { CloudDownload, Description, TableChart } from "@mui/icons-material";
import BackButton from "../components/core/BackButton";
import Heading from "../components/Heading";
import AppAlert from "../components/AppAlert";
import useAppCss from "../hooks/useAppCss";
import { downloadBulkTemplate } from "../services/JobService";
import { downloadBulkFreelanceTemplate } from "../services/FreelanceJobService";

const TEMPLATES = [
  {
    id: "bulk-job",
    title: "Bulk Job Creation Template",
    fileName: "bulk-job-creation-template.xlsx",
    description:
      "Excel template for creating regular government/public jobs in bulk.",
    downloadFn: downloadBulkTemplate,
  },
  {
    id: "bulk-freelance-job-v2",
    title: "Bulk Freelance Job Creation Template",
    fileName: "bulk-freelance-job-creation-template-v2.xlsx",
    description:
      "Excel template for creating freelance jobs in bulk with separate Markdown JD files.",
    downloadFn: downloadBulkFreelanceTemplate,
  },
];

function TemplatesPage() {
  const theme = useTheme();
  const { GlobalPaperCss } = useAppCss();
  const [downloadingId, setDownloadingId] = useState(null);
  const [alert, setAlert] = useState(null);

  const handleDownload = useCallback(async (template) => {
    setAlert(null);
    setDownloadingId(template.id);
    try {
      const response = await template.downloadFn();
      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = globalThis.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", template.fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      globalThis.URL.revokeObjectURL(url);
    } catch {
      setAlert({
        type: "error",
        message: `Failed to download ${template.fileName}. Please try again.`,
      });
    } finally {
      setDownloadingId(null);
    }
  }, []);

  return (
    <Container maxWidth="xl" sx={{ my: 1 }}>
      <BackButton />
      <Paper sx={GlobalPaperCss} variant="elevation" elevation={2}>
        <Heading
          Icon={Description}
          color={theme.palette.primary.main}
          iconColor={theme.palette.warning.main}
          text="Templates"
        />

        <Divider />

        <AppAlert
          alert={alert}
          handleAlertOnClose={() => setAlert(null)}
          type={alert?.type}
        />

        <Grid container spacing={2.5} sx={{ mt: 2 }}>
          {TEMPLATES.map((template) => {
            const isLoading = downloadingId === template.id;
            return (
              <Grid key={template.id} size={{ xs: 12, md: 6 }}>
                <Card
                  variant="outlined"
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    borderRadius: 2,
                    borderColor: theme.palette.divider,
                  }}
                >
                  <CardContent>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        mb: 1.5,
                      }}
                    >
                      <TableChart color="primary" fontSize="large" />
                      <Box>
                        <Typography variant="h6" fontWeight={700}>
                          {template.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {template.fileName}
                        </Typography>
                      </Box>
                    </Box>

                    <Typography variant="body2" color="text.secondary">
                      {template.description}
                    </Typography>
                  </CardContent>

                  <CardActions
                    sx={{ justifyContent: "flex-end", px: 2, pb: 2 }}
                  >
                    <Button
                      variant="contained"
                      size="small"
                      disabled={Boolean(downloadingId)}
                      startIcon={
                        isLoading ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : (
                          <CloudDownload fontSize="small" />
                        )
                      }
                      onClick={() => handleDownload(template)}
                    >
                      {isLoading ? "Downloading..." : "Download"}
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </Paper>
    </Container>
  );
}

export default React.memo(TemplatesPage);
