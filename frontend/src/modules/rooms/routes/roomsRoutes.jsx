import { Route } from "react-router-dom";
import RoleGuard from "@/components/common/RoleGuard";
import { ROUTES } from "@/constants/routes";
import RoomsListPage from "@/modules/rooms/pages/RoomsListPage";
import RoomDetailsPage from "@/modules/rooms/pages/RoomDetailsPage";

export const roomsRoutes = (
  <>
    <Route element={<RoleGuard route={ROUTES.ROOMS} />}>
      <Route path={ROUTES.ROOMS} element={<RoomsListPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.ROOM_DETAIL} />}>
      <Route path={ROUTES.ROOM_DETAIL} element={<RoomDetailsPage />} />
    </Route>
  </>
);
