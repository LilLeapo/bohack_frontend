import { jsx as _jsx } from "react/jsx-runtime";
import * as React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { inputsCustomizations } from './customizations/inputs';
import { colorSchemes, typography, shadows, shape } from './themePrimitives';
export default function AppTheme({ children }) {
    const theme = React.useMemo(() => {
        return createTheme({
            cssVariables: {
                colorSchemeSelector: 'data-mui-color-scheme',
                cssVarPrefix: 'template',
            },
            colorSchemes,
            typography,
            shadows,
            shape,
            components: {
                ...inputsCustomizations,
            },
        });
    }, []);
    return (_jsx(ThemeProvider, { theme: theme, disableTransitionOnChange: true, defaultMode: "dark", children: children }));
}
