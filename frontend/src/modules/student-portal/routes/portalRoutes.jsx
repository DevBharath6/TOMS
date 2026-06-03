import { Route } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import PortalLayout from "@/modules/student-portal/layouts/PortalLayout";
import PortalHomePage from "@/modules/student-portal/pages/PortalHomePage";
import PortalProgramsPage from "@/modules/student-portal/pages/PortalProgramsPage";
import PortalProgramDetailPage from "@/modules/student-portal/pages/PortalProgramDetailPage";
import PortalSchedulePage from "@/modules/student-portal/pages/PortalSchedulePage";
import PortalAnnouncementsPage from "@/modules/student-portal/pages/PortalAnnouncementsPage";
import PortalEventsPage from "@/modules/student-portal/pages/PortalEventsPage";
import PortalResourcesPage from "@/modules/student-portal/pages/PortalResourcesPage";
import PortalContactPage from "@/modules/student-portal/pages/PortalContactPage";

export const portalRoutes = (
  <Route path={ROUTES.PORTAL} element={<PortalLayout />}>
    <Route index element={<PortalHomePage />} />
    <Route path="programs" element={<PortalProgramsPage />} />
    <Route path="programs/:code" element={<PortalProgramDetailPage />} />
    <Route path="schedule" element={<PortalSchedulePage />} />
    <Route path="announcements" element={<PortalAnnouncementsPage />} />
    <Route path="events" element={<PortalEventsPage />} />
    <Route path="resources" element={<PortalResourcesPage />} />
    <Route path="contact" element={<PortalContactPage />} />
  </Route>
);
