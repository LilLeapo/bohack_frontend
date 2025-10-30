import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import { useAuthStore } from "../stores/authStore";
import { useToast } from "../hooks/useToast";
const AppProviders = ({ children }) => {
    const initializeAuth = useAuthStore((state) => state.initializeAuth);
    const { open, message, severity, hideToast } = useToast();
    const queryClient = useMemo(() => new QueryClient({
        defaultOptions: {
            queries: {
                refetchOnWindowFocus: false,
                retry: 1,
                staleTime: 60 * 1000
            }
        }
    }), []);
    useEffect(() => {
        initializeAuth();
    }, [initializeAuth]);
    return (_jsx(QueryClientProvider, { client: queryClient, children: _jsxs(BrowserRouter, { children: [children, _jsx(Snackbar, { open: open, autoHideDuration: 3000, onClose: hideToast, anchorOrigin: { vertical: 'top', horizontal: 'right' }, children: _jsx(Alert, { onClose: hideToast, severity: severity, sx: { width: '100%' }, children: message }) })] }) }));
};
export default AppProviders;
