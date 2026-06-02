import { useMutation } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { ROUTES } from "@/constants/routes";
import { login as loginRequest } from "@/modules/auth/services/authService";

/**
 * Login mutation — stores JWT, updates auth context, redirects to dashboard.
 */
export function useLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return useMutation({
    mutationKey: ["auth", "login"],
    mutationFn: loginRequest,
    onSuccess: (data) => {
      login(data.token, data.user);
      const redirectTo = data.mustChangePassword
        ? ROUTES.CHANGE_PASSWORD
        : location.state?.from?.pathname || ROUTES.DASHBOARD;
      navigate(redirectTo, { replace: true });
    },
  });
}
