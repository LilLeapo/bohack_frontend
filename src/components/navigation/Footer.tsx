import { Link } from "react-router-dom";
import Container from "../ui/Container";

const Footer = () => {
  return (
    <footer data-scroll-section className="border-t border-border-main bg-bg-secondary py-10 text-sm text-text-muted">
      <Container className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <p className="text-base font-semibold text-text-head">BoHack 黑客松</p>
          <p className="max-w-lg text-sm leading-relaxed">
            由开发者社群驱动的年度黑客松，连接创意、技术与伙伴。我们致力于提供开放、公平、充满灵感的创作舞台。
          </p>
        </div>
        <div className="flex flex-wrap gap-6">
          <Link to="/contact" className="hover:text-text-head">
            联系我们
          </Link>
          <Link to="/faq" className="hover:text-text-head">
            常见问题
          </Link>
          <Link to="/news" className="hover:text-text-head">
            最新动态
          </Link>
        </div>
        <div className="flex flex-col gap-2 text-xs">
          <p>&copy; {new Date().getFullYear()} BoHack. 保留所有权利。</p>
          <a
            href="https://beian.miit.gov.cn/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text-head"
          >
            津ICP备2025030902号-2
          </a>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
