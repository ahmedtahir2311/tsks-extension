// vite.config.ts
import { defineConfig } from "file:///C:/Users/sprin/OneDrive/Documents/Office/crosscheck-extension/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/sprin/OneDrive/Documents/Office/crosscheck-extension/node_modules/@vitejs/plugin-react/dist/index.mjs";
import { crx } from "file:///C:/Users/sprin/OneDrive/Documents/Office/crosscheck-extension/node_modules/@crxjs/vite-plugin/dist/index.mjs";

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
    "geolocation"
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
      matches: ["http://localhost:3000/*"],
      js: ["src/content-scripts/content-script.tsx"]
    },
    {
      matches: ["http://localhost:3000/*"],
      js: ["src/content-scripts/inject.ts"]
    }
  ]
};

// vite.config.ts
import svgr from "file:///C:/Users/sprin/OneDrive/Documents/Office/crosscheck-extension/node_modules/vite-plugin-svgr/dist/index.mjs";
import hotReloadExtension from "file:///C:/Users/sprin/OneDrive/Documents/Office/crosscheck-extension/node_modules/hot-reload-extension-vite/dist/main.mjs";
var vite_config_default = defineConfig({
  build: {
    chunkSizeWarningLimit: 1e3,
    rollupOptions: {
      input: {
        inject: "src/content-scripts/inject.ts"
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiLCAibWFuaWZlc3QuanNvbiJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiY29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2Rpcm5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXHNwcmluXFxcXE9uZURyaXZlXFxcXERvY3VtZW50c1xcXFxPZmZpY2VcXFxcY3Jvc3NjaGVjay1leHRlbnNpb25cIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXHNwcmluXFxcXE9uZURyaXZlXFxcXERvY3VtZW50c1xcXFxPZmZpY2VcXFxcY3Jvc3NjaGVjay1leHRlbnNpb25cXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0M6L1VzZXJzL3NwcmluL09uZURyaXZlL0RvY3VtZW50cy9PZmZpY2UvY3Jvc3NjaGVjay1leHRlbnNpb24vdml0ZS5jb25maWcudHNcIjtpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tIFwidml0ZVwiO1xyXG5pbXBvcnQgcmVhY3QgZnJvbSBcIkB2aXRlanMvcGx1Z2luLXJlYWN0XCI7XHJcbmltcG9ydCB7IGNyeCwgTWFuaWZlc3RWM0V4cG9ydCB9IGZyb20gXCJAY3J4anMvdml0ZS1wbHVnaW5cIjtcclxuaW1wb3J0IG1hbmlmZXN0IGZyb20gXCIuL21hbmlmZXN0Lmpzb25cIjtcclxuaW1wb3J0IHN2Z3IgZnJvbSBcInZpdGUtcGx1Z2luLXN2Z3JcIjtcclxuaW1wb3J0IHsgcmVzb2x2ZSB9IGZyb20gXCJwYXRoXCI7XHJcblxyXG5pbXBvcnQgaG90UmVsb2FkRXh0ZW5zaW9uIGZyb20gXCJob3QtcmVsb2FkLWV4dGVuc2lvbi12aXRlXCI7XHJcblxyXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xyXG4gIGJ1aWxkOiB7XHJcbiAgICBjaHVua1NpemVXYXJuaW5nTGltaXQ6IDEwMDAsXHJcbiAgICByb2xsdXBPcHRpb25zOiB7XHJcbiAgICAgIGlucHV0OiB7XHJcbiAgICAgICAgaW5qZWN0OiBcInNyYy9jb250ZW50LXNjcmlwdHMvaW5qZWN0LnRzXCIsXHJcbiAgICAgIH0sXHJcbiAgICAgIG91dHB1dDoge1xyXG4gICAgICAgIGVudHJ5RmlsZU5hbWVzOiBcImFzc2V0cy9bbmFtZV0uanNcIixcclxuICAgICAgICBjaHVua0ZpbGVOYW1lczogXCJhc3NldHMvW25hbWVdLmpzXCIsXHJcbiAgICAgICAgYXNzZXRGaWxlTmFtZXM6IFwiYXNzZXRzL1tuYW1lXS5bZXh0XVwiLFxyXG4gICAgICB9LFxyXG4gICAgfSxcclxuICB9LFxyXG5cclxuICBwbHVnaW5zOiBbXHJcbiAgICBzdmdyKCksXHJcbiAgICByZWFjdCgpLFxyXG4gICAgY3J4KHsgbWFuaWZlc3Q6IG1hbmlmZXN0IGFzIHVua25vd24gYXMgTWFuaWZlc3RWM0V4cG9ydCB9KSxcclxuICAgIGhvdFJlbG9hZEV4dGVuc2lvbih7XHJcbiAgICAgIGxvZzogdHJ1ZSxcclxuICAgICAgYmFja2dyb3VuZFBhdGg6IFwiYXNzZXRzL1tuYW1lXS5qc1wiLCAvLyByZWxhdGl2ZSBwYXRoIHRvIGJhY2tncm91bmQgc2NyaXB0IGZpbGVcclxuICAgIH0pLFxyXG4gIF0sXHJcbn0pO1xyXG4iLCAie1xyXG4gIFwibWFuaWZlc3RfdmVyc2lvblwiOiAzLFxyXG4gIFwibmFtZVwiOiBcIkNyb3NzIENoZWNrXCIsXHJcbiAgXCJ2ZXJzaW9uXCI6IFwiMS4wLjBcIixcclxuICBcImRlc2NyaXB0aW9uXCI6IFwiQ3Jvc3MgQ2hlY2sgRXh0ZW5zaW9uXCIsXHJcbiAgXCJpY29uc1wiOiB7XHJcbiAgICBcIjE2XCI6IFwiaWNvbi5wbmdcIixcclxuICAgIFwiMzJcIjogXCJpY29uLnBuZ1wiLFxyXG4gICAgXCI2NFwiOiBcImljb24ucG5nXCIsXHJcbiAgICBcIjEyOFwiOiBcImljb24ucG5nXCJcclxuICB9LFxyXG4gIFwiYWN0aW9uXCI6IHtcclxuICAgIFwiZGVmYXVsdF9wb3B1cFwiOiBcImluZGV4Lmh0bWxcIixcclxuICAgIFwiZGVmYXVsdF90aXRsZVwiOiBcIkNyb3NzIENoZWNrXCIsXHJcbiAgICBcImRlZmF1bHRfaWNvblwiOiBcImljb24ucG5nXCJcclxuICB9LFxyXG4gIFwiaG9zdF9wZXJtaXNzaW9uc1wiOiBbXCI8YWxsX3VybHM+XCJdLFxyXG5cclxuICBcInBlcm1pc3Npb25zXCI6IFtcclxuICAgIFwiYWN0aXZlVGFiXCIsXHJcbiAgICBcInRhYnNcIixcclxuICAgIFwic3RvcmFnZVwiLFxyXG4gICAgXCJzY3JpcHRpbmdcIixcclxuICAgIFwiZGVjbGFyYXRpdmVOZXRSZXF1ZXN0XCIsXHJcbiAgICBcImRlY2xhcmF0aXZlTmV0UmVxdWVzdEZlZWRiYWNrXCIsXHJcbiAgICBcIndlYlJlcXVlc3RcIixcclxuICAgIFwidW5saW1pdGVkU3RvcmFnZVwiLFxyXG4gICAgXCJkZWJ1Z2dlclwiLFxyXG4gICAgXCJnZW9sb2NhdGlvblwiXHJcbiAgXSxcclxuXHJcbiAgXCJiYWNrZ3JvdW5kXCI6IHtcclxuICAgIFwic2VydmljZV93b3JrZXJcIjogXCJzcmMvYmFja2dyb3VuZC9pbmRleC50c1wiLFxyXG4gICAgXCJ0eXBlXCI6IFwibW9kdWxlXCJcclxuICB9LFxyXG5cclxuICBcImNvbnRlbnRfc2VjdXJpdHlfcG9saWN5XCI6IHtcclxuICAgIFwiZXh0ZW5zaW9uX3BhZ2VzXCI6IFwic2NyaXB0LXNyYyAnc2VsZic7IG9iamVjdC1zcmMgJ3NlbGYnO1wiXHJcbiAgfSxcclxuXHJcbiAgXCJjb250ZW50X3NjcmlwdHNcIjogW1xyXG4gICAge1xyXG4gICAgICBcIm1hdGNoZXNcIjogW1wiaHR0cDovL2xvY2FsaG9zdDozMDAwLypcIl0sXHJcbiAgICAgIFwianNcIjogW1wic3JjL2NvbnRlbnQtc2NyaXB0cy9jb250ZW50LXNjcmlwdC50c3hcIl1cclxuICAgIH0sXHJcbiAgICB7XHJcbiAgICAgIFwibWF0Y2hlc1wiOiBbXCJodHRwOi8vbG9jYWxob3N0OjMwMDAvKlwiXSxcclxuICAgICAgXCJqc1wiOiBbXCJzcmMvY29udGVudC1zY3JpcHRzL2luamVjdC50c1wiXVxyXG4gICAgfVxyXG4gIF1cclxufVxyXG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQXVYLFNBQVMsb0JBQW9CO0FBQ3BaLE9BQU8sV0FBVztBQUNsQixTQUFTLFdBQTZCOzs7QUNGdEM7QUFBQSxFQUNFLGtCQUFvQjtBQUFBLEVBQ3BCLE1BQVE7QUFBQSxFQUNSLFNBQVc7QUFBQSxFQUNYLGFBQWU7QUFBQSxFQUNmLE9BQVM7QUFBQSxJQUNQLE1BQU07QUFBQSxJQUNOLE1BQU07QUFBQSxJQUNOLE1BQU07QUFBQSxJQUNOLE9BQU87QUFBQSxFQUNUO0FBQUEsRUFDQSxRQUFVO0FBQUEsSUFDUixlQUFpQjtBQUFBLElBQ2pCLGVBQWlCO0FBQUEsSUFDakIsY0FBZ0I7QUFBQSxFQUNsQjtBQUFBLEVBQ0Esa0JBQW9CLENBQUMsWUFBWTtBQUFBLEVBRWpDLGFBQWU7QUFBQSxJQUNiO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsRUFDRjtBQUFBLEVBRUEsWUFBYztBQUFBLElBQ1osZ0JBQWtCO0FBQUEsSUFDbEIsTUFBUTtBQUFBLEVBQ1Y7QUFBQSxFQUVBLHlCQUEyQjtBQUFBLElBQ3pCLGlCQUFtQjtBQUFBLEVBQ3JCO0FBQUEsRUFFQSxpQkFBbUI7QUFBQSxJQUNqQjtBQUFBLE1BQ0UsU0FBVyxDQUFDLHlCQUF5QjtBQUFBLE1BQ3JDLElBQU0sQ0FBQyx3Q0FBd0M7QUFBQSxJQUNqRDtBQUFBLElBQ0E7QUFBQSxNQUNFLFNBQVcsQ0FBQyx5QkFBeUI7QUFBQSxNQUNyQyxJQUFNLENBQUMsK0JBQStCO0FBQUEsSUFDeEM7QUFBQSxFQUNGO0FBQ0Y7OztBRDlDQSxPQUFPLFVBQVU7QUFHakIsT0FBTyx3QkFBd0I7QUFFL0IsSUFBTyxzQkFBUSxhQUFhO0FBQUEsRUFDMUIsT0FBTztBQUFBLElBQ0wsdUJBQXVCO0FBQUEsSUFDdkIsZUFBZTtBQUFBLE1BQ2IsT0FBTztBQUFBLFFBQ0wsUUFBUTtBQUFBLE1BQ1Y7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLGdCQUFnQjtBQUFBLFFBQ2hCLGdCQUFnQjtBQUFBLFFBQ2hCLGdCQUFnQjtBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFBQSxFQUVBLFNBQVM7QUFBQSxJQUNQLEtBQUs7QUFBQSxJQUNMLE1BQU07QUFBQSxJQUNOLElBQUksRUFBRSxVQUFVLGlCQUF3QyxDQUFDO0FBQUEsSUFDekQsbUJBQW1CO0FBQUEsTUFDakIsS0FBSztBQUFBLE1BQ0wsZ0JBQWdCO0FBQUE7QUFBQSxJQUNsQixDQUFDO0FBQUEsRUFDSDtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
