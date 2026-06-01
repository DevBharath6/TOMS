import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/context";
import QueryProvider from "./QueryProvider.jsx";

/**
 * Global providers — Query (server state) + Auth (session) + Router.
 * Context is used for authentication only.
 */
export default function AppProviders({ children }) {
  return (
    <QueryProvider>
      <AuthProvider>
        <BrowserRouter>{children}</BrowserRouter>
      </AuthProvider>
    </QueryProvider>
  );
}
