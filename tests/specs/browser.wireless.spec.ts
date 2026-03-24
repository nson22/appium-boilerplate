import allure from "@wdio/allure-reporter";
import { Status } from "allure-js-commons";
import WebPage from "../pageobjects/web.page.js";

const ROUTER_URL = process.env.ROUTER_URL || "http://192.168.0.1";

if (!process.env.ROUTER_PASSWORD) {
    throw new Error(
        "ROUTER_PASSWORD env var is required. Copy .env.example to .env and fill in your values.",
    );
}
const ROUTER_PASSWORD = process.env.ROUTER_PASSWORD;
const SUCCESS_TOAST = "Operação bem sucedida.";

describe("Wireless Settings - Escape Character Tests", () => {
    let webPage: WebPage;

    beforeEach(async () => {
        webPage = new WebPage();
        allure.addFeature("Wireless Settings");
        allure.addStory("Escape Character Handling");
        allure.addTag("regression");
        allure.addLabel("company", "Ziyou");
        allure.addLabel("testType", "Regression");

        allure.startStep("Open router page and login");
        await webPage.open(ROUTER_URL);
        await webPage.login(ROUTER_PASSWORD);
        allure.endStep(Status.PASSED);
    });

    it("ESC-01: Should accept SSID and password with escaped backslash (\\\\)", async () => {
        allure.addSeverity("critical");
        allure.addTag("escape-characters");
        allure.addTag("backslash");
        allure.addDescription(
            "Validates that the router correctly saves and displays an SSID and password containing escaped backslash characters (\\\\).",
            "text",
        );

        const ssid = "home\\\\net";
        const password = "pass\\\\word";

        allure.startStep(`Set SSID to "${ssid}" and password to "${password}"`);
        await webPage.wirelessSettings(ssid, password);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify success toast message");
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify SSID value was saved correctly");
        expect(await webPage.getSsidValue()).toBe(ssid);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify password value was saved correctly");
        expect(await webPage.getPasswordValue()).toBe(password);
        allure.endStep(Status.PASSED);
    });

    it('ESC-02: Should accept SSID and password with escaped quotes (\\")', async () => {
        allure.addSeverity("critical");
        allure.addTag("escape-characters");
        allure.addTag("quotes");
        allure.addDescription(
            'Validates that the router correctly saves and displays an SSID and password containing escaped double-quote characters (\\").',
            "text",
        );

        const ssid = 'my\\"wifi\\"';
        const password = '\\"secret\\"';

        allure.startStep(`Set SSID to "${ssid}" and password to "${password}"`);
        await webPage.wirelessSettings(ssid, password);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify success toast message");
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify SSID value was saved correctly");
        expect(await webPage.getSsidValue()).toBe(ssid);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify password value was saved correctly");
        expect(await webPage.getPasswordValue()).toBe(password);
        allure.endStep(Status.PASSED);
    });

    it("ESC-03: Should accept SSID and password with multiple consecutive escapes", async () => {
        allure.addSeverity("critical");
        allure.addTag("escape-characters");
        allure.addTag("multiple-escapes");
        allure.addDescription(
            "Validates that the router handles multiple consecutive escape sequences (backslashes and quotes) in both SSID and password fields.",
            "text",
        );

        const ssid = '\\\\\\\\\\"\\"';
        const password = "a\\\\\\\\\\\\b";

        allure.startStep(`Set SSID to "${ssid}" and password to "${password}"`);
        await webPage.wirelessSettings(ssid, password);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify success toast message");
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify SSID value was saved correctly");
        expect(await webPage.getSsidValue()).toBe(ssid);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify password value was saved correctly");
        expect(await webPage.getPasswordValue()).toBe(password);
        allure.endStep(Status.PASSED);
    });

    it("ESC-04: Should accept SSID and password with escape character at start", async () => {
        allure.addSeverity("normal");
        allure.addTag("escape-characters");
        allure.addTag("boundary");
        allure.addDescription(
            "Validates that placing an escaped backslash at the very beginning of the SSID and password is handled correctly.",
            "text",
        );

        const ssid = "\\\\Start";
        const password = "\\\\password";

        allure.startStep(`Set SSID to "${ssid}" and password to "${password}"`);
        await webPage.wirelessSettings(ssid, password);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify success toast message");
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify SSID value was saved correctly");
        expect(await webPage.getSsidValue()).toBe(ssid);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify password value was saved correctly");
        expect(await webPage.getPasswordValue()).toBe(password);
        allure.endStep(Status.PASSED);
    });

    it("ESC-05: Should accept SSID and password with escape character at end", async () => {
        allure.addSeverity("normal");
        allure.addTag("escape-characters");
        allure.addTag("boundary");
        allure.addDescription(
            "Validates that placing an escaped backslash at the very end of the SSID and password is handled correctly.",
            "text",
        );

        const ssid = "End\\\\";
        const password = "password\\\\";

        allure.startStep(`Set SSID to "${ssid}" and password to "${password}"`);
        await webPage.wirelessSettings(ssid, password);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify success toast message");
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify SSID value was saved correctly");
        expect(await webPage.getSsidValue()).toBe(ssid);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify password value was saved correctly");
        expect(await webPage.getPasswordValue()).toBe(password);
        allure.endStep(Status.PASSED);
    });

    it("ESC-06: Should accept SSID and password with unescaped backslash (edge case)", async () => {
        allure.addSeverity("minor");
        allure.addTag("escape-characters");
        allure.addTag("edge-case");
        allure.addDescription(
            "Edge case: Validates router behavior when SSID and password contain a single unescaped backslash, which may be interpreted differently by parsers.",
            "text",
        );

        const ssid = "home\\net";
        const password = "pass\\word";

        allure.startStep(`Set SSID to "${ssid}" and password to "${password}"`);
        await webPage.wirelessSettings(ssid, password);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify success toast message");
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify SSID value was saved correctly");
        expect(await webPage.getSsidValue()).toBe(ssid);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify password value was saved correctly");
        expect(await webPage.getPasswordValue()).toBe(password);
        allure.endStep(Status.PASSED);
    });

    it("ESC-07: Should accept SSID and password with unescaped quotes (edge case)", async () => {
        allure.addSeverity("minor");
        allure.addTag("escape-characters");
        allure.addTag("edge-case");
        allure.addDescription(
            'Edge case: Validates router behavior when SSID and password contain raw double-quote characters (") without escaping.',
            "text",
        );

        const ssid = 'my"wifi';
        const password = 'pass"word';

        allure.startStep(`Set SSID to "${ssid}" and password to "${password}"`);
        await webPage.wirelessSettings(ssid, password);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify success toast message");
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify SSID value was saved correctly");
        expect(await webPage.getSsidValue()).toBe(ssid);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify password value was saved correctly");
        expect(await webPage.getPasswordValue()).toBe(password);
        allure.endStep(Status.PASSED);
    });

    it("ESC-08: Should accept SSID and password with escaped comma", async () => {
        allure.addSeverity("normal");
        allure.addTag("escape-characters");
        allure.addTag("comma");
        allure.addDescription(
            "Validates that the router correctly saves and displays an SSID and password containing escaped comma characters (\\,).",
            "text",
        );

        const ssid = "my\\,wifi";
        const password = "pass\\,word";

        allure.startStep(`Set SSID to "${ssid}" and password to "${password}"`);
        await webPage.wirelessSettings(ssid, password);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify success toast message");
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify SSID value was saved correctly");
        expect(await webPage.getSsidValue()).toBe(ssid);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify password value was saved correctly");
        expect(await webPage.getPasswordValue()).toBe(password);
        allure.endStep(Status.PASSED);
    });

    it("ESC-09: Should accept SSID with spaces and dot (common real-world name)", async () => {
        allure.addSeverity("blocker");
        allure.addTag("real-world");
        allure.addTag("spaces");
        allure.addDescription(
            "Validates a common real-world SSID format containing spaces and a dot (e.g., 'KitNet Vila Abadia 2.4'), which is a typical user-facing network name.",
            "text",
        );

        const ssid = "KitNet Vila Abadia 2.4";
        const password = "937268554K";

        allure.startStep(`Set SSID to "${ssid}" and password to "${password}"`);
        await webPage.wirelessSettings(ssid, password);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify success toast message");
        expect(await webPage.getToastMessage()).toBe(SUCCESS_TOAST);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify SSID value was saved correctly");
        expect(await webPage.getSsidValue()).toBe(ssid);
        allure.endStep(Status.PASSED);

        allure.startStep("Verify password value was saved correctly");
        expect(await webPage.getPasswordValue()).toBe(password);
        allure.endStep(Status.PASSED);
    });
});
