// vite.config.ts
import { defineConfig } from "file:///C:/Users/TalhaBhutta/Documents/crosscheck/crosscheck-extension/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/TalhaBhutta/Documents/crosscheck/crosscheck-extension/node_modules/@vitejs/plugin-react/dist/index.mjs";
import { crx } from "file:///C:/Users/TalhaBhutta/Documents/crosscheck/crosscheck-extension/node_modules/@crxjs/vite-plugin/dist/index.mjs";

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
    "scripting",
    "declarativeNetRequest",
    "declarativeNetRequestFeedback",
    "webRequest",
    "unlimitedStorage",
    "debugger",
    "geolocation",
    "tabCapture",
    "offscreen"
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
    },
    {
      matches: ["<all_urls>"],
      js: ["src/content-scripts/inject.ts"]
    }
  ],
  externally_connectable: {
    matches: ["http://localhost:3000/*"]
  }
};

// vite.config.ts
import svgr from "file:///C:/Users/TalhaBhutta/Documents/crosscheck/crosscheck-extension/node_modules/vite-plugin-svgr/dist/index.mjs";
import ts from "file:///C:/Users/TalhaBhutta/Documents/crosscheck/crosscheck-extension/node_modules/vite-plugin-ts/index.js";
import { resolve } from "path";
import hotReloadExtension from "file:///C:/Users/TalhaBhutta/Documents/crosscheck/crosscheck-extension/node_modules/hot-reload-extension-vite/dist/main.mjs";
var __vite_injected_original_dirname = "C:\\Users\\TalhaBhutta\\Documents\\crosscheck\\crosscheck-extension";
var vite_config_default = defineConfig({
  build: {
    chunkSizeWarningLimit: 1e3,
    rollupOptions: {
      input: {
        inject: resolve(__vite_injected_original_dirname, "src/content-scripts/inject.ts")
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAibWFuaWZlc3QuanNvbiJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXFRhbGhhQmh1dHRhXFxcXERvY3VtZW50c1xcXFxjcm9zc2NoZWNrXFxcXGNyb3NzY2hlY2stZXh0ZW5zaW9uXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxUYWxoYUJodXR0YVxcXFxEb2N1bWVudHNcXFxcY3Jvc3NjaGVja1xcXFxjcm9zc2NoZWNrLWV4dGVuc2lvblxcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMvVGFsaGFCaHV0dGEvRG9jdW1lbnRzL2Nyb3NzY2hlY2svY3Jvc3NjaGVjay1leHRlbnNpb24vdml0ZS5jb25maWcudHNcIjtpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tIFwidml0ZVwiO1xyXG5pbXBvcnQgcmVhY3QgZnJvbSBcIkB2aXRlanMvcGx1Z2luLXJlYWN0XCI7XHJcbmltcG9ydCB7IGNyeCwgTWFuaWZlc3RWM0V4cG9ydCB9IGZyb20gXCJAY3J4anMvdml0ZS1wbHVnaW5cIjtcclxuaW1wb3J0IG1hbmlmZXN0IGZyb20gXCIuL21hbmlmZXN0Lmpzb25cIjtcclxuaW1wb3J0IHN2Z3IgZnJvbSBcInZpdGUtcGx1Z2luLXN2Z3JcIjtcclxuaW1wb3J0IHRzIGZyb20gXCJ2aXRlLXBsdWdpbi10c1wiO1xyXG5cclxuaW1wb3J0IHsgcmVzb2x2ZSB9IGZyb20gXCJwYXRoXCI7XHJcblxyXG5pbXBvcnQgaG90UmVsb2FkRXh0ZW5zaW9uIGZyb20gXCJob3QtcmVsb2FkLWV4dGVuc2lvbi12aXRlXCI7XHJcblxyXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xyXG4gXHJcbiAgYnVpbGQ6IHtcclxuICAgIGNodW5rU2l6ZVdhcm5pbmdMaW1pdDogMTAwMCxcclxuICAgIHJvbGx1cE9wdGlvbnM6IHtcclxuICAgICAgaW5wdXQ6IHtcclxuICAgICAgICBpbmplY3Q6IHJlc29sdmUoX19kaXJuYW1lLCBcInNyYy9jb250ZW50LXNjcmlwdHMvaW5qZWN0LnRzXCIpLFxyXG4gICAgICB9LFxyXG4gICAgICBvdXRwdXQ6IHtcclxuICAgICAgICBlbnRyeUZpbGVOYW1lczogXCJhc3NldHMvW25hbWVdLmpzXCIsXHJcbiAgICAgICAgY2h1bmtGaWxlTmFtZXM6IFwiYXNzZXRzL1tuYW1lXS5qc1wiLFxyXG4gICAgICAgIGFzc2V0RmlsZU5hbWVzOiBcImFzc2V0cy9bbmFtZV0uW2V4dF1cIixcclxuICAgICAgfSxcclxuICAgIH0sXHJcbiAgfSxcclxuXHJcbiAgcGx1Z2luczogW1xyXG4gICAgc3ZncigpLFxyXG4gICAgcmVhY3QoKSxcclxuICAgIHRzKCksXHJcbiAgICBjcngoeyBtYW5pZmVzdDogbWFuaWZlc3QgYXMgdW5rbm93biBhcyBNYW5pZmVzdFYzRXhwb3J0IH0pLFxyXG4gICAgaG90UmVsb2FkRXh0ZW5zaW9uKHtcclxuICAgICAgbG9nOiB0cnVlLFxyXG4gICAgICBiYWNrZ3JvdW5kUGF0aDogXCJhc3NldHMvW25hbWVdLmpzXCIsIC8vIHJlbGF0aXZlIHBhdGggdG8gYmFja2dyb3VuZCBzY3JpcHQgZmlsZVxyXG4gICAgfSksXHJcbiAgXSxcclxufSk7XHJcbiIsICJ7XHJcbiAgXCJtYW5pZmVzdF92ZXJzaW9uXCI6IDMsXHJcbiAgXCJuYW1lXCI6IFwiQ3Jvc3MgQ2hlY2tcIixcclxuICBcInZlcnNpb25cIjogXCIxLjAuMFwiLFxyXG4gIFwiZGVzY3JpcHRpb25cIjogXCJDcm9zcyBDaGVjayBFeHRlbnNpb25cIixcclxuICBcImljb25zXCI6IHtcclxuICAgIFwiMTZcIjogXCJpY29uLnBuZ1wiLFxyXG4gICAgXCIzMlwiOiBcImljb24ucG5nXCIsXHJcbiAgICBcIjY0XCI6IFwiaWNvbi5wbmdcIixcclxuICAgIFwiMTI4XCI6IFwiaWNvbi5wbmdcIlxyXG4gIH0sXHJcbiAgXCJhY3Rpb25cIjoge1xyXG4gICAgXCJkZWZhdWx0X3BvcHVwXCI6IFwiaW5kZXguaHRtbFwiLFxyXG4gICAgXCJkZWZhdWx0X3RpdGxlXCI6IFwiQ3Jvc3MgQ2hlY2tcIixcclxuICAgIFwiZGVmYXVsdF9pY29uXCI6IFwiaWNvbi5wbmdcIlxyXG4gIH0sXHJcbiAgXCJob3N0X3Blcm1pc3Npb25zXCI6IFtcIjxhbGxfdXJscz5cIl0sXHJcblxyXG4gIFwicGVybWlzc2lvbnNcIjogW1xyXG4gICAgXCJhY3RpdmVUYWJcIixcclxuICAgIFwidGFic1wiLFxyXG4gICAgXCJzdG9yYWdlXCIsXHJcbiAgICBcInNjcmlwdGluZ1wiLFxyXG4gICAgXCJkZWNsYXJhdGl2ZU5ldFJlcXVlc3RcIixcclxuICAgIFwiZGVjbGFyYXRpdmVOZXRSZXF1ZXN0RmVlZGJhY2tcIixcclxuICAgIFwid2ViUmVxdWVzdFwiLFxyXG4gICAgXCJ1bmxpbWl0ZWRTdG9yYWdlXCIsXHJcbiAgICBcImRlYnVnZ2VyXCIsXHJcbiAgICBcImdlb2xvY2F0aW9uXCIsXHJcbiAgICBcInRhYkNhcHR1cmVcIixcclxuICAgIFwib2Zmc2NyZWVuXCJcclxuICBdLFxyXG5cclxuICBcImJhY2tncm91bmRcIjoge1xyXG4gICAgXCJzZXJ2aWNlX3dvcmtlclwiOiBcInNyYy9iYWNrZ3JvdW5kL2luZGV4LnRzXCIsXHJcbiAgICBcInR5cGVcIjogXCJtb2R1bGVcIlxyXG4gIH0sXHJcblxyXG4gIFwiY29udGVudF9zZWN1cml0eV9wb2xpY3lcIjoge1xyXG4gICAgXCJleHRlbnNpb25fcGFnZXNcIjogXCJzY3JpcHQtc3JjICdzZWxmJzsgb2JqZWN0LXNyYyAnc2VsZic7XCJcclxuICB9LFxyXG4gIFwiY29udGVudF9zY3JpcHRzXCI6IFtcclxuICAgIHtcclxuICAgICAgXCJtYXRjaGVzXCI6IFtcIjxhbGxfdXJscz5cIl0sXHJcbiAgICAgIFwianNcIjogW1wic3JjL2NvbnRlbnQtc2NyaXB0cy9jb250ZW50LXNjcmlwdC50c3hcIl1cclxuICAgIH0sXHJcbiAgICB7XHJcbiAgICAgIFwibWF0Y2hlc1wiOiBbXCI8YWxsX3VybHM+XCJdLFxyXG4gICAgICBcImpzXCI6IFtcInNyYy9jb250ZW50LXNjcmlwdHMvaW5qZWN0LnRzXCJdXHJcbiAgICB9XHJcbiAgXSxcclxuICBcImV4dGVybmFsbHlfY29ubmVjdGFibGVcIjoge1xyXG4gICAgXCJtYXRjaGVzXCI6IFtcImh0dHA6Ly9sb2NhbGhvc3Q6MzAwMC8qXCJdXHJcbiAgfVxyXG59XHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBd1gsU0FBUyxvQkFBb0I7QUFDclosT0FBTyxXQUFXO0FBQ2xCLFNBQVMsV0FBNkI7OztBQ0Z0QztBQUFBLEVBQ0Usa0JBQW9CO0FBQUEsRUFDcEIsTUFBUTtBQUFBLEVBQ1IsU0FBVztBQUFBLEVBQ1gsYUFBZTtBQUFBLEVBQ2YsT0FBUztBQUFBLElBQ1AsTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sT0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUNBLFFBQVU7QUFBQSxJQUNSLGVBQWlCO0FBQUEsSUFDakIsZUFBaUI7QUFBQSxJQUNqQixjQUFnQjtBQUFBLEVBQ2xCO0FBQUEsRUFDQSxrQkFBb0IsQ0FBQyxZQUFZO0FBQUEsRUFFakMsYUFBZTtBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLEVBQ0Y7QUFBQSxFQUVBLFlBQWM7QUFBQSxJQUNaLGdCQUFrQjtBQUFBLElBQ2xCLE1BQVE7QUFBQSxFQUNWO0FBQUEsRUFFQSx5QkFBMkI7QUFBQSxJQUN6QixpQkFBbUI7QUFBQSxFQUNyQjtBQUFBLEVBQ0EsaUJBQW1CO0FBQUEsSUFDakI7QUFBQSxNQUNFLFNBQVcsQ0FBQyxZQUFZO0FBQUEsTUFDeEIsSUFBTSxDQUFDLHdDQUF3QztBQUFBLElBQ2pEO0FBQUEsSUFDQTtBQUFBLE1BQ0UsU0FBVyxDQUFDLFlBQVk7QUFBQSxNQUN4QixJQUFNLENBQUMsK0JBQStCO0FBQUEsSUFDeEM7QUFBQSxFQUNGO0FBQUEsRUFDQSx3QkFBMEI7QUFBQSxJQUN4QixTQUFXLENBQUMseUJBQXlCO0FBQUEsRUFDdkM7QUFDRjs7O0FEbERBLE9BQU8sVUFBVTtBQUNqQixPQUFPLFFBQVE7QUFFZixTQUFTLGVBQWU7QUFFeEIsT0FBTyx3QkFBd0I7QUFUL0IsSUFBTSxtQ0FBbUM7QUFXekMsSUFBTyxzQkFBUSxhQUFhO0FBQUEsRUFFMUIsT0FBTztBQUFBLElBQ0wsdUJBQXVCO0FBQUEsSUFDdkIsZUFBZTtBQUFBLE1BQ2IsT0FBTztBQUFBLFFBQ0wsUUFBUSxRQUFRLGtDQUFXLCtCQUErQjtBQUFBLE1BQzVEO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixnQkFBZ0I7QUFBQSxRQUNoQixnQkFBZ0I7QUFBQSxRQUNoQixnQkFBZ0I7QUFBQSxNQUNsQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQUEsRUFFQSxTQUFTO0FBQUEsSUFDUCxLQUFLO0FBQUEsSUFDTCxNQUFNO0FBQUEsSUFDTixHQUFHO0FBQUEsSUFDSCxJQUFJLEVBQUUsVUFBVSxpQkFBd0MsQ0FBQztBQUFBLElBQ3pELG1CQUFtQjtBQUFBLE1BQ2pCLEtBQUs7QUFBQSxNQUNMLGdCQUFnQjtBQUFBO0FBQUEsSUFDbEIsQ0FBQztBQUFBLEVBQ0g7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogW10KfQo=
