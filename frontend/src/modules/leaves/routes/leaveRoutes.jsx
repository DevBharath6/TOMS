import { Route } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import LeavesListPage from "@/modules/leaves/pages/LeavesListPage";

export const leaveRoutes = (
  <Route path={ROUTES.LEAVES} element={<LeavesListPage />} />
);
