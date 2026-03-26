import { config as baseConfig } from "./wdio.shared.conf.js";

export const config: WebdriverIO.Config = {
    ...baseConfig,

    // ============
    // Specs
    // ============
    specs: [
        "../tests/specs/**/browser*.spec.ts",
        "../tests/specs/web/*.spec.ts",
    ],

    // ============
    // Capabilities
    // ============
    // For all capabilities please check
    // http://appium.io/docs/en/writing-running-appium/caps/#general-capabilities
    capabilities: [
        {
            browserName: "chrome",
            "goog:chromeOptions": {
                args: [
                    "--window-size=1920,1080",
                    "--disable-gpu",
                    "--disable-dev-shm-usage",
                    "--no-sandbox",
                ],
            },
        },
    ],

    // Service configuration
    services: ["devtools"],
};
