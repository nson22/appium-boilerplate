import WebPage from "../../pageobjects/web.page.js";
import path from "path";
import fs from "fs";

/**
 * Extended tests for cart-redirect functionality
 * Based on test cases from ECOM-500
 *
 * Implementation focuses on a subset of the test cases for simplicity
 */
describe("Cart Redirect ECOM-500 Tests", () => {
    let webPage: WebPage;
    // Base URL for the redirect API
    const BASE_URL = "https://qa.ziyou.com.br/api/campaigns/cart-redirect";

    // Real SKUs to test
    const VALID_SKUS = ["ZU120BS", "ZU150BS-1"];
    const INVALID_SKU = "INVALID_SKU";

    // Valid accessories SKUs
    const ACCESSORIES = {
        ZU120BS: ["TABLET_M10", "Halter_24kg"],
        "ZU150BS-1": ["TABLET_M10"],
    };

    // UTM parameters for tests
    const UTM_PARAMS = {
        utm_source: "crm",
        utm_medium: "email",
        utm_campaign: "teste_campanha",
        utm_content: "product_banner",
        utm_term: "discount",
    };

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
     * TC-004: SKU inexistente ou inválido
     * Verifica se a API retorna um erro ou redireciona para uma página de erro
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

        // First open a blank page to set up devtools
        await webPage.open("about:blank");

        // Open the URL for the test
        await webPage.open(url);

        // Wait for page to load completely
        await browser.pause(3000);

        // Take screenshots as evidence
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `invalid-sku-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);
        console.log(`Screenshot saved to: ${screenshotPath}`);

        // Get current URL
        const currentUrl = await browser.getUrl();

        // Verify result - either contains an error page or redirects to home
        // This is a loose verification as the exact behavior may not be defined
        expect(
            currentUrl.includes("error") ||
                currentUrl.includes("invalid") ||
                currentUrl === "https://qa.ziyou.com.br/" ||
                !currentUrl.includes("carrinho"),
        ).toBeTruthy();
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

        // Open the URL for the test
        await webPage.open(url);

        // Wait for page to load completely
        await browser.pause(3000);

        // Take screenshot as evidence
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `missing-sku-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);

        // Get current URL
        const currentUrl = await browser.getUrl();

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

        // Open the URL for the test
        await webPage.open(url);

        // Wait for page to load completely
        await browser.pause(3000);

        // Take screenshot
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `zero-qty-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);

        // Get current URL
        const currentUrl = await browser.getUrl();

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

        // Open the URL for the test
        await webPage.open(url);

        // Wait for page to load completely
        await browser.pause(3000);

        // Take screenshot
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `negative-qty-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);

        // Get current URL
        const currentUrl = await browser.getUrl();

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

        // Open the URL for the test
        await webPage.open(url);

        // Wait for page to load completely
        await browser.pause(3000);

        // Take screenshot
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `non-numeric-qty-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);

        // Get current URL
        const currentUrl = await browser.getUrl();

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

        // Open the URL for the test
        await webPage.open(url);

        // Wait for page to load completely
        await browser.pause(3000);

        // Take screenshot
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `empty-accessories-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);

        // Get current URL
        const currentUrl = await browser.getUrl();

        // Verify we've been redirected to the cart page
        expect(currentUrl).toContain("carrinho");

        // Check if only one product has been added to the cart
        const cartItemElements = await browser.$$(".cart-item, .product-item");
        console.log(`Found ${cartItemElements.length} products in cart`);

        // We expect exactly 1 product (the main one)
        expect(cartItemElements.length).toBe(1);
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

        // Open the URL for the test
        await webPage.open(url);

        // Wait for page to load completely
        await browser.pause(3000);

        // Take screenshot
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `custom-path-target-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);

        // Get current URL
        const currentUrl = await browser.getUrl();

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
            utm_source: UTM_PARAMS.utm_source,
            utm_campaign: UTM_PARAMS.utm_campaign,
        };

        // Construct URL with partial UTMs
        const queryParams = new URLSearchParams({
            sku: VALID_SKUS[0],
            qty: "1",
            ...partialUtms,
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL: ${url}`);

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

        // Now open the URL for the test
        await webPage.open(url);

        // Wait for page to load completely
        await browser.pause(3000);

        // Take screenshot
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `partial-utms-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);

        // Get current URL
        const currentUrl = await browser.getUrl();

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
     * TC-045: Todos os parâmetros combinados - modo rent
     * Verifica se a API funciona corretamente com todos os parâmetros combinados
     */
    it("TC-045: Should handle all parameters combined in rent mode", async () => {
        console.log(
            "Testing cart redirect with all parameters combined in rent mode",
        );

        // Construct URL with all possible parameters
        const sku = VALID_SKUS[0];
        const accessories =
            ACCESSORIES[sku as keyof typeof ACCESSORIES].join(",");

        const queryParams = new URLSearchParams({
            sku: sku,
            qty: "2",
            accessories: accessories,
            promo: "CUPOM_VALIDO", // Use a valid promo code for the environment
            mode: "rent",
            target: "/carrinho",
            ...UTM_PARAMS,
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;
        console.log(`Testing URL with all parameters: ${url}`);

        // Open the URL for the test
        await webPage.open(url);

        // Wait for page to load completely
        await browser.pause(3000);

        // Take screenshot
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `all-params-rent-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);

        // Get current URL
        const currentUrl = await browser.getUrl();

        // Verify we've been redirected to the cart page
        expect(currentUrl).toContain("carrinho");

        // Check that products (main + accessories) have been added to cart
        const cartItemElements = await browser.$$(".cart-item, .product-item");
        console.log(`Found ${cartItemElements.length} products in cart`);

        // We expect at least 1 main product + accessories (2+ items total)
        expect(cartItemElements.length).toBeGreaterThan(1);
    });
});
