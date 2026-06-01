import { ROUTES } from "@/constants/routes";
import { ROUTE_ACCESS } from "@/constants/permissions";
import DashboardPage from "@/modules/dashboard/pages/DashboardPage";
import ComingSoonPage from "@/app/pages/ComingSoonPage";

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
    path: ROUTES.TRAINERS,
    element: <ComingSoonPage title="Trainers" description="Trainer profiles and availability." />,
    title: "Trainers",
    description: "Trainer management",
  },
  {
    path: ROUTES.ROOMS,
    element: <ComingSoonPage title="Rooms" description="Physical and virtual room allocation." />,
    title: "Rooms",
    description: "Room management",
  },
  {
    path: ROUTES.REPORTS,
    element: <ComingSoonPage title="Reports" description="Operational and utilization reports." />,
    title: "Reports",
    description: "Reports and analytics",
  },
  {
    path: ROUTES.SETTINGS,
    element: <ComingSoonPage title="Settings" description="System configuration and user administration." />,
    title: "Settings",
    description: "Administration",
  },
  {
    path: ROUTES.MY_PROGRAMS,
    element: <ComingSoonPage title="My Programs" description="Programs assigned to you." />,
    title: "My Programs",
    description: "Your assigned programs",
  },
  {
    path: ROUTES.MY_SESSIONS,
    element: <ComingSoonPage title="My Sessions" description="Your scheduled and completed sessions." />,
    title: "My Sessions",
    description: "Your session schedule",
  },
  {
    path: ROUTES.MY_RUNBOOKS,
    element: <ComingSoonPage title="My Runbooks" description="Upload and manage training materials." />,
    title: "My Runbooks",
    description: "Your runbooks",
  },
  {
    path: ROUTES.LEAVES,
    element: <ComingSoonPage title="My Leaves" description="Submit and track leave requests." />,
    title: "My Leaves",
    description: "Leave requests",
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
};

export const getAllowedRolesForPath = (path) => ROUTE_ACCESS[path] ?? [];
