import { ReactNode, useMemo, useEffect } from "react";
import {
  QueryClient,
  QueryClientProvider
} from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { useAuthStore } from "../stores/authStore";
import { useToast } from "../hooks/useToast";

type AppProvidersProps = {
  children: ReactNode;
};

const AppProviders = ({ children }: AppProvidersProps) => {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const { open, message, severity, hideToast } = useToast();
  const routerBasename =
    import.meta.env.BASE_URL === "/"
      ? "/"
      : import.meta.env.BASE_URL.replace(/\/$/, "");

  const queryClient = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 60 * 1000
          }
        }
      }),
    []
  );

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={routerBasename}>
        {children}
        <Snackbar
          open={open}
          autoHideDuration={3000}
          onClose={hideToast}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Alert onClose={hideToast} severity={severity} sx={{ width: '100%' }}>
            {message}
          </Alert>
        </Snackbar>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default AppProviders;
