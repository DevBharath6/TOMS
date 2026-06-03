import { ROUTES } from "@/constants/routes";
import { ROUTE_ACCESS } from "@/constants/permissions";
import DashboardPage from "@/modules/dashboard/pages/DashboardPage";
import ReportsDashboardPage from "@/modules/reports/pages/ReportsDashboardPage";
import SettingsPage from "@/modules/settings/pages/SettingsPage";
import ChangePasswordPage from "@/modules/auth/pages/ChangePasswordPage";
import ProfilePage from "@/modules/profile/pages/ProfilePage";
import MyProgramsPage from "@/modules/programs/pages/MyProgramsPage";
import RunbooksListPage from "@/modules/runbooks/pages/RunbooksListPage";

/**
 * Protected app routes with RBAC metadata.
 * Pages use ComingSoon until business modules are implemented.
 */
export const protectedRouteConfig = [
  {
    path: ROUTES.DASHBOARD,
    element: <DashboardPage />,
    title: "Dashboard",
    description: "Training operations overview",
  },
  {
    path: ROUTES.REPORTS,
    element: <ReportsDashboardPage />,
    title: "Reports",
    description: "Reports and analytics",
  },
  {
    path: ROUTES.SETTINGS,
    element: <SettingsPage />,
    title: "Settings",
    description: "Administration",
  },
  {
    path: ROUTES.PROFILE,
    element: <ProfilePage />,
    title: "My Profile",
    description: "Your account and personal details",
  },
  {
    path: ROUTES.CHANGE_PASSWORD,
    element: <ChangePasswordPage />,
    title: "Change password",
    description: "Set a new password",
  },
  {
    path: ROUTES.MY_PROGRAMS,
    element: <MyProgramsPage />,
    title: "My Programs",
    description: "Your assigned programs",
  },
  {
    path: ROUTES.MY_RUNBOOKS,
    element: <RunbooksListPage />,
    title: "My Runbooks",
    description: "Your runbooks",
  },
];

export const PAGE_META = {
  ...Object.fromEntries(
    protectedRouteConfig.map(({ path, title, description }) => [path, { title, description }])
  ),
  [ROUTES.CLIENTS]: {
    title: "Clients",
    description: "Manage client accounts and coordinators",
  },
  [ROUTES.PROGRAMS]: {
    title: "Programs",
    description: "Program management",
  },
  [ROUTES.PROGRAM_CREATE]: {
    title: "Create program",
    description: "Add a new training program",
  },
  [ROUTES.ROOMS]: {
    title: "Rooms",
    description: "Manage physical and virtual training spaces",
  },
};

export const getAllowedRolesForPath = (path) => ROUTE_ACCESS[path] ?? [];
