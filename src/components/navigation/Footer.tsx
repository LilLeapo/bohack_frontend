import { Link } from "react-router-dom";

const Footer = () => {
  const baseUrl = import.meta.env.BASE_URL;
  return (
    <footer className="bg-black text-white relative overflow-hidden">
      {/* Top gradient line */}
      <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-blue-500/60 to-transparent blur-sm"></div>
      <div className="absolute top-0 left-0 right-0 h-px bg-gray-800/50"></div>

      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-16 relative z-10">
        {/* Main Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {/* Logo & Tagline */}
          <div className="col-span-2 md:col-span-1 flex flex-col justify-between h-full">
            <div className="mb-6 group cursor-pointer">
              <img
                src={`${baseUrl}BoHack-LOGO-white.svg`}
                alt="BoHack"
                className="h-12 transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]"
              />
            </div>
            <p className="text-sm text-gray-500 hidden md:block font-medium leading-relaxed">
              由开发者社群驱动的<br />年度黑客松活动
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-bold tracking-wider mb-4 bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent hover:from-blue-400 hover:to-purple-400 transition-all duration-300 cursor-default">
              导航
            </h3>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-sm text-gray-500 hover:text-gray-200 transition-colors duration-200 block hover:translate-x-1">
                  首页
                </Link>
              </li>
              <li>
                <Link to="/schedule" className="text-sm text-gray-500 hover:text-gray-200 transition-colors duration-200 block hover:translate-x-1">
                  活动日程
                </Link>
              </li>
              <li>
                <Link to="/news" className="text-sm text-gray-500 hover:text-gray-200 transition-colors duration-200 block hover:translate-x-1">
                  新闻公告
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-bold tracking-wider mb-4 bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent hover:from-blue-400 hover:to-purple-400 transition-all duration-300 cursor-default">
              资源
            </h3>
            <ul className="space-y-3">
              <li>
                <Link to="/faq" className="text-sm text-gray-500 hover:text-gray-200 transition-colors duration-200 block hover:translate-x-1">
                  常见问题
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm text-gray-500 hover:text-gray-200 transition-colors duration-200 block hover:translate-x-1">
                  联系我们
                </Link>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="text-sm font-bold tracking-wider mb-4 bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent hover:from-blue-400 hover:to-purple-400 transition-all duration-300 cursor-default">
              关注我们
            </h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="https://mp.weixin.qq.com/s/kA51VeMkMDGeaOn3_E868w"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-500 hover:text-gray-200 transition-colors duration-200 block hover:translate-x-1"
                >
                  微信公众号
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-800/50 flex flex-col md:flex-row justify-between items-center gap-4 relative">
          {/* Social Icons */}
          <div className="flex space-x-6 order-2 md:order-1">
            <a
              href="https://mp.weixin.qq.com/s/kA51VeMkMDGeaOn3_E868w"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-white transition-colors hover:scale-110 transform duration-200"
            >
              <span className="sr-only">WeChat</span>
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 01.213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 00.167-.054l1.903-1.114a.864.864 0 01.717-.098 10.16 10.16 0 002.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 01-1.162 1.178A1.17 1.17 0 014.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 01-1.162 1.178 1.17 1.17 0 01-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 01.598.082l1.584.926a.272.272 0 00.139.045c.133 0 .241-.108.241-.243 0-.06-.023-.118-.039-.177l-.327-1.233a.582.582 0 01-.023-.156.49.49 0 01.201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.406-.032zm-1.961 2.559c.535 0 .969.44.969.982a.976.976 0 01-.969.983.976.976 0 01-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 01-.969.983.976.976 0 01-.969-.983c0-.542.434-.982.969-.982z" />
              </svg>
            </a>
          </div>

          {/* Status & Copyright */}
          <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 order-1 md:order-2">
            {/* Status Badge */}
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-900/80 border border-blue-500/20 hover:border-blue-400/50 transition-all group shadow-[0_0_15px_rgba(0,0,0,0.2)] hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
              </span>
              <span className="text-xs text-gray-300 group-hover:text-white transition-colors font-medium">
                津ICP备2025030902号-2
              </span>
            </a>

            <p className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} BoHack. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;