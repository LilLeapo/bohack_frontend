import { Theme, Components } from '@mui/material/styles';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { gray, brand } from '../themePrimitives';

export const inputsCustomizations: Components<Theme> = {
  MuiButtonBase: {
    defaultProps: {
      disableTouchRipple: true,
      disableRipple: true,
    },
  },
  MuiButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        boxShadow: 'none',
        borderRadius: (theme.vars || theme).shape.borderRadius,
        textTransform: 'none',
        fontWeight: 500,
        transition: 'all 0.2s ease',
        variants: [
          {
            props: { size: 'medium' },
            style: { height: '2.5rem' },
          },
          {
            // Primary Button - White/Light
            props: { color: 'primary', variant: 'contained' },
            style: {
              color: '#050505',
              backgroundColor: '#ededed',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              boxShadow: '0 4px 14px -2px rgba(0, 0, 0, 0.3), inset 0 1px 0 0 rgba(255, 255, 255, 0.3)',
              '&:hover': {
                backgroundColor: '#ffffff',
                boxShadow: '0 6px 20px -2px rgba(0, 0, 0, 0.4), inset 0 1px 0 0 rgba(255, 255, 255, 0.4)',
                transform: 'translateY(-1px)',
              },
              '&:active': {
                transform: 'translateY(0)',
                backgroundColor: '#d4d4d4',
              },
              '&.Mui-disabled': {
                backgroundColor: gray[700],
                color: gray[500],
                border: `1px solid ${gray[600]}`,
              },
            },
          },
          {
            // Outlined Button - Ghost style
            props: { variant: 'outlined' },
            style: {
              color: gray[300],
              border: '1px solid rgba(255, 255, 255, 0.08)',
              backgroundColor: 'transparent',
              backdropFilter: 'blur(10px)',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderColor: 'rgba(255, 255, 255, 0.15)',
                color: '#ffffff',
              },
            },
          },
        ],
      }),
    },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      input: {
        padding: 0,
        outline: 'none',
        boxShadow: 'none',
        border: 0,
        backgroundColor: 'transparent',
        color: '#ededed',
        '&::placeholder': {
          color: gray[400],
          opacity: 1,
        },
        '&:focus': {
          outline: 'none',
          boxShadow: 'none',
          border: 0,
        },
        '&:focus-visible': {
          outline: 'none',
          boxShadow: 'none',
          border: 0,
        },
      },
      root: ({ theme }) => ({
        padding: '10px 14px',
        color: '#ededed',
        borderRadius: (theme.vars || theme).shape.borderRadius,
        border: '1px solid rgba(255, 255, 255, 0.08)',
        backgroundColor: 'rgba(10, 10, 10, 0.6)',
        backdropFilter: 'blur(10px)',
        transition: 'all 0.2s ease',
        outline: 'none',
        boxShadow: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.04)',
        '&:hover': {
          borderColor: 'rgba(255, 255, 255, 0.15)',
          backgroundColor: 'rgba(15, 15, 15, 0.7)',
        },
        [`&.${outlinedInputClasses.focused}`]: {
          outline: 'none',
          borderColor: brand[400],
          boxShadow: `0 0 0 2px rgba(0, 240, 255, 0.15), inset 0 1px 0 0 rgba(255, 255, 255, 0.06)`,
        },
        '&:focus-within': {
          outline: 'none',
        },
        variants: [
          { props: { size: 'medium' }, style: { height: '2.75rem' } },
          { props: { multiline: true }, style: { height: 'auto', minHeight: '5rem' } },
        ],
      }),
      notchedOutline: { border: 'none' },
    },
  },
  MuiSelect: {
    styleOverrides: {
      root: {
        backgroundColor: 'rgba(10, 10, 10, 0.6)',
        backdropFilter: 'blur(10px)',
        '& .MuiOutlinedInput-notchedOutline': {
          border: 'none',
        },
      },
      icon: {
        color: gray[400],
      },
    },
  },
  MuiFormLabel: {
    styleOverrides: {
      root: ({ theme }) => ({
        fontSize: '0.8rem',
        fontWeight: 500,
        color: gray[300],
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
      }),
    },
  },
  MuiFormHelperText: {
    styleOverrides: {
      root: {
        color: gray[400],
        fontSize: '0.75rem',
        marginTop: 6,
      },
    },
  },
  MuiStepper: {
    styleOverrides: {
      root: {
        backgroundColor: 'transparent',
      },
    },
  },
  MuiStepLabel: {
    styleOverrides: {
      label: {
        color: gray[400],
        fontSize: '0.85rem',
        '&.Mui-active': {
          color: '#ededed',
          fontWeight: 600,
        },
        '&.Mui-completed': {
          color: brand[400],
        },
      },
    },
  },
  MuiStepIcon: {
    styleOverrides: {
      root: {
        color: gray[600],
        '&.Mui-active': {
          color: '#ffffff',
        },
        '&.Mui-completed': {
          color: brand[400],
        },
      },
      text: {
        fill: gray[900],
        fontWeight: 600,
      },
    },
  },
  MuiStepConnector: {
    styleOverrides: {
      line: {
        borderColor: 'rgba(255, 255, 255, 0.08)',
      },
    },
  },
  MuiCheckbox: {
    styleOverrides: {
      root: {
        color: gray[500],
        '&.Mui-checked': {
          color: brand[400],
        },
      },
    },
  },
  MuiDialog: {
    styleOverrides: {
      paper: {
        backgroundColor: 'rgba(10, 10, 10, 0.95)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 16,
        boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.8), inset 0 1px 0 0 rgba(255, 255, 255, 0.1)',
      },
    },
  },
  MuiAlert: {
    styleOverrides: {
      root: {
        borderRadius: 12,
        backdropFilter: 'blur(10px)',
      },
      standardSuccess: {
        backgroundColor: 'rgba(0, 112, 243, 0.1)',
        border: '1px solid rgba(0, 112, 243, 0.3)',
        color: '#ededed',
      },
      standardError: {
        backgroundColor: 'rgba(224, 0, 0, 0.1)',
        border: '1px solid rgba(224, 0, 0, 0.3)',
        color: '#ededed',
      },
    },
  },
};
