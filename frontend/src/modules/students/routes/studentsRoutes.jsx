import { Route } from "react-router-dom";
import RoleGuard from "@/components/common/RoleGuard";
import { ROUTES } from "@/constants/routes";
import StudentsListPage from "@/modules/students/pages/StudentsListPage";
import CreateStudentPage from "@/modules/students/pages/CreateStudentPage";
import EditStudentPage from "@/modules/students/pages/EditStudentPage";
import StudentDetailsPage from "@/modules/students/pages/StudentDetailsPage";
import StudentImportPage from "@/modules/students/pages/StudentImportPage";

export const studentsRoutes = (
  <>
    <Route element={<RoleGuard route={ROUTES.STUDENTS} />}>
      <Route path={ROUTES.STUDENTS} element={<StudentsListPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.STUDENT_CREATE} />}>
      <Route path={ROUTES.STUDENT_CREATE} element={<CreateStudentPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.STUDENT_EDIT} />}>
      <Route path={ROUTES.STUDENT_EDIT} element={<EditStudentPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.STUDENT_DETAIL} />}>
      <Route path={ROUTES.STUDENT_DETAIL} element={<StudentDetailsPage />} />
    </Route>
    <Route element={<RoleGuard route={ROUTES.STUDENT_IMPORT} />}>
      <Route path={ROUTES.STUDENT_IMPORT} element={<StudentImportPage />} />
    </Route>
  </>
);
