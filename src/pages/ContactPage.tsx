import Container from "../components/ui/Container";

const ContactPage = () => {
  return (
    <section data-scroll-section className="noise-texture pt-32 pb-24 sm:pt-36 sm:pb-32 lg:pt-40 lg:pb-40 min-h-screen">
      <Container>
        {/* Header */}
        <div className="text-center mb-16">
          <span className="section-label inline-block mb-4">Contact</span>
          <h1 className="gradient-title text-3xl font-extrabold sm:text-4xl mb-4">
            联系我们
          </h1>
          <p className="text-lead max-w-2xl mx-auto">
            如果你有合作、媒体采访、志愿者报名或其他问题，随时与 BoHack 团队联系。
          </p>
        </div>

        {/* Contact Cards */}
        <div className="max-w-3xl mx-auto grid gap-6 sm:grid-cols-2">
          {/* Email Card */}
          <div className="glass-premium rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-xs font-mono uppercase tracking-widest text-neutral-500 mb-2">
              通用咨询
            </h2>
            <p className="text-xl font-semibold text-white group-hover:text-blue-400 transition-colors mb-2">
              contact@bohack.top
            </p>
            <p className="text-sm text-neutral-400">
              活动安排、品牌合作、媒体宣传等问题，请发送邮件咨询
            </p>
          </div>

          {/* Location Card */}
          <div className="glass-premium rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h2 className="text-xs font-mono uppercase tracking-widest text-neutral-500 mb-2">
              线下会场
            </h2>
            <p className="text-xl font-semibold text-white group-hover:text-purple-400 transition-colors mb-2">
              天津市南开区天开高教科创园
            </p>
            <p className="text-sm text-neutral-400">
              市中心繁华地带、交通便利，活动当天会提供接驳指引
            </p>
          </div>
        </div>

        {/* Social Links */}
        <div className="max-w-3xl mx-auto mt-8">
          <div className="glass-premium rounded-2xl p-6 border border-white/10">
            <h3 className="text-sm font-mono uppercase tracking-widest text-neutral-500 mb-4 text-center">
              关注我们
            </h3>
            <div className="flex justify-center gap-4">
              <a
                href="https://mp.weixin.qq.com/s/kA51VeMkMDGeaOn3_E868w"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 transition-all text-sm text-neutral-300 hover:text-white"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 01.213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 00.167-.054l1.903-1.114a.864.864 0 01.717-.098 10.16 10.16 0 002.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 01-1.162 1.178A1.17 1.17 0 014.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 01-1.162 1.178 1.17 1.17 0 01-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 01.598.082l1.584.926a.272.272 0 00.139.045c.133 0 .241-.108.241-.243 0-.06-.023-.118-.039-.177l-.327-1.233a.582.582 0 01-.023-.156.49.49 0 01.201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.406-.032zm-1.961 2.559c.535 0 .969.44.969.982a.976.976 0 01-.969.983.976.976 0 01-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 01-.969.983.976.976 0 01-.969-.983c0-.542.434-.982.969-.982z" />
                </svg>
                微信公众号
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default ContactPage;