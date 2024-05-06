// vite.config.ts
import { defineConfig } from "file:///C:/Users/Faizan/Downloads/Office/crosscheck-extension/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/Faizan/Downloads/Office/crosscheck-extension/node_modules/@vitejs/plugin-react/dist/index.mjs";
import { crx } from "file:///C:/Users/Faizan/Downloads/Office/crosscheck-extension/node_modules/@crxjs/vite-plugin/dist/index.mjs";

// manifest.json
var manifest_default = {
  manifest_version: 3,
  name: "Cross Check",
  version: "1.0.0",
  description: "Cross Check Extension",
  icons: {
    "16": "icon.png",
    "32": "icon.png",
    "64": "icon.png",
    "128": "icon.png"
  },
  action: {
    default_popup: "index.html",
    default_title: "Cross Check",
    default_icon: "icon.png"
  },
  host_permissions: ["<all_urls>"],
  permissions: [
    "tabs",
    "storage",
    "webRequest",
    "tabCapture",
    "scripting",
    "offscreen",
    "desktopCapture"
  ],
  background: {
    service_worker: "src/background/index.ts",
    type: "module"
  },
  content_security_policy: {
    extension_pages: "script-src 'self'; object-src 'self';"
  },
  web_accessible_resources: [
    {
      resources: ["assets/crosscheck-devtools.js", "permissions.js"],
      matches: ["<all_urls>"]
    }
  ],
  content_scripts: [
    {
      matches: ["<all_urls>"],
      js: ["src/content-scripts/content-script.tsx"]
    }
  ],
  externally_connectable: {
    matches: [
      "http://localhost:3000/*",
      "https://app-dev.crosscheck.cloud/*",
      "https://app.crosscheck.cloud/*"
    ]
  }
};

