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
  // SSR Configuration
  ssr: {
    noExternal: ['react-helmet-async'], // Bundle these for SSR
  },
  build: {
    minify: "terser",
    cssMinify: "lightningcss",
    sourcemap: false,
    modulePreload: {
      polyfill: false,
    },
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
        passes: 4,
        pure_funcs: [
          "console.log",
          "console.info",
          "console.debug",
          "console.warn",
        ],
        unsafe: true,
        unsafe_comps: true,
        unsafe_math: true,
        unsafe_proto: true,
        dead_code: true,
        unused: true,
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
            // React core (highest priority - must be first)
            if (
              id.includes("react/") ||
              id.includes("react-dom/") ||
              id.includes("scheduler")
            ) {
              return "react-vendor";
            }
            // Router (needed early)
            if (id.includes("react-router")) {
              return "router";
            }
            // OAuth (defer - only needed for login)
            if (id.includes("@react-oauth") || id.includes("google-auth")) {
              return "oauth";
            }
            // Helmet (defer - SEO only)
            if (id.includes("react-helmet")) {
              return "seo";
            }
            // Editor (defer - only for admin/blog)
            if (id.includes("react-quill") || id.includes("quill")) {
              return "editor";
            }
            // HTTP client (needed early)
            if (id.includes("axios")) {
              return "http";
            }
            // Other vendor libraries (catch-all)
            return "vendor";
          }
        },
        chunkFileNames: "assets/js/[name]-[hash].js",
        entryFileNames: "assets/js/[name]-[hash].js",
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split(".");
          const ext = info[info.length - 1];
          if (/\.(png|jpe?g|svg|gif|webp|avif|ico)$/i.test(assetInfo.name)) {
            return `assets/img/[name]-[hash].${ext}`;
          }
          if (/\.(woff2?|eot|ttf|otf)$/i.test(assetInfo.name)) {
            return `assets/fonts/[name]-[hash].${ext}`;
          }
          if (/\.css$/i.test(assetInfo.name)) {
            return `assets/css/[name]-[hash].${ext}`;
          }
          return `assets/[name]-[hash].${ext}`;
        },
      },
    },
    chunkSizeWarningLimit: 300,
    reportCompressedSize: false,
    target: "es2020",
    cssCodeSplit: true,
    assetsInlineLimit: 2048,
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
    // proxy: {
    //   "/api": {
    //     target: "https://khalidelectronics.co.ke",
    //     changeOrigin: true,
    //     secure: false,
    //   },
    // },
  },
});
