import { defineConfig } from "cypress";

export default defineConfig({
  video: true,
  e2e: {
    baseUrl: "https://lib-connect-puce.vercel.app",
    defaultCommandTimeout: 30000,
    supportFile: false,
  },
});