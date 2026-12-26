import { createBrowserRouter } from "react-router-dom";
import AppLayout from "../layouts/AppLayout";
import CheckAuthStatus from "../components/CheckAuthStatus";

// Pages
import HomePage from "../pages/HomePage";
import NotFoundPage from "../pages/NotFoundPage";
import AccountsPage from "../pages/AccountsPage";
import RecoverAccountPage from "../pages/RecoverAccountPage";
import ListedJobs from "../pages/ListedJobs";
import NoticeListingPage from "../pages/NoticeListingPage";
import FreelanceJobsPage from "../pages/FreelanceJobsPage";
import MediaPage from "../pages/MediaPage";
import DashboardPage from "../pages/DashboardPage";
import CheckPermissionStatus from "../components/core/CheckPermissionStatus";
import JobCategoryMasterPage from "../pages/JobCategoryMasterPage";
import ServiceMasterPage from "../pages/ServiceMasterPage";
import StateMasterPage from "../pages/StateMasterPage";
import UserMgmtPage from "../pages/sa/UserMgmtPage";
import FeedbackMgmtPage from "../pages/sa/FeedbackMgmtPage";
import UtilitiesPage from "../pages/admin/UtilitiesPage";
import HelpCentrePage from "../pages/HelpCentrePage";
import SettingsPage from "../pages/SettingsPage";
import TemplatesPage from "../pages/TemplatesPage";
import ErrorPage from "../pages/core/ErrorPage";
import TermsPage from "../pages/TermsPage";
import PrivacyPolicyPage from "../pages/PrivacyPolicyPage";

/**
 * Route structure:
 *
 *  Public  (no auth required) — rendered as-is inside AppLayout:
 *    /account          → AccountsPage  (shows Login view when unauthenticated)
 *    /register         → AccountRegisterationPage
 *    /recover/account  → RecoverAccountPage
 *
 *  Protected (requires authentication) — wrapped with <CheckAuthStatus>:
 *    /                 → HomePage
 *    /results          → ResultsPage
 *    /jobs/:id         → JobDetailsPage
 *    *                 → NotFoundPage
 *
 *  CheckAuthStatus calls getMe(), stores the auth status + role in Redux,
 *  and redirects unauthenticated users to /account unless they're already
 *  on a public path.
 */
const AppRoutes = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus
              allowedRoles={["ROLE_ADMIN", "ROLE_SUPERADMIN"]}
            >
              <HomePage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "jobs/listed",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus allowedRoles={["ROLE_ADMIN"]}>
              <ListedJobs />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "jobs/notices",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus allowedRoles={["ROLE_ADMIN"]}>
              <NoticeListingPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "jobs/freelance",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus allowedRoles={["ROLE_ADMIN"]}>
              <FreelanceJobsPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "account",
        element: <AccountsPage />,
      },
      {
        path: "/sa/user-management",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus allowedRoles={["ROLE_SUPERADMIN"]}>
              <UserMgmtPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "/sa/feedback-management",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus allowedRoles={["ROLE_SUPERADMIN"]}>
              <FeedbackMgmtPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "recover/account",
        element: <RecoverAccountPage />,
      },
      {
        path: "terms",
        element: <TermsPage />,
      },
      {
        path: "privacy",
        element: <PrivacyPolicyPage />,
      },
      {
        path: "medias",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus allowedRoles={["ROLE_ADMIN"]}>
              <MediaPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "help",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus
              allowedRoles={["ROLE_ADMIN", "ROLE_SUPERADMIN"]}
            >
              <HelpCentrePage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "utilities",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus allowedRoles={["ROLE_ADMIN"]}>
              <UtilitiesPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "settings",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus
              allowedRoles={["ROLE_ADMIN", "ROLE_SUPERADMIN"]}
            >
              <SettingsPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "settings/templates",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus
              allowedRoles={["ROLE_ADMIN", "ROLE_SUPERADMIN"]}
            >
              <TemplatesPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "dashboard",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus allowedRoles={["ROLE_SUPERADMIN"]}>
              <DashboardPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "masters/job-categories",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus allowedRoles={["ROLE_SUPERADMIN"]}>
              <JobCategoryMasterPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "masters/services",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus allowedRoles={["ROLE_SUPERADMIN"]}>
              <ServiceMasterPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "masters/states",
        element: (
          <CheckAuthStatus>
            <CheckPermissionStatus allowedRoles={["ROLE_SUPERADMIN"]}>
              <StateMasterPage />
            </CheckPermissionStatus>
          </CheckAuthStatus>
        ),
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
    errorElement: <ErrorPage />,
  },
]);

export default AppRoutes;
