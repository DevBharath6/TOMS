import { Route } from "react-router-dom";
import RoleGuard from "@/components/common/RoleGuard";
import { ROUTES } from "@/constants/routes";
import AdvertisementsListPage from "@/modules/advertisements/pages/AdvertisementsListPage";
import CreateAdvertisementPage from "@/modules/advertisements/pages/CreateAdvertisementPage";
import EditAdvertisementPage from "@/modules/advertisements/pages/EditAdvertisementPage";
import AdvertisementDetailsPage from "@/modules/advertisements/pages/AdvertisementDetailsPage";

export const advertisementsRoutes = (
  <>
    <Route element={<RoleGuard route={ROUTES.ADVERTISEMENTS} />}>
      <Route path={ROUTES.ADVERTISEMENTS} element={<AdvertisementsListPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.ADVERTISEMENT_CREATE} />}>
      <Route path={ROUTES.ADVERTISEMENT_CREATE} element={<CreateAdvertisementPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.ADVERTISEMENT_EDIT} />}>
      <Route path={ROUTES.ADVERTISEMENT_EDIT} element={<EditAdvertisementPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.ADVERTISEMENT_DETAIL} />}>
      <Route path={ROUTES.ADVERTISEMENT_DETAIL} element={<AdvertisementDetailsPage />} />
    </Route>
  </>
);
