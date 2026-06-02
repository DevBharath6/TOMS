import { Route } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import RunbooksListPage from "@/modules/runbooks/pages/RunbooksListPage";
import RunbookImportPage from "@/modules/runbooks/pages/RunbookImportPage";
import RunbookDetailsPage from "@/modules/runbooks/pages/RunbookDetailsPage";

export const runbookRoutes = (
  <>
    <Route path={ROUTES.RUNBOOKS} element={<RunbooksListPage />} />
    <Route path={ROUTES.RUNBOOK_IMPORT} element={<RunbookImportPage />} />
    <Route path={ROUTES.RUNBOOK_DETAIL} element={<RunbookDetailsPage />} />
  </>
);
