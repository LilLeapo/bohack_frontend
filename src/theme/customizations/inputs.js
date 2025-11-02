import { alpha } from '@mui/material/styles';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { gray, brand } from '../themePrimitives';
export const inputsCustomizations = {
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
                variants: [
                    {
                        props: { size: 'medium' },
                        style: { height: '2.5rem' },
                    },
                    {
                        props: { color: 'primary', variant: 'contained' },
                        style: {
                            color: 'black',
                            backgroundColor: gray[50],
                            backgroundImage: `linear-gradient(to bottom, ${gray[100]}, ${gray[50]})`,
                            boxShadow: 'inset 0 -1px 0 hsl(220, 30%, 80%)',
                            border: `1px solid ${gray[50]}`,
                            '&:hover': {
                                backgroundImage: 'none',
                                backgroundColor: gray[300],
                                boxShadow: 'none',
                            },
                            '&:active': {
                                backgroundColor: gray[400],
                            },
                        },
                    },
                    {
                        props: { variant: 'outlined' },
                        style: {
                            color: (theme.vars || theme).palette.text.primary,
                            border: '1px solid',
                            borderColor: gray[200],
                            backgroundColor: alpha(gray[50], 0.3),
                            '&:hover': {
                                backgroundColor: gray[100],
                                borderColor: gray[300],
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
                padding: '8px 12px',
                color: (theme.vars || theme).palette.text.primary,
                borderRadius: (theme.vars || theme).shape.borderRadius,
                border: `1px solid ${(theme.vars || theme).palette.divider}`,
                backgroundColor: (theme.vars || theme).palette.background.default,
                transition: 'border 120ms ease-in',
                outline: 'none',
                boxShadow: 'none',
                '&:hover': { borderColor: gray[400] },
                [`&.${outlinedInputClasses.focused}`]: {
                    outline: 'none',
                    boxShadow: 'none',
                    borderColor: brand[400],
                },
                '&:focus-within': {
                    outline: 'none',
                    boxShadow: 'none',
                },
                variants: [
                    { props: { size: 'medium' }, style: { height: '2.5rem' } },
                    { props: { multiline: true }, style: { height: 'auto', minHeight: '5rem' } },
                ],
            }),
            notchedOutline: { border: 'none' },
        },
    },
    MuiFormLabel: {
        styleOverrides: {
            root: ({ theme }) => ({
                typography: theme.typography.caption,
                marginBottom: 8,
            }),
        },
    },
};
