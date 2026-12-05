import { defineConfig } from "cypress";

// Assignment 4 E2E tests. By default they run against the deployed site on Render.
// To test a local server instead:  CYPRESS_BASE_URL=http://localhost:3000 npm run cypress:headless
export default defineConfig({
  video: true, // saves an .mp4 of each run in cypress/videos
  e2e: {
    baseUrl: "https://jihyun-portfolio.onrender.com",
    specPattern: "cypress/integration/**/*.cy.js",
    supportFile: false,
    pageLoadTimeout: 120000, // the free Render instance can take about a minute to wake up
    defaultCommandTimeout: 10000,
  },
});
