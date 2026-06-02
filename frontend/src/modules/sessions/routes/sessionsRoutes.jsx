import { Route } from "react-router-dom";
import RoleGuard from "@/components/common/RoleGuard";
import { ROUTES } from "@/constants/routes";
import SessionsListPage from "@/modules/sessions/pages/SessionsListPage";
import CreateSessionPage from "@/modules/sessions/pages/CreateSessionPage";
import EditSessionPage from "@/modules/sessions/pages/EditSessionPage";
import SessionDetailsPage from "@/modules/sessions/pages/SessionDetailsPage";

export const sessionsRoutes = (
  <>
    <Route element={<RoleGuard route={ROUTES.SESSIONS} />}>
      <Route path={ROUTES.SESSIONS} element={<SessionsListPage />} />
      <Route path={ROUTES.SESSION_CREATE} element={<CreateSessionPage />} />
      <Route path={ROUTES.SESSION_EDIT} element={<EditSessionPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.SESSION_DETAIL} />}>
      <Route path={ROUTES.SESSION_DETAIL} element={<SessionDetailsPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.MY_SESSIONS} />}>
      <Route path={ROUTES.MY_SESSIONS} element={<SessionsListPage mySessions />} />
    </Route>
  </>
);
