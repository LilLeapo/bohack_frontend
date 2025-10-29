import { jsx as _jsx } from "react/jsx-runtime";
import AppProviders from "./providers/AppProviders";
import AppRoutes from "./routes/AppRoutes";
const App = () => {
    return (_jsx(AppProviders, { children: _jsx(AppRoutes, {}) }));
};
export default App;
