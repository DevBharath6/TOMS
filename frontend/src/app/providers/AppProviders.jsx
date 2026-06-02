import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/context";
import { OrganizationBrandingProvider } from "@/context/OrganizationBrandingContext";
import AppToaster from "@/components/feedback/AppToaster";
import QueryProvider from "./QueryProvider.jsx";

/**
 * Global providers — Query (server state) + Auth (session) + Router.
 * Context is used for authentication only.
 */
export default function AppProviders({ children }) {
  return (
    <QueryProvider>
      <OrganizationBrandingProvider>
        <AuthProvider>
          <BrowserRouter>
            {children}
            <AppToaster />
          </BrowserRouter>
        </AuthProvider>
      </OrganizationBrandingProvider>
    </QueryProvider>
  );
}
