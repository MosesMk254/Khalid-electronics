import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { compression } from "vite-plugin-compression2";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    compression({
      algorithm: "gzip",
      threshold: 1024,
      deleteOriginFile: false,
    }),
    compression({
      algorithm: "brotliCompress",
      threshold: 1024,
      deleteOriginFile: false,
    }),
  ],
  build: {
    minify: "terser",
    cssMinify: true,
    sourcemap: false,
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        passes: 3,
        pure_funcs: ["console.log", "console.info", "console.debug"],
        unsafe: true,
        unsafe_comps: true,
        unsafe_math: true,
        unsafe_proto: true,
      },
      mangle: {
        safari10: true,
        toplevel: true,
      },
      format: {
        comments: false,
        ecma: 2020,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes("node_modules")) {
            if (id.includes("react") || id.includes("react-dom")) {
              return "react-core";
            }
            if (id.includes("react-router")) {
              return "react-router";
            }
            if (id.includes("axios")) {
              return "axios";
            }
            if (id.includes("lucide-react")) {
              return "icons";
            }
            if (id.includes("react-helmet")) {
              return "helmet";
            }
            if (id.includes("@react-oauth")) {
              return "oauth";
            }
            if (id.includes("react-quill") || id.includes("quill")) {
              return "editor";
            }
            if (id.includes("dompurify")) {
              return "sanitizer";
            }
            return "vendor";
          }

          if (id.includes("/src/components/admin/")) {
            return "admin";
          }
          if (id.includes("/src/pages/Admin")) {
            return "admin";
          }
        },
        chunkFileNames: "assets/[name]-[hash].js",
        entryFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
      },
    },
    chunkSizeWarningLimit: 500,
    reportCompressedSize: false,
    target: "es2015",
    cssCodeSplit: true,
    assetsInlineLimit: 4096,
  },
  optimizeDeps: {
    include: ["react", "react-dom", "react-router-dom", "axios"],
    esbuildOptions: {
      target: "es2015",
    },
  },
  esbuild: {
    logOverride: { "this-is-undefined-in-esm": "silent" },
    treeShaking: true,
  },
  server: {
    hmr: {
      overlay: false,
    },
    proxy: {
      "/api": {
        target: "https://khalidelectronics.co.ke",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
