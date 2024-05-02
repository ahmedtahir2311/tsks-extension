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
    "activeTab",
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
  content_scripts: [
    {
      matches: ["<all_urls>"],
      js: ["src/content-scripts/content-script.tsx"]
    }
  ],
  web_accessible_resources: [
    {
      resources: ["assets/crosscheck-devtools.js", "permissions.js"],
      matches: ["<all_urls>"]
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAibWFuaWZlc3QuanNvbiJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXEZhaXphblxcXFxEb3dubG9hZHNcXFxcT2ZmaWNlXFxcXGNyb3NzY2hlY2stZXh0ZW5zaW9uXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxGYWl6YW5cXFxcRG93bmxvYWRzXFxcXE9mZmljZVxcXFxjcm9zc2NoZWNrLWV4dGVuc2lvblxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvRmFpemFuL0Rvd25sb2Fkcy9PZmZpY2UvY3Jvc3NjaGVjay1leHRlbnNpb24vdml0ZS5jb25maWcudHNcIjtpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tICd2aXRlJztcclxuaW1wb3J0IHJlYWN0IGZyb20gJ0B2aXRlanMvcGx1Z2luLXJlYWN0JztcclxuaW1wb3J0IHsgY3J4LCBNYW5pZmVzdFYzRXhwb3J0IH0gZnJvbSAnQGNyeGpzL3ZpdGUtcGx1Z2luJztcclxuaW1wb3J0IG1hbmlmZXN0IGZyb20gJy4vbWFuaWZlc3QuanNvbic7XHJcbmltcG9ydCBzdmdyIGZyb20gJ3ZpdGUtcGx1Z2luLXN2Z3InO1xyXG5pbXBvcnQgdHMgZnJvbSAndml0ZS1wbHVnaW4tdHMnO1xyXG5cclxuaW1wb3J0IHsgcmVzb2x2ZSB9IGZyb20gJ3BhdGgnO1xyXG5cclxuaW1wb3J0IGhvdFJlbG9hZEV4dGVuc2lvbiBmcm9tICdob3QtcmVsb2FkLWV4dGVuc2lvbi12aXRlJztcclxuXHJcbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XHJcbiAgYnVpbGQ6IHtcclxuICAgIGNodW5rU2l6ZVdhcm5pbmdMaW1pdDogMTAwMCxcclxuICAgIHJvbGx1cE9wdGlvbnM6IHtcclxuICAgICAgaW5wdXQ6IHtcclxuICAgICAgICAnY3Jvc3NjaGVjay1kZXZ0b29scyc6IHJlc29sdmUoXHJcbiAgICAgICAgICBfX2Rpcm5hbWUsXHJcbiAgICAgICAgICAnc3JjL2NvbnRlbnQtc2NyaXB0cy9jcm9zc2NoZWNrLWRldnRvb2xzLnRzJ1xyXG4gICAgICAgICksXHJcbiAgICAgIH0sXHJcbiAgICAgIG91dHB1dDoge1xyXG4gICAgICAgIGVudHJ5RmlsZU5hbWVzOiAnYXNzZXRzL1tuYW1lXS5qcycsXHJcbiAgICAgICAgY2h1bmtGaWxlTmFtZXM6ICdhc3NldHMvW25hbWVdLmpzJyxcclxuICAgICAgICBhc3NldEZpbGVOYW1lczogJ2Fzc2V0cy9bbmFtZV0uW2V4dF0nLFxyXG4gICAgICB9LFxyXG4gICAgfSxcclxuICB9LFxyXG5cclxuICBwbHVnaW5zOiBbXHJcbiAgICBzdmdyKCksXHJcbiAgICByZWFjdCgpLFxyXG4gICAgdHMoKSxcclxuICAgIGNyeCh7IG1hbmlmZXN0OiBtYW5pZmVzdCBhcyB1bmtub3duIGFzIE1hbmlmZXN0VjNFeHBvcnQgfSksXHJcbiAgICBob3RSZWxvYWRFeHRlbnNpb24oe1xyXG4gICAgICBsb2c6IHRydWUsXHJcbiAgICAgIGJhY2tncm91bmRQYXRoOiAnYXNzZXRzL1tuYW1lXS5qcycsIC8vIHJlbGF0aXZlIHBhdGggdG8gYmFja2dyb3VuZCBzY3JpcHQgZmlsZVxyXG4gICAgfSksXHJcbiAgXSxcclxufSk7XHJcbiIsICJ7XHJcbiAgXCJtYW5pZmVzdF92ZXJzaW9uXCI6IDMsXHJcbiAgXCJuYW1lXCI6IFwiQ3Jvc3MgQ2hlY2tcIixcclxuICBcInZlcnNpb25cIjogXCIxLjAuMFwiLFxyXG4gIFwiZGVzY3JpcHRpb25cIjogXCJDcm9zcyBDaGVjayBFeHRlbnNpb25cIixcclxuICBcImljb25zXCI6IHtcclxuICAgIFwiMTZcIjogXCJpY29uLnBuZ1wiLFxyXG4gICAgXCIzMlwiOiBcImljb24ucG5nXCIsXHJcbiAgICBcIjY0XCI6IFwiaWNvbi5wbmdcIixcclxuICAgIFwiMTI4XCI6IFwiaWNvbi5wbmdcIlxyXG4gIH0sXHJcbiAgXCJhY3Rpb25cIjoge1xyXG4gICAgXCJkZWZhdWx0X3BvcHVwXCI6IFwiaW5kZXguaHRtbFwiLFxyXG4gICAgXCJkZWZhdWx0X3RpdGxlXCI6IFwiQ3Jvc3MgQ2hlY2tcIixcclxuICAgIFwiZGVmYXVsdF9pY29uXCI6IFwiaWNvbi5wbmdcIlxyXG4gIH0sXHJcbiAgXCJob3N0X3Blcm1pc3Npb25zXCI6IFtcIjxhbGxfdXJscz5cIl0sXHJcblxyXG4gIFwicGVybWlzc2lvbnNcIjogW1xyXG4gICAgXCJhY3RpdmVUYWJcIixcclxuICAgIFwidGFic1wiLFxyXG4gICAgXCJzdG9yYWdlXCIsXHJcbiAgICBcIndlYlJlcXVlc3RcIixcclxuICAgIFwidGFiQ2FwdHVyZVwiLFxyXG4gICAgXCJzY3JpcHRpbmdcIixcclxuICAgIFwib2Zmc2NyZWVuXCIsXHJcbiAgICBcImRlc2t0b3BDYXB0dXJlXCJcclxuICBdLFxyXG5cclxuICBcImJhY2tncm91bmRcIjoge1xyXG4gICAgXCJzZXJ2aWNlX3dvcmtlclwiOiBcInNyYy9iYWNrZ3JvdW5kL2luZGV4LnRzXCIsXHJcbiAgICBcInR5cGVcIjogXCJtb2R1bGVcIlxyXG4gIH0sXHJcblxyXG4gIFwiY29udGVudF9zZWN1cml0eV9wb2xpY3lcIjoge1xyXG4gICAgXCJleHRlbnNpb25fcGFnZXNcIjogXCJzY3JpcHQtc3JjICdzZWxmJzsgb2JqZWN0LXNyYyAnc2VsZic7XCJcclxuICB9LFxyXG4gIFwiY29udGVudF9zY3JpcHRzXCI6IFtcclxuICAgIHtcclxuICAgICAgXCJtYXRjaGVzXCI6IFtcIjxhbGxfdXJscz5cIl0sXHJcbiAgICAgIFwianNcIjogW1wic3JjL2NvbnRlbnQtc2NyaXB0cy9jb250ZW50LXNjcmlwdC50c3hcIl1cclxuICAgIH1cclxuICBdLFxyXG4gIFwid2ViX2FjY2Vzc2libGVfcmVzb3VyY2VzXCI6IFtcclxuICAgIHtcclxuICAgICAgXCJyZXNvdXJjZXNcIjogW1wiYXNzZXRzL2Nyb3NzY2hlY2stZGV2dG9vbHMuanNcIiwgXCJwZXJtaXNzaW9ucy5qc1wiXSxcclxuICAgICAgXCJtYXRjaGVzXCI6IFtcIjxhbGxfdXJscz5cIl1cclxuICAgIH1cclxuICBdLFxyXG4gIFwiZXh0ZXJuYWxseV9jb25uZWN0YWJsZVwiOiB7XHJcbiAgICBcIm1hdGNoZXNcIjogW1xyXG4gICAgICBcImh0dHA6Ly9sb2NhbGhvc3Q6MzAwMC8qXCIsXHJcbiAgICAgIFwiaHR0cHM6Ly9hcHAtZGV2LmNyb3NzY2hlY2suY2xvdWQvKlwiLFxyXG4gICAgICBcImh0dHBzOi8vYXBwLmNyb3NzY2hlY2suY2xvdWQvKlwiXHJcbiAgICBdXHJcbiAgfVxyXG59XHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBNlYsU0FBUyxvQkFBb0I7QUFDMVgsT0FBTyxXQUFXO0FBQ2xCLFNBQVMsV0FBNkI7OztBQ0Z0QztBQUFBLEVBQ0Usa0JBQW9CO0FBQUEsRUFDcEIsTUFBUTtBQUFBLEVBQ1IsU0FBVztBQUFBLEVBQ1gsYUFBZTtBQUFBLEVBQ2YsT0FBUztBQUFBLElBQ1AsTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUNBLFFBQVU7QUFBQSxJQUNSLGVBQWlCO0FBQUEsSUFDakIsZUFBaUI7QUFBQSxJQUNqQixjQUFnQjtBQUFBLEVBQ2xCO0FBQUEsRUFDQSxrQkFBb0IsQ0FBQyxZQUFZO0FBQUEsRUFFakMsYUFBZTtBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsRUFDRjtBQUFBLEVBRUEsWUFBYztBQUFBLElBQ1osZ0JBQWtCO0FBQUEsSUFDbEIsTUFBUTtBQUFBLEVBQ1Y7QUFBQSxFQUVBLHlCQUEyQjtBQUFBLElBQ3pCLGlCQUFtQjtBQUFBLEVBQ3JCO0FBQUEsRUFDQSxpQkFBbUI7QUFBQSxJQUNqQjtBQUFBLE1BQ0UsU0FBVyxDQUFDLFlBQVk7QUFBQSxNQUN4QixJQUFNLENBQUMsd0NBQXdDO0FBQUEsSUFDakQ7QUFBQSxFQUNGO0FBQUEsRUFDQSwwQkFBNEI7QUFBQSxJQUMxQjtBQUFBLE1BQ0UsV0FBYSxDQUFDLGlDQUFpQyxnQkFBZ0I7QUFBQSxNQUMvRCxTQUFXLENBQUMsWUFBWTtBQUFBLElBQzFCO0FBQUEsRUFDRjtBQUFBLEVBQ0Esd0JBQTBCO0FBQUEsSUFDeEIsU0FBVztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQ0Y7OztBRHBEQSxPQUFPLFVBQVU7QUFDakIsT0FBTyxRQUFRO0FBRWYsU0FBUyxlQUFlO0FBRXhCLE9BQU8sd0JBQXdCO0FBVC9CLElBQU0sbUNBQW1DO0FBV3pDLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLE9BQU87QUFBQSxJQUNMLHVCQUF1QjtBQUFBLElBQ3ZCLGVBQWU7QUFBQSxNQUNiLE9BQU87QUFBQSxRQUNMLHVCQUF1QjtBQUFBLFVBQ3JCO0FBQUEsVUFDQTtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixnQkFBZ0I7QUFBQSxRQUNoQixnQkFBZ0I7QUFBQSxRQUNoQixnQkFBZ0I7QUFBQSxNQUNsQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQUEsRUFFQSxTQUFTO0FBQUEsSUFDUCxLQUFLO0FBQUEsSUFDTCxNQUFNO0FBQUEsSUFDTixHQUFHO0FBQUEsSUFDSCxJQUFJLEVBQUUsVUFBVSxpQkFBd0MsQ0FBQztBQUFBLElBQ3pELG1CQUFtQjtBQUFBLE1BQ2pCLEtBQUs7QUFBQSxNQUNMLGdCQUFnQjtBQUFBO0FBQUEsSUFDbEIsQ0FBQztBQUFBLEVBQ0g7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogW10KfQo=
