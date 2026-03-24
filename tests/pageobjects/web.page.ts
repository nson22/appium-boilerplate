export default class WebPage {
    /**
     * Opens a sub page of the page.
     * Clears cookies and storage before navigating to force a fresh session
     * (prevents "already logged in" state between tests).
     */
    async open(path: string): Promise<WebdriverIO.Request | void> {
        try {
            await browser.deleteAllCookies();
            await browser.execute(() => {
                try {
                    localStorage.clear();
                } catch (_e) {
                    /* ignore */
                }
                try {
                    sessionStorage.clear();
                } catch (_e) {
                    /* ignore */
                }
            });
        } catch (_e) {
            // Ignore errors if no page is loaded yet (first test)
        }
        return browser.url(path);
    }

    async login(password: string): Promise<void> {
        const passwordInput = $('[type="password"]');
        await passwordInput.waitForExist({ timeout: 15000 });
        await passwordInput.setValue(password);
        const submitButton = $('[type="button"]');
        await submitButton.click();
    }

    async wirelessSettings(ssid: string, password: string): Promise<void> {
        const wirelessSettingsButton = $('[data-cy="wirelessBasicTopMenuBtn"]');
        await wirelessSettingsButton.waitForExist({ timeout: 30000 });
        await wirelessSettingsButton.click();

        const wirelessSettingsSsidName = $(
            '[data-cy="band2gMainNetworkForm"] [data-cy="ssidInput"]',
        );
        await wirelessSettingsSsidName.waitForExist({ timeout: 15000 });
        await wirelessSettingsSsidName.click();
        await wirelessSettingsSsidName.clearValue();
        await browser.waitUntil(
            async () => (await wirelessSettingsSsidName.getValue()) === "",
            { timeout: 5000, timeoutMsg: "SSID input was not cleared in time" },
        );
        await wirelessSettingsSsidName.setValue(ssid);

        const wirelessSettingsPassword = $(
            '[data-cy="band2gMainNetworkForm"] [data-cy="passwordInput"] input',
        );
        await wirelessSettingsPassword.waitForExist({ timeout: 15000 });
        await wirelessSettingsPassword.click();
        await wirelessSettingsPassword.clearValue();
        await browser.waitUntil(
            async () => (await wirelessSettingsPassword.getValue()) === "",
            {
                timeout: 5000,
                timeoutMsg: "Password input was not cleared in time",
            },
        );
        await wirelessSettingsPassword.setValue(password);

        const saveButton = $('[data-cy="footerSaveBtn"]');
        await saveButton.waitForExist({ timeout: 15000 });
        await saveButton.click();
    }

    async getToastMessage(): Promise<string> {
        // The toast wrapper has display:none so getText() won't work.
        // Use waitUntil + browser.execute to poll the DOM for the toast text.
        const text = await browser.waitUntil(
            async () => {
                const result = await browser.execute(() => {
                    const el = document.querySelector(".su-toast-content");
                    return el ? el.textContent?.trim() || "" : "";
                });
                return result || false;
            },
            {
                timeout: 30000,
                timeoutMsg: "Toast message did not appear within 30s",
            },
        );
        return text as string;
    }

    async getSsidValue(): Promise<string> {
        const ssidInput = $(
            '[data-cy="band2gMainNetworkForm"] [data-cy="ssidInput"]',
        );
        await ssidInput.waitForExist({ timeout: 15000 });
        return ssidInput.getValue();
    }

    async getPasswordValue(): Promise<string> {
        const passwordInput = $(
            '[data-cy="band2gMainNetworkForm"] [data-cy="passwordInput"] input',
        );
        await passwordInput.waitForExist({ timeout: 15000 });
        return passwordInput.getValue();
    }
}
