import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import HomePage from "../pages/HomePage";
import RankingsPage from "../pages/RankingsPage";
import InvestmentPanelPage from "../pages/InvestmentPanelPage";
import ProjectInvestmentDetailPage from "../pages/ProjectInvestmentDetailPage";
import SchedulePage from "../pages/SchedulePage";
import NewsPage from "../pages/NewsPage";
import NewsDetailPage from "../pages/NewsDetailPage";
import FaqPage from "../pages/FaqPage";
import ContactPage from "../pages/ContactPage";
import RegisterPage from "../pages/RegisterPage";
import SignupPage from "../pages/SignupPage";
import LoginPage from "../pages/LoginPage";
import DashboardProfilePage from "../pages/dashboard/DashboardProfilePage";
import ScanPage from "../pages/dashboard/ScanPage";
import TransferPage from "../pages/dashboard/TransferPage";
import DashboardLivePage from "../pages/DashboardLivePage";
import TarotPage from "../pages/TarotPage";
import WalletPage from "../pages/WalletPage";
import TeamPage from "../pages/TeamPage";
import BreakerPage from "../pages/BreakerPage";
import PortfolioPage from "../pages/PortfolioPage";
import CountdownPage from "../pages/CountdownPage";
import NotFoundPage from "../pages/NotFoundPage";
import ProtectedRoute from "../components/auth/ProtectedRoute";
import AdminRoute from "../components/auth/AdminRoute";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route path="/register" element={<ProtectedRoute><RegisterPage /></ProtectedRoute>} />

      <Route path="/dashboard" element={<Navigate to="/" replace />} />

      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/rankings" element={<RankingsPage />} />
        <Route path="/schedule" element={<SchedulePage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:newsId" element={<NewsDetailPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* 投资页面 - 独立全屏展示，登录用户可访问 */}
      <Route path="/investment" element={<ProtectedRoute><InvestmentPanelPage /></ProtectedRoute>} />
      <Route path="/investment/projects/:projectId" element={<ProtectedRoute><ProjectInvestmentDetailPage /></ProtectedRoute>} />

      {/* 持仓页面 - 独立全屏展示，登录用户可访问 */}
      <Route path="/portfolio" element={<ProtectedRoute><PortfolioPage /></ProtectedRoute>} />

      {/* Scan and Transfer pages - 独立全屏展示 */}
      <Route path="/dashboard/scan" element={<ProtectedRoute><ScanPage /></ProtectedRoute>} />
      <Route path="/dashboard/transfer" element={<ProtectedRoute><TransferPage /></ProtectedRoute>} />

      {/* 独立的个人中心页面 - 全屏设计，不嵌套在 DashboardLayout 中 */}
      <Route path="/profile" element={<DashboardProfilePage />} />


      {/* 活动现场看板页面 - 独立全屏展示，仅管理员可访问 */}
      <Route path="/live" element={<ProtectedRoute><DashboardLivePage /></ProtectedRoute>} />

      {/* 塔罗牌游戏页面 - 独立全屏展示，仅管理员可访问 */}
      <Route path="/tarot" element={<ProtectedRoute><TarotPage /></ProtectedRoute>} />

      {/* 钱包页面 - 独立全屏展示，登录用户可访问 */}
      <Route path="/wallet" element={<ProtectedRoute><WalletPage /></ProtectedRoute>} />

      {/* 团队管理页面 - 独立全屏展示，登录用户可访问 */}
      <Route path="/team" element={<ProtectedRoute><TeamPage /></ProtectedRoute>} />

      {/* Breaker 挑战页面 - 登录用户可访问 */}
      <Route path="/breaker" element={<ProtectedRoute><BreakerPage /></ProtectedRoute>} />

      {/* 倒计时页面 - 无需登录即可访问 */}
      <Route path="/countdown" element={<CountdownPage />} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;