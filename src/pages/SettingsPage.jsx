import {
  Build,
  ChevronRight,
  Close,
  Description,
  HelpCenter,
  ManageAccounts,
  Search,
  Settings,
} from "@mui/icons-material";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Container,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Heading from "../components/Heading";
import useAppCss from "../hooks/useAppCss";

const SETTINGS_CARDS = [
  {
    id: "utilities",
    title: "Utilities",
    description:
      "Generate sharable WhatsApp and Email links and access admin helper tools.",
    href: "/utilities",
    Icon: Build,
    colorKey: "primary",
    roles: ["ROLE_ADMIN"],
    keywords: ["utilities", "whatsapp", "email", "link", "generator", "tools"],
  },
  {
    id: "help",
    title: "Help Center",
    description:
      "Watch tutorial videos and browse guidance for using the admin panel.",
    href: "/help",
    Icon: HelpCenter,
    colorKey: "info",
    roles: ["ROLE_ADMIN", "ROLE_SUPERADMIN"],
    keywords: ["help", "center", "centre", "support", "video", "guide", "faq"],
  },
  {
    id: "templates",
    title: "Templates",
    description:
      "Download bulk job and freelance job creation Excel templates.",
    href: "/settings/templates",
    Icon: Description,
    colorKey: "warning",
    roles: ["ROLE_ADMIN", "ROLE_SUPERADMIN"],
    keywords: [
      "templates",
      "excel",
      "bulk",
      "download",
      "freelance",
      "v2",
      "xlsx",
    ],
  },
  {
    id: "account",
    title: "My Account",
    description:
      "View and update your profile details, security settings, and preferences.",
    href: "/account",
    Icon: ManageAccounts,
    colorKey: "success",
    roles: null,
    keywords: ["account", "profile", "password", "user", "security", "login"],
  },
];

function SettingsPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { GlobalPaperCss } = useAppCss();
  const { userRole } = useSelector((state) => state.auth);
  const [searchQuery, setSearchQuery] = useState("");

  const visibleCards = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return SETTINGS_CARDS.filter((card) => {
      if (card.roles && card.roles.length > 0) {
        if (!userRole || !card.roles.includes(userRole.toUpperCase())) {
          return false;
        }
      }

      if (!normalizedQuery) return true;

      return (
        card.title.toLowerCase().includes(normalizedQuery) ||
        card.description.toLowerCase().includes(normalizedQuery) ||
        card.keywords.some((kw) => kw.includes(normalizedQuery))
      );
    });
  }, [searchQuery, userRole]);

  return (
    <Container maxWidth="xl" sx={{ my: 1 }}>
      <Paper sx={GlobalPaperCss} variant="elevation" elevation={2}>
        <Heading
          Icon={Settings}
          color={theme.palette.primary.main}
          iconColor={theme.palette.warning.main}
          text="Settings"
        />

        <Divider />

        {/* Windows 10/11 style centered search box */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mt: 3,
            mb: 3,
          }}
        >
          <TextField
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find a setting"
            aria-label="Find a setting"
            size="small"
            fullWidth
            sx={{
              maxWidth: 520,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                backgroundColor: theme.palette.background.default,
                transition: theme.transitions.create([
                  "box-shadow",
                  "border-color",
                ]),
                "& fieldset": {
                  borderColor: theme.palette.divider,
                  borderBottomWidth: 2,
                },
                "&:hover fieldset": {
                  borderColor: theme.palette.primary.light,
                },
                "&.Mui-focused": {
                  backgroundColor: theme.palette.background.paper,
                  boxShadow: "0 2px 10px rgba(0, 0, 0, 0.08)",
                },
                "&.Mui-focused fieldset": {
                  borderColor: theme.palette.primary.main,
                  borderBottomWidth: 2,
                },
              },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" color="action" />
                  </InputAdornment>
                ),
                endAdornment: searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery("")}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
          />
        </Box>

        {visibleCards.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 5 }}>
            <Typography variant="h6" color="text.secondary">
              No settings found for &ldquo;{searchQuery.trim()}&rdquo;
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Try searching for Utilities, Help Center, or My Account.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={2.5} sx={{ pb: 2 }}>
            {visibleCards.map((card) => {
              const CardIcon = card.Icon;
              const accentColor =
                theme.palette[card.colorKey]?.main ||
                theme.palette.primary.main;

              return (
                <Grid key={card.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: "100%",
                      borderRadius: 2.5,
                      borderColor: "divider",
                      transition: theme.transitions.create([
                        "transform",
                        "box-shadow",
                        "border-color",
                      ]),
                      "&:hover": {
                        transform: "translateY(-2px)",
                        boxShadow: 4,
                        borderColor: accentColor,
                      },
                    }}
                  >
                    <CardActionArea
                      onClick={() => navigate(card.href)}
                      sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "stretch",
                        justifyContent: "flex-start",
                      }}
                    >
                      <CardContent
                        sx={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 2,
                          p: 2.5,
                          width: "100%",
                        }}
                      >
                        <Box
                          sx={{
                            p: 1.5,
                            borderRadius: 2,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: "action.hover",
                            color: accentColor,
                            flexShrink: 0,
                          }}
                        >
                          <CardIcon fontSize="large" />
                        </Box>

                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 1,
                            }}
                          >
                            <Typography
                              variant="h6"
                              sx={{ fontWeight: 700 }}
                              color="text.primary"
                            >
                              {card.title}
                            </Typography>
                            <ChevronRight
                              fontSize="small"
                              color="action"
                              sx={{ flexShrink: 0 }}
                            />
                          </Box>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 0.75 }}
                          >
                            {card.description}
                          </Typography>
                        </Box>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Paper>
    </Container>
  );
}

export default React.memo(SettingsPage);
