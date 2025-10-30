import { create } from 'zustand';
export const useToast = create((set) => ({
    open: false,
    message: '',
    severity: 'success',
    showToast: (message, severity = 'success') => {
        set({ open: true, message, severity });
    },
    hideToast: () => {
        set({ open: false });
    },
}));
