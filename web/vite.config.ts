import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { tanstackRouter } from "@tanstack/router-plugin/vite"

export default defineConfig({
  preview: {
    port: 3000,
  },
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
optimizeDeps: {
    include: ["recharts"],
  },
build: {
  sourcemap: true,
  chunkSizeWarningLimit: 600,
  commonjsOptions: {
    include: [/recharts/, /node_modules/],
  },
},
})
