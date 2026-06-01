import { Route } from "react-router-dom";
import RoleGuard from "@/components/common/RoleGuard";
import { ROUTES } from "@/constants/routes";
import ProgramsListPage from "@/modules/programs/pages/ProgramsListPage";
import CreateProgramPage from "@/modules/programs/pages/CreateProgramPage";
import EditProgramPage from "@/modules/programs/pages/EditProgramPage";
import ProgramDetailsPage from "@/modules/programs/pages/ProgramDetailsPage";

export const programsRoutes = (
  <>
    <Route element={<RoleGuard route={ROUTES.PROGRAMS} />}>
      <Route path={ROUTES.PROGRAMS} element={<ProgramsListPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.PROGRAM_CREATE} />}>
      <Route path={ROUTES.PROGRAM_CREATE} element={<CreateProgramPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.PROGRAM_EDIT} />}>
      <Route path={ROUTES.PROGRAM_EDIT} element={<EditProgramPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.PROGRAM_DETAIL} />}>
      <Route path={ROUTES.PROGRAM_DETAIL} element={<ProgramDetailsPage />} />
    </Route>
  </>
);
