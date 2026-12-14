import { defineConfig } from "cypress";
import createBundler from "@bahmutov/cypress-esbuild-preprocessor";
import { addCucumberPreprocessorPlugin } from "@badeball/cypress-cucumber-preprocessor";
import { createEsbuildPlugin } from "@badeball/cypress-cucumber-preprocessor/esbuild";
import { formatLog } from "./bdd/log";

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
          console.log(formatLog(message, details as Record<string, unknown> | undefined));
          return null;
        },
      });

      return config;
    },
  },
});
