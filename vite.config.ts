import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // 支持子路径部署：通过 VITE_BASE_PATH 控制构建产物的资源前缀
  // 示例：VITE_BASE_PATH=/bohack/ （必须以 / 开头、以 / 结尾）
  // 注意：某些受限运行环境（如沙盒）可能无法读取 .env.* 文件，此时降级为空对象即可。
  let env: Record<string, string> = {};
  try {
    env = loadEnv(mode, process.cwd(), "");
  } catch {
    env = {};
  }
  const base = env.VITE_BASE_PATH || "/";

  return {
    base,
    plugins: [react()],
    server: {
      port: 5173,
      open: true,
      proxy: {
        "/api": {
          target: "http://localhost:3000",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, "")
        }
      }
    },
    preview: {
      port: 4173
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            // 将 React 相关库分离到单独的 chunk
            "react-vendor": ["react", "react-dom", "react-router-dom"],
            // 将 GSAP 动画库分离
            "gsap-vendor": ["gsap"],
            // 将表单相关库分离
            "form-vendor": ["react-hook-form", "@hookform/resolvers", "zod"],
            // 将 framer-motion 分离
            "animation-vendor": ["framer-motion"]
          }
        }
      },
      chunkSizeWarningLimit: 1000
    }
  };
});
