import { Route } from "react-router-dom";
import RoleGuard from "@/components/common/RoleGuard";
import { ROUTES } from "@/constants/routes";
import TrainersListPage from "@/modules/trainers/pages/TrainersListPage";
import CreateTrainerPage from "@/modules/trainers/pages/CreateTrainerPage";
import EditTrainerPage from "@/modules/trainers/pages/EditTrainerPage";
import TrainerProfilePage from "@/modules/trainers/pages/TrainerProfilePage";

export const trainersRoutes = (
  <>
    <Route element={<RoleGuard route={ROUTES.TRAINERS} />}>
      <Route path={ROUTES.TRAINERS} element={<TrainersListPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.TRAINER_CREATE} />}>
      <Route path={ROUTES.TRAINER_CREATE} element={<CreateTrainerPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.TRAINER_EDIT} />}>
      <Route path={ROUTES.TRAINER_EDIT} element={<EditTrainerPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.TRAINER_DETAIL} />}>
      <Route path={ROUTES.TRAINER_DETAIL} element={<TrainerProfilePage />} />
    </Route>
  </>
);
