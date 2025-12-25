import AppProviders from "./providers/AppProviders";
import AppRoutes from "./routes/AppRoutes";
import BackToHomeRocket from "./components/ui/BackToHomeRocket";

const App = () => {
  return (
    <AppProviders>
      <AppRoutes />
      <BackToHomeRocket />
    </AppProviders>
  );
};

export default App;
