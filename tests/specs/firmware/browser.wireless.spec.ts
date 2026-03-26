import WebPage from "../../pageobjects/web.page.js";
import { NrfConnectHelper } from "../../helpers/nrf-connect.helper.js";
import allure from "@wdio/allure-reporter";

const ROUTER_URL = process.env.ROUTER_URL || "http://192.168.0.1";

if (!process.env.ROUTER_PASSWORD) {
    throw new Error(
        "ROUTER_PASSWORD env var is required. Copy .env.example to .env and fill in your values.",
    );
}
const ROUTER_PASSWORD = process.env.ROUTER_PASSWORD;
const SUCCESS_TOAST = "Operação bem sucedida.";

// BLE WiFi Provisioning configuration
const BIKE_MAC = process.env.BIKE_MAC || "C1:33:36:33:4F:76";
const NRF_TEST_TIMEOUT = parseInt(process.env.NRF_TEST_TIMEOUT || "180000", 10);
const nrfHelper = new NrfConnectHelper(BIKE_MAC);

describe("Wireless Settings - Escape Character Tests", () => {
    let webPage: WebPage;

    beforeEach(async () => {
        allure.addFeature("Wireless Settings");
        allure.addTag("escape-characters");
        webPage = new WebPage();
        await webPage.open(ROUTER_URL);
        await webPage.login(ROUTER_PASSWORD);
    });

    it("ESC-01: Should accept SSID and password with escaped backslash (\\\\)", async () => {
        allure.addStory("Escaped Backslash");
        allure.addSeverity("critical");
        allure.addDescription(
            "Verifies the router accepts SSID and password containing escaped backslashes (\\\\), " +
                "then validates BLE WiFi provisioning via nRF Connect.",
        );
        const ssid = "home\\\\net";
        const password = "pass\\\\word";

        await webPage.wirelessSettings(ssid, password);
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        expect(await webPage.getSsidValue()).toBe(ssid);
        expect(await webPage.getPasswordValue()).toBe(password);

        // Wait for router to restart WiFi with new SSID/password
        await new Promise((resolve) => setTimeout(resolve, 30_000));

        // BLE WiFi Provisioning via nRF Connect
        const bleResult = await nrfHelper.executeAndVerify(
            "ESC-01",
            NRF_TEST_TIMEOUT,
        );
        expect(bleResult.success).toBe(true);
    });

    it('ESC-02: Should accept SSID and password with escaped quotes (\\")', async () => {
        allure.addStory("Escaped Quotes");
        allure.addSeverity("critical");
        allure.addDescription(
            'Verifies the router accepts SSID and password containing escaped double quotes (\\").',
        );
        const ssid = 'my\\"wifi\\"';
        const password = '\\"secret\\"';

        await webPage.wirelessSettings(ssid, password);
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        expect(await webPage.getSsidValue()).toBe(ssid);
        expect(await webPage.getPasswordValue()).toBe(password);
    });

    it("ESC-03: Should accept SSID and password with multiple consecutive escapes", async () => {
        allure.addStory("Multiple Consecutive Escapes");
        allure.addSeverity("critical");
        allure.addDescription(
            "Verifies the router accepts SSID and password with multiple consecutive escape sequences.",
        );
        const ssid = '\\\\\\\\\\"\\"';
        const password = "a\\\\\\\\\\\\b";

        await webPage.wirelessSettings(ssid, password);
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        expect(await webPage.getSsidValue()).toBe(ssid);
        expect(await webPage.getPasswordValue()).toBe(password);
    });

    it("ESC-04: Should accept SSID and password with escape character at start", async () => {
        allure.addStory("Escape at Start");
        allure.addSeverity("normal");
        allure.addDescription(
            "Verifies the router accepts SSID and password with escape characters at the beginning.",
        );
        const ssid = "\\\\Start";
        const password = "\\\\password";

        await webPage.wirelessSettings(ssid, password);
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        expect(await webPage.getSsidValue()).toBe(ssid);
        expect(await webPage.getPasswordValue()).toBe(password);
    });

    it("ESC-05: Should accept SSID and password with escape character at end", async () => {
        allure.addStory("Escape at End");
        allure.addSeverity("normal");
        allure.addDescription(
            "Verifies the router accepts SSID and password with escape characters at the end.",
        );
        const ssid = "End\\\\";
        const password = "password\\\\";

        await webPage.wirelessSettings(ssid, password);
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        expect(await webPage.getSsidValue()).toBe(ssid);
        expect(await webPage.getPasswordValue()).toBe(password);
    });

    it("ESC-06: Should accept SSID and password with unescaped backslash (edge case)", async () => {
        allure.addStory("Unescaped Backslash");
        allure.addSeverity("normal");
        allure.addDescription(
            "Edge case: verifies the router accepts SSID and password with unescaped backslashes.",
        );
        const ssid = "home\\net";
        const password = "pass\\word";

        await webPage.wirelessSettings(ssid, password);
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        expect(await webPage.getSsidValue()).toBe(ssid);
        expect(await webPage.getPasswordValue()).toBe(password);
    });

    it("ESC-07: Should accept SSID and password with unescaped quotes (edge case)", async () => {
        allure.addStory("Unescaped Quotes");
        allure.addSeverity("normal");
        allure.addDescription(
            "Edge case: verifies the router accepts SSID and password with unescaped double quotes.",
        );
        const ssid = 'my"wifi';
        const password = 'pass"word';

        await webPage.wirelessSettings(ssid, password);
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        expect(await webPage.getSsidValue()).toBe(ssid);
        expect(await webPage.getPasswordValue()).toBe(password);
    });

    it("ESC-08: Should accept SSID and password with escaped comma", async () => {
        allure.addStory("Escaped Comma");
        allure.addSeverity("normal");
        allure.addDescription(
            "Verifies the router accepts SSID and password with escaped commas (\\,).",
        );
        const ssid = "my\\,wifi";
        const password = "pass\\,word";

        await webPage.wirelessSettings(ssid, password);
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        expect(await webPage.getSsidValue()).toBe(ssid);
        expect(await webPage.getPasswordValue()).toBe(password);
    });

    it("ESC-09: Should accept SSID with spaces and dot (common real-world name)", async () => {
        allure.addStory("Spaces and Dot");
        allure.addSeverity("normal");
        allure.addDescription(
            "Verifies the router accepts a common real-world SSID with spaces and dots.",
        );
        const ssid = "KitNet Vila Abadia 2.4";
        const password = "937268554K";

        await webPage.wirelessSettings(ssid, password);
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        expect(await webPage.getSsidValue()).toBe(ssid);
        expect(await webPage.getPasswordValue()).toBe(password);
    });
});