// vite.config.ts
import svgr from "file:///C:/Users/Faizan/Downloads/Office/crosscheck-extension/node_modules/vite-plugin-svgr/dist/index.mjs";
import ts from "file:///C:/Users/Faizan/Downloads/Office/crosscheck-extension/node_modules/vite-plugin-ts/index.js";
import { resolve } from "path";
import hotReloadExtension from "file:///C:/Users/Faizan/Downloads/Office/crosscheck-extension/node_modules/hot-reload-extension-vite/dist/main.mjs";
var __vite_injected_original_dirname = "C:\\Users\\Faizan\\Downloads\\Office\\crosscheck-extension";
var vite_config_default = defineConfig({
  build: {
    chunkSizeWarningLimit: 1e3,
    rollupOptions: {
      input: {
        "crosscheck-devtools": resolve(
          __vite_injected_original_dirname,
          "src/content-scripts/crosscheck-devtools.ts"
        )
      },
      output: {
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: "assets/[name].[ext]"
      }
    }
  },
  plugins: [
    svgr(),
    react(),
    ts(),
    crx({ manifest: manifest_default }),
    hotReloadExtension({
      log: true,
      backgroundPath: "assets/[name].js"
      // relative path to background script file
    })
  ]
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAibWFuaWZlc3QuanNvbiJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXEZhaXphblxcXFxEb3dubG9hZHNcXFxcT2ZmaWNlXFxcXGNyb3NzY2hlY2stZXh0ZW5zaW9uXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxGYWl6YW5cXFxcRG93bmxvYWRzXFxcXE9mZmljZVxcXFxjcm9zc2NoZWNrLWV4dGVuc2lvblxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvRmFpemFuL0Rvd25sb2Fkcy9PZmZpY2UvY3Jvc3NjaGVjay1leHRlbnNpb24vdml0ZS5jb25maWcudHNcIjtpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tICd2aXRlJztcclxuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0JztcclxuaW1wb3J0IHsgY3J4LCBNYW5pZmVzdFYzRXhwb3J0IH0gZnJvbSAnQGNyeGpzL3ZpdGUtcGx1Z2luJztcclxuaW1wb3J0IG1hbmlmZXN0IGZyb20gJy4vbWFuaWZlc3QuanNvbic7XHJcbmltcG9ydCBzdmdyIGZyb20gJ3ZpdGUtcGx1Z2luLXN2Z3InO1xyXG5pbXBvcnQgdHMgZnJvbSAndml0ZS1wbHVnaW4tdHMnO1xyXG5cclxuaW1wb3J0IHsgcmVzb2x2ZSB9IGZyb20gJ3BhdGgnO1xyXG5cclxuaW1wb3J0IGhvdFJlbG9hZEV4dGVuc2lvbiBmcm9tICdob3QtcmVsb2FkLWV4dGVuc2lvbi12aXRlJztcclxuXHJcbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XHJcbiAgYnVpbGQ6IHtcclxuICAgIGNodW5rU2l6ZVdhcm5pbmdMaW1pdDogMTAwMCxcclxuICAgIHJvbGx1cE9wdGlvbnM6IHtcclxuICAgICAgaW5wdXQ6IHtcclxuICAgICAgICAnY3Jvc3NjaGVjay1kZXZ0b29scyc6IHJlc29sdmUoXHJcbiAgICAgICAgICBfX2Rpcm5hbWUsXHJcbiAgICAgICAgICAnc3JjL2NvbnRlbnQtc2NyaXB0cy9jcm9zc2NoZWNrLWRldnRvb2xzLnRzJ1xyXG4gICAgICAgICksXHJcbiAgICAgIH0sXHJcbiAgICAgIG91dHB1dDoge1xyXG4gICAgICAgIGVudHJ5RmlsZU5hbWVzOiAnYXNzZXRzL1tuYW1lXS5qcycsXHJcbiAgICAgICAgY2h1bmtGaWxlTmFtZXM6ICdhc3NldHMvW25hbWVdLmpzJyxcclxuICAgICAgICBhc3NldEZpbGVOYW1lczogJ2Fzc2V0cy9bbmFtZV0uW2V4dF0nLFxyXG4gICAgICB9LFxyXG4gICAgfSxcclxuICB9LFxyXG5cclxuICBwbHVnaW5zOiBbXHJcbiAgICBzdmdyKCksXHJcbiAgICByZWFjdCgpLFxyXG4gICAgdHMoKSxcclxuICAgIGNyeCh7IG1hbmlmZXN0OiBtYW5pZmVzdCBhcyB1bmtub3duIGFzIE1hbmlmZXN0VjNFeHBvcnQgfSksXHJcbiAgICBob3RSZWxvYWRFeHRlbnNpb24oe1xyXG4gICAgICBsb2c6IHRydWUsXHJcbiAgICAgIGJhY2tncm91bmRQYXRoOiAnYXNzZXRzL1tuYW1lXS5qcycsIC8vIHJlbGF0aXZlIHBhdGggdG8gYmFja2dyb3VuZCBzY3JpcHQgZmlsZVxyXG4gICAgfSksXHJcbiAgXSxcclxufSk7XHJcbiIsICJ7XHJcbiAgXCJtYW5pZmVzdF92ZXJzaW9uXCI6IDMsXHJcbiAgXCJuYW1lXCI6IFwiQ3Jvc3MgQ2hlY2tcIixcclxuICBcInZlcnNpb25cIjogXCIxLjAuMFwiLFxyXG4gIFwiZGVzY3JpcHRpb25cIjogXCJDcm9zcyBDaGVjayBFeHRlbnNpb25cIixcclxuICBcImljb25zXCI6IHtcclxuICAgIFwiMTZcIjogXCJpY29uLnBuZ1wiLFxyXG4gICAgXCIzMlwiOiBcImljb24ucG5nXCIsXHJcbiAgICBcIjY0XCI6IFwiaWNvbi5wbmdcIixcclxuICAgIFwiMTI4XCI6IFwiaWNvbi5wbmdcIlxyXG4gIH0sXHJcbiAgXCJhY3Rpb25cIjoge1xyXG4gICAgXCJkZWZhdWx0X3BvcHVwXCI6IFwiaW5kZXguaHRtbFwiLFxyXG4gICAgXCJkZWZhdWx0X3RpdGxlXCI6IFwiQ3Jvc3MgQ2hlY2tcIixcclxuICAgIFwiZGVmYXVsdF9pY29uXCI6IFwiaWNvbi5wbmdcIlxyXG4gIH0sXHJcbiAgXCJob3N0X3Blcm1pc3Npb25zXCI6IFtcIjxhbGxfdXJscz5cIl0sXHJcblxyXG4gIFwicGVybWlzc2lvbnNcIjogW1xyXG4gICAgXCJ0YWJzXCIsXHJcbiAgICBcInN0b3JhZ2VcIixcclxuICAgIFwid2ViUmVxdWVzdFwiLFxyXG4gICAgXCJ0YWJDYXB0dXJlXCIsXHJcbiAgICBcInNjcmlwdGluZ1wiLFxyXG4gICAgXCJvZmZzY3JlZW5cIixcclxuICAgIFwiZGVza3RvcENhcHR1cmVcIlxyXG4gIF0sXHJcblxyXG4gIFwiYmFja2dyb3VuZFwiOiB7XHJcbiAgICBcInNlcnZpY2Vfd29ya2VyXCI6IFwic3JjL2JhY2tncm91bmQvaW5kZXgudHNcIixcclxuICAgIFwidHlwZVwiOiBcIm1vZHVsZVwiXHJcbiAgfSxcclxuXHJcbiAgXCJjb250ZW50X3NlY3VyaXR5X3BvbGljeVwiOiB7XHJcbiAgICBcImV4dGVuc2lvbl9wYWdlc1wiOiBcInNjcmlwdC1zcmMgJ3NlbGYnOyBvYmplY3Qtc3JjICdzZWxmJztcIlxyXG4gIH0sXHJcbiAgXCJ3ZWJfYWNjZXNzaWJsZV9yZXNvdXJjZXNcIjogW1xyXG4gICAge1xyXG4gICAgICBcInJlc291cmNlc1wiOiBbXCJhc3NldHMvY3Jvc3NjaGVjay1kZXZ0b29scy5qc1wiLCBcInBlcm1pc3Npb25zLmpzXCJdLFxyXG4gICAgICBcIm1hdGNoZXNcIjogW1wiPGFsbF91cmxzPlwiXVxyXG4gICAgfVxyXG4gIF0sXHJcbiAgXCJjb250ZW50X3NjcmlwdHNcIjogW1xyXG4gICAge1xyXG4gICAgICBcIm1hdGNoZXNcIjogW1wiPGFsbF91cmxzPlwiXSxcclxuICAgICAgXCJqc1wiOiBbXCJzcmMvY29udGVudC1zY3JpcHRzL2NvbnRlbnQtc2NyaXB0LnRzeFwiXVxyXG4gICAgfVxyXG4gIF0sXHJcbiAgXCJleHRlcm5hbGx5X2Nvbm5lY3RhYmxlXCI6IHtcclxuICAgIFwibWF0Y2hlc1wiOiBbXHJcbiAgICAgIFwiaHR0cDovL2xvY2FsaG9zdDozMDAwLypcIixcclxuICAgICAgXCJodHRwczovL2FwcC1kZXYuY3Jvc3NjaGVjay5jbG91ZC8qXCIsXHJcbiAgICAgIFwiaHR0cHM6Ly9hcHAuY3Jvc3NjaGVjay5jbG91ZC8qXCJcclxuICAgIF1cclxuICB9XHJcbn1cclxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUE2VixTQUFTLG9CQUFvQjtBQUMxWCxPQUFPLFdBQVc7QUFDbEIsU0FBUyxXQUE2Qjs7O0FDRnRDO0FBQUEsRUFDRSxrQkFBb0I7QUFBQSxFQUNwQixNQUFRO0FBQUEsRUFDUixTQUFXO0FBQUEsRUFDWCxhQUFlO0FBQUEsRUFDZixPQUFTO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixPQUFPO0FBQUEsRUFDVDtBQUFBLEVBQ0EsUUFBVTtBQUFBLElBQ1IsZUFBaUI7QUFBQSxJQUNqQixlQUFpQjtBQUFBLElBQ2pCLGNBQWdCO0FBQUEsRUFDbEI7QUFBQSxFQUNBLGtCQUFvQixDQUFDLFlBQVk7QUFBQSxFQUVqQyxhQUFlO0FBQUEsSUFDYjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLEVBQ0Y7QUFBQSxFQUVBLFlBQWM7QUFBQSxJQUNaLGdCQUFrQjtBQUFBLElBQ2xCLE1BQVE7QUFBQSxFQUNWO0FBQUEsRUFFQSx5QkFBMkI7QUFBQSxJQUN6QixpQkFBbUI7QUFBQSxFQUNyQjtBQUFBLEVBQ0EsMEJBQTRCO0FBQUEsSUFDMUI7QUFBQSxNQUNFLFdBQWEsQ0FBQyxpQ0FBaUMsZ0JBQWdCO0FBQUEsTUFDL0QsU0FBVyxDQUFDLFlBQVk7QUFBQSxJQUMxQjtBQUFBLEVBQ0Y7QUFBQSxFQUNBLGlCQUFtQjtBQUFBLElBQ2pCO0FBQUEsTUFDRSxTQUFXLENBQUMsWUFBWTtBQUFBLE1BQ3hCLElBQU0sQ0FBQyx3Q0FBd0M7QUFBQSxJQUNqRDtBQUFBLEVBQ0Y7QUFBQSxFQUNBLHdCQUEwQjtBQUFBLElBQ3hCLFNBQVc7QUFBQSxNQUNUO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUNGOzs7QURuREEsT0FBTyxVQUFVO0FBQ2pCLE9BQU8sUUFBUTtBQUVmLFNBQVMsZUFBZTtBQUV4QixPQUFPLHdCQUF3QjtBQVQvQixJQUFNLG1DQUFtQztBQVd6QyxJQUFPLHNCQUFRLGFBQWE7QUFBQSxFQUMxQixPQUFPO0FBQUEsSUFDTCx1QkFBdUI7QUFBQSxJQUN2QixlQUFlO0FBQUEsTUFDYixPQUFPO0FBQUEsUUFDTCx1QkFBdUI7QUFBQSxVQUNyQjtBQUFBLFVBQ0E7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sZ0JBQWdCO0FBQUEsUUFDaEIsZ0JBQWdCO0FBQUEsUUFDaEIsZ0JBQWdCO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUFBLEVBRUEsU0FBUztBQUFBLElBQ1AsS0FBSztBQUFBLElBQ0wsTUFBTTtBQUFBLElBQ04sR0FBRztBQUFBLElBQ0gsSUFBSSxFQUFFLFVBQVUsaUJBQXdDLENBQUM7QUFBQSxJQUN6RCxtQkFBbUI7QUFBQSxNQUNqQixLQUFLO0FBQUEsTUFDTCxnQkFBZ0I7QUFBQTtBQUFBLElBQ2xCLENBQUM7QUFBQSxFQUNIO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
