/*已弃用*/
import { Link, NavLink, Outlet } from "react-router-dom";
import Container from "../components/ui/Container";
import Button from "../components/ui/Button";
import Footer from "../components/navigation/Footer";
import cn from "../utils/cn";

const dashboardNav = [
  { label: "概览", path: "/dashboard" },
  { label: "我的报名", path: "/dashboard/registration" },
  { label: "项目提交", path: "/dashboard/project" },
  { label: "资产与投资", path: "/investment" },
  { label: "排行榜", path: "/rankings" },
  { label: "通知中心", path: "/dashboard/notifications" },
  { label: "个人资料", path: "/dashboard/profile" }
];

const DashboardLayout = () => {
  return (
    <div className="flex min-h-screen bg-bg-secondary text-text-body">
      <aside className="hidden w-64 border-r border-border-main bg-bg-primary lg:flex lg:flex-col">
        <div className="border-b border-border-main px-6 py-5">
          <p className="text-lg font-semibold text-text-head">BoHack 控制台</p>
          <p className="text-xs text-text-muted">
            管理报名进度与项目提交，掌握活动节奏。
          </p>
        </div>
        <nav className="flex-1 space-y-1 px-2 py-4">
          {dashboardNav.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              className={({ isActive }) =>
                cn(
                  "block rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-bg-secondary",
                  isActive
                    ? "bg-bg-secondary text-accent-purple"
                    : "text-text-body"
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-6 py-4">
          <Button variant="secondary" className="w-full text-sm" asChild>
            <Link to="/">返回首页</Link>
          </Button>
        </div>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center border-b border-border-main bg-bg-primary px-4 lg:hidden">
          <p className="text-sm font-medium text-text-head">控制台</p>
        </header>
        <main className="flex-1 py-10">
          <Container size="wide">
            <Outlet />
          </Container>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default DashboardLayout;
