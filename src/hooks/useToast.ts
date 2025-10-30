import { create } from 'zustand';

interface ToastState {
  open: boolean;
  message: string;
  severity: 'success' | 'error' | 'info' | 'warning';
  showToast: (message: string, severity?: 'success' | 'error' | 'info' | 'warning') => void;
  hideToast: () => void;
}

export const useToast = create<ToastState>((set) => ({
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
