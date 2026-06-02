import { Route } from "react-router-dom";
import RoleGuard from "@/components/common/RoleGuard";
import { ROUTES } from "@/constants/routes";
import CalendarPage from "@/modules/calendar/pages/CalendarPage";

export const calendarRoutes = (
  <Route element={<RoleGuard route={ROUTES.CALENDAR} />}>
    <Route path={ROUTES.CALENDAR} element={<CalendarPage />} />
  </Route>
);
