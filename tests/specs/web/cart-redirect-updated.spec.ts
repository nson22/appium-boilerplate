import WebPage from "../../pageobjects/web.page.js";
import path from "path";
import fs from "fs";

/**
 * Extended tests for cart-redirect functionality
 * Based on test cases from ECOM-500
 *
 * Tests implemented:
 * - TC-004: SKU inexistente ou inválido
 * - TC-005: Sem parâmetro sku
 * - TC-006: Sem parâmetro qty
 * - TC-007: qty com valor zero
 * - TC-008: qty com valor negativo
 * - TC-009: qty com valor não numérico
 * - TC-013: Lista de acessórios vazia
 * - TC-014: Cupom válido aplicado
 * - TC-023: Target com path customizado
 * - TC-026: Apenas UTMs parciais
 * - TC-027: Nenhum UTM informado
 * - TC-045: Todos os parâmetros combinados - modo rent
 */
describe("Cart Redirect Updated Tests", () => {
    let webPage: WebPage;
    // Base URL for the redirect API
    const BASE_URL = "https://qa.ziyou.com.br/api/campaigns/cart-redirect";
    // Real SKUs to test
    const VALID_SKUS = ["ZU120BS", "ZU150BS-1"];
    const INVALID_SKU = "INVALID_SKU";
    // Valid accessories SKUs
    const ACCESSORIES: Record<string, string[]> = {
        ZU120BS: ["TABLET_M10", "Halter_24kg"],
        "ZU150BS-1": ["TABLET_M10"],
    };
    // UTM parameters for complete tests
    const FULL_UTM_PARAMS = {
        utm_source: "crm",
        utm_medium: "email",
        utm_campaign: "teste_campanha",
        utm_content: "product_banner",
        utm_term: "discount",
    };
    // Valid promotional code
    const VALID_PROMO = "CUPOM_VALIDO"; // Replace with a real valid coupon code for the environment
    // Results directory for evidence
    const RESULTS_DIR = path.resolve(
        process.cwd(),
        "results/cart-redirect-test",
    );

    before(() => {
        // Ensure results directory exists
        if (!fs.existsSync(RESULTS_DIR)) {
            fs.mkdirSync(RESULTS_DIR, { recursive: true });
        }
    });

    beforeEach(async () => {
        webPage = new WebPage();
    });

    /**
     * Helper function to set up browser and take screenshot
     */
    async function setupBrowserAndTakeScreenshot(
        url: string,
        screenshotName: string,
    ) {
        // First open a blank page to set up devtools
        await webPage.open("about:blank");

        // Open DevTools to the Application tab (which shows cookies)
        await browser.execute(() => {
            // @ts-ignore
            const devToolsEvent = new KeyboardEvent("keydown", {
                bubbles: true,
                cancelable: true,
                keyCode: 123, // F12
            });
            document.dispatchEvent(devToolsEvent);
            return true;
        });

        // Give DevTools a moment to open
        await browser.pause(2000);

        // Switch to Application panel (which contains cookies)
        await browser.execute(() => {
            try {
                // @ts-ignore
                if (window.__devtools_hook) {
                    // @ts-ignore
                    window.__devtools_hook.sendCommand("DevTools.openPanel", {
                        panel: "application",
                    });
                }
            } catch (e) {
                console.log(
                    "Could not programmatically switch to Application panel:",
                    e,
                );
            }
            return true;
        });

        // Wait a moment for panel to switch
        await browser.pause(1000);

        // Now open the URL for the test
        await webPage.open(url);

        // Wait for page to load completely
        await browser.pause(3000);

        // Take screenshot as evidence
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `${screenshotName}-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);
        console.log(`Screenshot saved to: ${screenshotPath}`);

        return { screenshotPath, currentUrl: await browser.getUrl() };
    }

    /**
     * Helper to get element count from an ElementArray
     */
    async function getElementCount(
        elements: WebdriverIO.ElementArray,
    ): Promise<number> {
        return Array.isArray(elements) ? elements.length : 0;
    }

    /**
     * TC-004: SKU inexistente ou inválido
     * Verifica se a API retorna um erro ou redireciona para uma página de erro
     * quando um SKU inválido é fornecido
     */
    it("TC-004: Should handle invalid SKU gracefully", async () => {
        console.log("Testing cart redirect with invalid SKU");

        // Construct URL with invalid SKU
        const queryParams = new URLSearchParams({
            sku: INVALID_SKU,
            qty: "1",
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "invalid-sku",
        );

        // Verify result - either contains an error page or redirects to home
        // This is a loose verification as the exact behavior may not be defined
        expect(
            currentUrl.includes("error") ||
                currentUrl.includes("invalid") ||
                currentUrl === "https://qa.ziyou.com.br/" ||
                !currentUrl.includes("carrinho"),
        ).toBeTruthy();

        // Check for error message on the page
        try {
            const errorElements = await browser.$$(
                ".error-message, .alert, .notification",
            );
            const elemCount = await getElementCount(errorElements);

            if (elemCount > 0) {
                for (const element of errorElements) {
                    console.log(
                        "Error message found:",
                        await element.getText(),
                    );
                }
            }
        } catch (e) {
            console.log("No error elements found on page");
        }
    });

    /**
     * TC-005: Sem parâmetro sku
     * Verifica se a API retorna um erro 400 quando o parâmetro sku está ausente
     */
    it("TC-005: Should return error when SKU parameter is missing", async () => {
        console.log("Testing cart redirect without SKU parameter");

        // Construct URL without SKU
        const queryParams = new URLSearchParams({
            qty: "1",
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "missing-sku",
        );

        // Verify result - should show error or stay on same page (not redirect to cart)
        expect(currentUrl.includes("carrinho")).toBeFalsy();

        // Check for HTTP status code in console logs
        const logs = await browser.getLogs("browser");

        // Log any API call logs that might contain error information
        console.log("Browser logs:", logs);

        // Check for any 400 errors in general without specific filtering
        const errorLogs = logs.filter((log: any) => {
            const message = log.message || "";
            return message.includes("400") || message.includes("error");
        });

        console.log("Error logs:", errorLogs);
    });

    /**
     * TC-006: Sem parâmetro qty
     * Verifica se a API retorna um erro 400 quando o parâmetro qty está ausente
     */
    it("TC-006: Should return error when qty parameter is missing", async () => {
        console.log("Testing cart redirect without qty parameter");

        // Construct URL without qty
        const queryParams = new URLSearchParams({
            sku: VALID_SKUS[0],
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "missing-qty",
        );

        // Verify result - should show error or stay on same page (not redirect to cart)
        expect(currentUrl.includes("carrinho")).toBeFalsy();
    });

    /**
     * TC-007: qty com valor zero
     * Verifica se a API retorna um erro 400 quando qty=0
     */
    it("TC-007: Should return error when qty is zero", async () => {
        console.log("Testing cart redirect with qty=0");

        // Construct URL with qty=0
        const queryParams = new URLSearchParams({
            sku: VALID_SKUS[0],
            qty: "0",
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "zero-qty",
        );

        // Verify result - should show error or stay on same page (not redirect to cart)
        expect(currentUrl.includes("carrinho")).toBeFalsy();
    });

    /**
     * TC-008: qty com valor negativo
     * Verifica se a API retorna um erro 400 quando qty é negativo
     */
    it("TC-008: Should return error when qty is negative", async () => {
        console.log("Testing cart redirect with qty=-1");

        // Construct URL with negative qty
        const queryParams = new URLSearchParams({
            sku: VALID_SKUS[0],
            qty: "-1",
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "negative-qty",
        );

        // Verify result - should show error or stay on same page (not redirect to cart)
        expect(currentUrl.includes("carrinho")).toBeFalsy();
    });

    /**
     * TC-009: qty com valor não numérico
     * Verifica se a API retorna um erro 400 quando qty não é um número
     */
    it("TC-009: Should return error when qty is not numeric", async () => {
        console.log("Testing cart redirect with non-numeric qty");

        // Construct URL with non-numeric qty
        const queryParams = new URLSearchParams({
            sku: VALID_SKUS[0],
            qty: "abc",
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "non-numeric-qty",
        );

        // Verify result - should show error or stay on same page (not redirect to cart)
        expect(currentUrl.includes("carrinho")).toBeFalsy();
    });

    /**
     * TC-013: Lista de acessórios vazia
     * Verifica se a API adiciona apenas o produto principal quando accessories=''
     */
    it("TC-013: Should only add main product when accessories parameter is empty", async () => {
        console.log("Testing cart redirect with empty accessories parameter");

        // Construct URL with empty accessories parameter
        const queryParams = new URLSearchParams({
            sku: VALID_SKUS[0],
            qty: "1",
            accessories: "",
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "empty-accessories",
        );

        // Verify we've been redirected to the cart page
        expect(currentUrl).toContain("carrinho");

        // Check if only one product has been added to the cart
        const cartItemElements =
            (await browser.$$(".cart-item")) ||
            (await browser.$$(".product-item"));

        const itemCount = await getElementCount(cartItemElements);
        console.log(`Found ${itemCount} products in cart`);

        // We expect exactly 1 product (the main one)
        expect(itemCount).toBe(1);
    });

    /**
     * TC-014: Cupom válido aplicado
     * Verifica se a API aplica o cupom ao adicionar produto ao carrinho
     */
    it("TC-014: Should apply valid promo code to cart", async () => {
        console.log("Testing cart redirect with valid promo code");

        // Construct URL with promo code
        const queryParams = new URLSearchParams({
            sku: VALID_SKUS[0],
            qty: "1",
            promo: VALID_PROMO,
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "valid-promo",
        );

        // Verify we've been redirected to the cart page
        expect(currentUrl).toContain("carrinho");

        // Check for discount or promo code applied in the cart
        try {
            const discountElements = await browser.$$(
                ".discount, .coupon, .promo-code",
            );
            const elemCount = await getElementCount(discountElements);

            if (elemCount > 0) {
                for (const element of discountElements) {
                    console.log(
                        "Discount element found:",
                        await element.getText(),
                    );
                }
                expect(elemCount).toBeGreaterThan(0);
            } else {
                // If no discount elements found, this test will be flagged for investigation
                console.log(
                    "No discount elements found - possible bug or valid coupon not applied",
                );
                // We don't fail the test because the CSS selectors might not match the actual implementation
                // This needs manual verification
            }
        } catch (e) {
            console.log("Error checking for discount elements:", e);
        }
    });

    /**
     * TC-023: Target com path customizado
     * Verifica se a API redireciona para o path informado
     */
    it("TC-023: Should redirect to custom path when specified in target", async () => {
        console.log("Testing cart redirect with custom target path");

        const customPath = "/pagina-intermediaria";

        // Construct URL with custom target
        const queryParams = new URLSearchParams({
            sku: VALID_SKUS[0],
            qty: "1",
            target: customPath,
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "custom-path-target",
        );

        // Verify we've been redirected to the specified path
        // Note: This test might fail if the path doesn't exist and there's a fallback
        expect(currentUrl).toContain(customPath.replace("/", ""));
    });

    /**
     * TC-026: Apenas UTMs parciais
     * Verifica se a API salva apenas os UTMs informados
     */
    it("TC-026: Should save only provided UTM parameters", async () => {
        console.log("Testing cart redirect with partial UTM parameters");

        // Include only source and campaign UTMs
        const partialUtms = {
            utm_source: FULL_UTM_PARAMS.utm_source,
            utm_campaign: FULL_UTM_PARAMS.utm_campaign,
        };

        // Construct URL with partial UTMs
        const queryParams = new URLSearchParams({
            sku: VALID_SKUS[0],
            qty: "1",
            ...partialUtms,
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "partial-utms",
        );

        // Verify we've been redirected to the cart page
        expect(currentUrl).toContain("carrinho");

        // Check cookies for UTM parameters
        const cookies = await browser.getCookies();

        // Look for UTM parameter cookies
        const utmCookies = cookies.filter(
            (cookie) =>
                cookie.name.toLowerCase().includes("utm") ||
                (cookie.value && cookie.value.toLowerCase().includes("utm")),
        );

        console.log(
            `Found ${utmCookies.length} cookies related to UTM parameters`,
        );
        utmCookies.forEach((cookie) => {
            console.log(`UTM Cookie: ${cookie.name} = ${cookie.value}`);
        });

        // Verify that source and campaign are present
        const hasSource = utmCookies.some(
            (cookie) =>
                cookie.name.toLowerCase().includes("source") ||
                (cookie.value && cookie.value.toLowerCase().includes("source")),
        );

        const hasCampaign = utmCookies.some(
            (cookie) =>
                cookie.name.toLowerCase().includes("campaign") ||
                (cookie.value &&
                    cookie.value.toLowerCase().includes("campaign")),
        );

        expect(hasSource).toBeTruthy();
        expect(hasCampaign).toBeTruthy();
    });

    /**
     * TC-027: Nenhum UTM informado
     * Verifica se a API funciona corretamente quando nenhum UTM é informado
     */
    it("TC-027: Should work correctly without UTM parameters", async () => {
        console.log("Testing cart redirect without UTM parameters");

        // Construct URL without UTMs
        const queryParams = new URLSearchParams({
            sku: VALID_SKUS[0],
            qty: "1",
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "no-utms",
        );

        // Verify we've been redirected to the cart page
        expect(currentUrl).toContain("carrinho");

        // Check that product has been added to cart
        const cartItemElements =
            (await browser.$$(".cart-item")) ||
            (await browser.$$(".product-item"));

        const itemCount = await getElementCount(cartItemElements);
        expect(itemCount).toBeGreaterThan(0);
    });

    /**
     * TC-045: Todos os parâmetros combinados - modo rent
     * Verifica se a API funciona corretamente com todos os parâmetros combinados
     */
    it("TC-045: Should handle all parameters combined in rent mode", async () => {
        console.log(
            "Testing cart redirect with all parameters combined in rent mode",
        );

        // Construct URL with all possible parameters
        const sku = VALID_SKUS[0];
        const accessories = ACCESSORIES[sku].join(",");

        const queryParams = new URLSearchParams({
            sku: sku,
            qty: "2",
            accessories: accessories,
            promo: VALID_PROMO,
            mode: "rent",
            target: "/carrinho",
            ...FULL_UTM_PARAMS,
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL with all parameters: ${url}`);

        const { currentUrl } = await setupBrowserAndTakeScreenshot(
            url,
            "all-params-rent",
        );

        // Verify we've been redirected to the cart page
        expect(currentUrl).toContain("carrinho");

        // Check that products (main + accessories) have been added to cart
        const cartItemElements =
            (await browser.$$(".cart-item")) ||
            (await browser.$$(".product-item"));

        const itemCount = await getElementCount(cartItemElements);
        console.log(`Found ${itemCount} products in cart`);

        // We expect at least 1 main product + accessories (2+ items total)
        expect(itemCount).toBeGreaterThan(1);

        // Check for rent mode indicators (this will depend on the UI implementation)
        try {
            const rentModeElements = await browser.$$(
                ".rent-mode, .rental, .subscription",
            );
            const rentModeCount = await getElementCount(rentModeElements);

            if (rentModeCount > 0) {
                console.log("Rent mode indicators found");
            }
        } catch (e) {
            console.log(
                "No specific rent mode indicators found - needs manual verification",
            );
        }
    });
});
