import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Container,
  Divider,
  Grid,
  Paper,
  Typography,
  useTheme,
} from "@mui/material";
import React from "react";
import useAppCss from "../../hooks/useAppCss";
import Heading from "../../components/Heading";
import { Email, Settings, WhatsApp } from "@mui/icons-material";
import FlexBox from "../../components/styled/FlexBox";
import useUtilities from "../../hooks/features/useUtilities";
import BackButton from "../../components/core/BackButton";
import WhatsAppLinkGeneratorModal from "../../components/dialogs/WhatsAppLinkGeneratorModal";
import EmailLinkGeneratorModal from "../../components/dialogs/EmailLinkGeneratorModal";

function UtilitiesPage() {
  const theme = useTheme();
  const { GlobalPaperCss } = useAppCss();
  const {
    handleWhatsAppLinkGenDialog,
    showWhatsAppLinkGenDialog,
    handleEmailLinkGenDialog,
    showEmailLinkGenDialog,
  } = useUtilities();

  return (
    <>
      <Container maxWidth="xl" sx={{ my: 1 }}>
        <BackButton />

        <Paper sx={GlobalPaperCss} variant="elevation" elevation={2}>
          <Heading
            Icon={Settings}
            color={theme.palette.primary.main}
            iconColor={theme.palette.warning.main}
            text="Utilities Page"
          />

          <Divider />

          <Typography
            variant="h6"
            sx={{ my: 1, textAlign: "justify", fontWeight: 700 }}
          >
            This section contains utilities for generating sharable links for
            different communication channels such as WhatsApp and Email. You can
            use these utilities to create links that can be shared with others
            for easy communication. These links can also be used as a Apply Now
            link in your job/notice postings to allow candidates to apply for
            jobs directly through WhatsApp or Email.
          </Typography>

          <Grid container spacing={2} sx={{ justifyContent: "space-between" }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                sx={{
                  my: 2,
                  border: `1px solid ${theme.palette.secondary.main}`,
                }}
              >
                <Box
                  component="div"
                  sx={{
                    height: 120,
                    my: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <WhatsApp
                    sx={{ fontSize: 120, color: theme.palette.warning.main }}
                  />
                </Box>

                <CardContent sx={{ textAlign: "justify" }}>
                  <Typography variant="h6">
                    This utility helps you generate a sharable WhatsApp link.
                    Click on the generate button and try it now.
                  </Typography>
                </CardContent>

                <CardActionArea>
                  <FlexBox sx={{ justifyContent: "flex-end", my: 1, mr: 0.25 }}>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={handleWhatsAppLinkGenDialog}
                    >
                      Generate
                    </Button>
                  </FlexBox>
                </CardActionArea>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                sx={{
                  my: 2,
                  border: `1px solid ${theme.palette.secondary.main}`,
                }}
              >
                <Box
                  component="div"
                  sx={{
                    height: 120,
                    my: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Email
                    sx={{ fontSize: 120, color: theme.palette.warning.main }}
                  />
                </Box>

                <CardContent sx={{ textAlign: "justify" }}>
                  <Typography variant="h6">
                    This utility helps you generate a sharable Email link. Click
                    on the generate button and try it now.
                  </Typography>
                </CardContent>

                <CardActionArea>
                  <FlexBox sx={{ justifyContent: "flex-end", my: 1, mr: 0.25 }}>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={handleEmailLinkGenDialog}
                    >
                      Generate
                    </Button>
                  </FlexBox>
                </CardActionArea>
              </Card>
            </Grid>
          </Grid>
        </Paper>
      </Container>

      {showWhatsAppLinkGenDialog && (
        <WhatsAppLinkGeneratorModal
          isOpen={showWhatsAppLinkGenDialog}
          onClose={handleWhatsAppLinkGenDialog}
        />
      )}

      {showEmailLinkGenDialog && (
        <EmailLinkGeneratorModal
          isOpen={showEmailLinkGenDialog}
          onClose={handleEmailLinkGenDialog}
        />
      )}
    </>
  );
}

export default React.memo(UtilitiesPage);
