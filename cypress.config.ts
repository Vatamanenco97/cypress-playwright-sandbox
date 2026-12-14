import { defineConfig } from "cypress";
import createBundler from "@bahmutov/cypress-esbuild-preprocessor";
import { addCucumberPreprocessorPlugin } from "@badeball/cypress-cucumber-preprocessor";
import { createEsbuildPlugin } from "@badeball/cypress-cucumber-preprocessor/esbuild";

export default defineConfig({
  e2e: {
    specPattern: "features/**/*.feature",
    supportFile: "cypress/support/e2e.ts",
    baseUrl: "https://the-internet.herokuapp.com",
    video: false,
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config);

      on(
        "file:preprocessor",
        createBundler({
          plugins: [createEsbuildPlugin(config)],
        }),
      );

      on("task", {
        bddLog({ message, details }: { message: string; details?: unknown }) {
          const suffix = details === undefined ? "" : ` ${JSON.stringify(details)}`;
          console.log(`[BDD] ${message}${suffix}`);
          return null;
        },
      });

      return config;
    },
  },
});
