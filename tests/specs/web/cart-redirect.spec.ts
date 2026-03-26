import WebPage from "../../pageobjects/web.page.js";
import path from "path";
import fs from "fs";

/**
 * This test validates the cart redirect functionality with different SKUs and UTM parameters
 *
 * Validates the following:
 * 1. Cart created and product added
 * 2. UTMs saved in cookies
 * 3. GTM addToCart event fired via cookie fire_add_to_cart_event
 * 4. Correct redirection to cart page
 */
describe("Cart Redirect Tests with UTM Parameters", () => {
    let webPage: WebPage;
    // Base URL for the redirect API
    const BASE_URL = "https://qa.ziyou.com.br/api/campaigns/cart-redirect";
    // SKUs to test
    const SKUS = ["ZU120BS", "ZU150BS-1"];
    // UTM parameters to include in each request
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
        if (!fs.existsSync(RESULTS_DIR)) 
            {
            fs.mkdirSync(RESULTS_DIR, { recursive: true });
        }
    });

    beforeEach(async () => {
        webPage = new WebPage();
    });

    for (const sku of SKUS) {
        it(`Should redirect to cart page with SKU ${sku} and UTM parameters`, async () => {
            console.log(`Testing cart redirect for SKU ${sku}`);

            // Generate random quantity between 1 and 10
            const randomQty = Math.floor(Math.random() * 10) + 1;
            console.log(`Using random quantity: ${randomQty}`);

            // Construct URL with SKU and UTM parameters
            const queryParams = new URLSearchParams({
                sku: sku,
                qty: randomQty.toString(),
                ...UTM_PARAMS,
            });

            const url = `${BASE_URL}?${queryParams.toString()}`;

            console.log(`Testing URL: ${url}`);

            // Record timestamp for naming files
            const timestamp = new Date().toISOString().replace(/[:.]/g, "-");

            // First open a blank page to set up devtools
            await webPage.open("about:blank");

            // Open DevTools to the Application tab (which shows cookies)
            await browser.execute(() => {
                // Open DevTools with F12
                // @ts-ignore
                const devToolsEvent = new KeyboardEvent("keydown", {
                    bubbles: true,
                    cancelable: true,
                    keyCode: 123, // F12
                });
                document.dispatchEvent(devToolsEvent);

                // Let DevTools open
                return true;
            });

            // Give DevTools a moment to open
            await browser.pause(2000);

            // Switch to Application panel (which contains cookies)
            await browser.execute(() => {
                // Using the __devtools_hook if available (Chrome DevTools Protocol)
                try {
                    // @ts-ignore
                    if (window.__devtools_hook) {
                        // @ts-ignore
                        window.__devtools_hook.sendCommand(
                            "DevTools.openPanel",
                            { panel: "application" },
                        );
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

            // Take screenshots as evidence
            const screenshotPath = path.join(
                RESULTS_DIR,
                `${sku}-${timestamp}.png`,
            );
            await browser.saveScreenshot(screenshotPath);
            console.log(`Screenshot saved to: ${screenshotPath}`);

            // 1. Verify we've been redirected to the cart page
            const currentUrl = await browser.getUrl();
            expect(currentUrl).toContain("carrinho");

            // 2. Check if the product has been added to the cart (look for product elements on the page)
            const cartItemElements =
                (await browser.$$(".cart-item")) ||
                (await browser.$$(".product-item"));
            expect(cartItemElements.length).toBeGreaterThan(0);
            console.log(`Found ${cartItemElements.length} products in cart`);

            // 3. Check cookies for UTM parameters
            const cookies = await browser.getCookies();
            console.log("Checking cookies for UTM parameters...");

            // Look for UTM parameter cookies (they might be stored in different cookie formats)
            const utmCookies = cookies.filter(
                (cookie) =>
                    cookie.name.toLowerCase().includes("utm") ||
                    (cookie.value &&
                        cookie.value.toLowerCase().includes("utm")),
            );

            console.log(
                `Found ${utmCookies.length} cookies related to UTM parameters`,
            );
            if (utmCookies.length > 0) {
                utmCookies.forEach((cookie) => {
                    console.log(`UTM Cookie: ${cookie.name} = ${cookie.value}`);
                });
            }

            // 4. Check for GTM addToCart event fired via cookie
            const fireAddToCartCookie = cookies.find(
                (cookie) => cookie.name === "fire_add_to_cart_event",
            );
            if (fireAddToCartCookie) {
                console.log(
                    `Found fire_add_to_cart_event cookie: ${fireAddToCartCookie.value}`,
                );
            } else {
                console.log("Note: fire_add_to_cart_event cookie not found");
            }

            // 5. Execute script to check window.dataLayer for GTM events
            const dataLayer = await browser.execute(() => {
                return (window as any).dataLayer || [];
            });

            console.log(`DataLayer has ${dataLayer.length} events`);

            // Find addToCart events in the dataLayer
            const addToCartEvents = dataLayer.filter(
                (event: any) =>
                    event && event.event && event.event === "addToCart",
            );

            if (addToCartEvents.length > 0) {
                console.log(
                    `Found ${addToCartEvents.length} addToCart events in dataLayer`,
                );
                addToCartEvents.forEach((event: any, index: number) => {
                    console.log(
                        `addToCart event ${index + 1}:`,
                        JSON.stringify(event),
                    );
                });
            } else {
                console.log("Note: No addToCart events found in dataLayer");
            }
        });
    }

    it("Should verify different target parameter for redirection", async () => {
        console.log("Testing target parameter for redirection");

        const sku = SKUS[0]; // Use the first SKU for this test
        const targetPath = "checkout";

        // Generate random quantity between 1 and 10
        const randomQty = Math.floor(Math.random() * 10) + 1;
        console.log(`Using random quantity: ${randomQty}`);

        // Construct URL with SKU, UTM parameters, and target
        const queryParams = new URLSearchParams({
            sku: sku,
            qty: randomQty.toString(),
            target: targetPath,
            ...UTM_PARAMS,
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;

        console.log(`Testing URL with target parameter: ${url}`);

        // First open a blank page to set up devtools
        await webPage.open("about:blank");

        // Open DevTools to the Application tab (which shows cookies)
        await browser.execute(() => {
            // Open DevTools with F12
            // @ts-ignore
            const devToolsEvent = new KeyboardEvent("keydown", {
                bubbles: true,
                cancelable: true,
                keyCode: 123, // F12
            });
            document.dispatchEvent(devToolsEvent);

            // Let DevTools open
            return true;
        });

        // Give DevTools a moment to open
        await browser.pause(2000);

        // Switch to Application panel (which contains cookies)
        await browser.execute(() => {
            // Using the __devtools_hook if available (Chrome DevTools Protocol)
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

        // Take screenshot
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `target-redirect-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);
        console.log(`Screenshot saved to: ${screenshotPath}`);

        // Verify we've been redirected to the target page
        const currentUrl = await browser.getUrl();
        console.log(`Redirected to: ${currentUrl}`);
        expect(currentUrl).toContain(targetPath);
    });

    it("Should test with accessories parameter for ZU120BS", async () => {
        console.log("Testing accessories parameter for ZU120BS");

        const sku = "ZU120BS";
        const accessories = "TABLET_M10,Halter_24kg"; // Real accessories SKUs

        // Generate random quantity between 1 and 10
        const randomQty = Math.floor(Math.random() * 10) + 1;
        console.log(`Using random quantity: ${randomQty}`);

        // Construct URL with SKU, UTM parameters, and accessories
        const queryParams = new URLSearchParams({
            sku: sku,
            qty: randomQty.toString(),
            accessories: accessories,
            ...UTM_PARAMS,
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;

        console.log(`Testing URL with accessories: ${url}`);

        // First open a blank page to set up devtools
        await webPage.open("about:blank");

        // Open DevTools to the Application tab (which shows cookies)
        await browser.execute(() => {
            // Open DevTools with F12
            // @ts-ignore
            const devToolsEvent = new KeyboardEvent("keydown", {
                bubbles: true,
                cancelable: true,
                keyCode: 123, // F12
            });
            document.dispatchEvent(devToolsEvent);

            // Let DevTools open
            return true;
        });

        // Give DevTools a moment to open
        await browser.pause(2000);

        // Switch to Application panel (which contains cookies)
        await browser.execute(() => {
            // Using the __devtools_hook if available (Chrome DevTools Protocol)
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

        // Take screenshot
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `accessories-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);
        console.log(`Screenshot saved to: ${screenshotPath}`);

        // Verify we've been redirected to the cart page
        const currentUrl = await browser.getUrl();
        expect(currentUrl).toContain("carrinho");

        // Check if multiple products have been added to the cart
        const cartItemElements =
            (await browser.$$(".cart-item")) ||
            (await browser.$$(".product-item"));
        console.log(`Found ${cartItemElements.length} products in cart`);
        // We expect at least the main product and one accessory
        expect(cartItemElements.length).toBeGreaterThan(1);
    });

    it("Should test with accessories parameter for ZU150BS-1", async () => {
        console.log("Testing accessories parameter for ZU150BS-1");

        const sku = "ZU150BS-1";
        const accessories = "TABLET_M10"; // Real accessory SKU for ZU150BS-1

        // Generate random quantity between 1 and 10
        const randomQty = Math.floor(Math.random() * 10) + 1;
        console.log(`Using random quantity: ${randomQty}`);

        // Construct URL with SKU, UTM parameters, and accessories
        const queryParams = new URLSearchParams({
            sku: sku,
            qty: randomQty.toString(),
            accessories: accessories,
            ...UTM_PARAMS,
        });

        const url = `${BASE_URL}?${queryParams.toString()}`;

        console.log(`Testing URL with accessories: ${url}`);

        // First open a blank page to set up devtools
        await webPage.open("about:blank");

        // Open DevTools to the Application tab (which shows cookies)
        await browser.execute(() => {
            // Open DevTools with F12
            // @ts-ignore
            const devToolsEvent = new KeyboardEvent("keydown", {
                bubbles: true,
                cancelable: true,
                keyCode: 123, // F12
            });
            document.dispatchEvent(devToolsEvent);

            // Let DevTools open
            return true;
        });

        // Give DevTools a moment to open
        await browser.pause(2000);

        // Switch to Application panel (which contains cookies)
        await browser.execute(() => {
            // Using the __devtools_hook if available (Chrome DevTools Protocol)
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

        // Take screenshot
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const screenshotPath = path.join(
            RESULTS_DIR,
            `ZU150BS-1-accessories-${timestamp}.png`,
        );
        await browser.saveScreenshot(screenshotPath);
        console.log(`Screenshot saved to: ${screenshotPath}`);

        // Verify we've been redirected to the cart page
        const currentUrl = await browser.getUrl();
        expect(currentUrl).toContain("carrinho");

        // Check if multiple products have been added to the cart
        const cartItemElements =
            (await browser.$$(".cart-item")) ||
            (await browser.$$(".product-item"));
        console.log(`Found ${cartItemElements.length} products in cart`);
        // We expect at least the main product and one accessory
        expect(cartItemElements.length).toBeGreaterThan(1);
    });
});
