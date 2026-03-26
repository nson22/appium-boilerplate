import AppScreen from "./app.screen.js";

/**
 * Screen object for the Authentication / Login screen of the com.ziyouplus.debug app.
 *
 * Encapsulates all login-related element interactions using XPath resource-id selectors.
 */
class AuthenticationScreen extends AppScreen {
    /** Resource-id constants for all authentication-related elements */
    private static readonly RESOURCE_IDS = {
        LOGIN_APP_BAR_BUTTON: "btnAppBarLogin",
        EMAIL_INPUT: "userEmail",
        PASSWORD_INPUT: "userPassword",
        LOGIN_BUTTON: "btnLogin",
        LOGIN_MESSAGE: "loginMessage",
        FORGOT_PASSWORD_BUTTON: "forgotPassword",
        USERNAME: "userName",
        NEXT_BUTTON: "btnWelcomeNext",
        PROFILE_BUTTON: "btnProfile",
        BLUETOOTH_TEXT: "bluetoothPermission",
    } as const;

    // ─── Element Getters ────────────────────────────────────────

    /** Login button on the app bar (top navigation) */
    get loginAppBarButton() {
        return $(
            this.byResourceId(
                AuthenticationScreen.RESOURCE_IDS.LOGIN_APP_BAR_BUTTON,
            ),
        );
    }

    /** Email input field */
    get emailInput() {
        return $(
            this.byResourceId(AuthenticationScreen.RESOURCE_IDS.EMAIL_INPUT),
        );
    }

    /** Password input field */
    get passwordInput() {
        return $(
            this.byResourceId(AuthenticationScreen.RESOURCE_IDS.PASSWORD_INPUT),
        );
    }

    /** Submit login button */
    get loginButton() {
        return $(
            this.byResourceId(AuthenticationScreen.RESOURCE_IDS.LOGIN_BUTTON),
        );
    }

    // ─── Actions ────────────────────────────────────────────────

    /**
     * Waits for the app bar login button to be visible and taps it
     * to navigate to the login form.
     */
    async tapLoginAppBarButton(): Promise<void> {
        await this.tapElement(
            AuthenticationScreen.RESOURCE_IDS.LOGIN_APP_BAR_BUTTON,
        );
    }

    /**
     * Types an email address into the email input field.
     * Taps, clears, then sets the value.
     *
     * @param email - The email address to enter
     */
    async setEmail(email: string): Promise<void> {
        await this.setInputValue(
            AuthenticationScreen.RESOURCE_IDS.EMAIL_INPUT,
            email,
        );
    }

    /**
     * Types a password into the password input field.
     * Taps, clears, then sets the value.
     *
     * @param password - The password to enter
     */
    async setPassword(password: string): Promise<void> {
        await this.setInputValue(
            AuthenticationScreen.RESOURCE_IDS.PASSWORD_INPUT,
            password,
        );
    }

    /**
     * Waits for the submit login button to be visible and taps it
     * to submit the login form.
     */
    async tapLoginButton(): Promise<void> {
        await this.tapElement(AuthenticationScreen.RESOURCE_IDS.LOGIN_BUTTON);
    }

    /**
     * Taps on the "Esqueceu sua senha?" link.
     */
    async tapForgotPasswordLink(): Promise<void> {
        // Look for any element containing the text "Esqueceu sua senha?"
        const element = this.tapElement(
            AuthenticationScreen.RESOURCE_IDS.FORGOT_PASSWORD_BUTTON,
        );
    }

    /**
     * Performs a complete login flow:
     * 1. Taps the app bar login button
     * 2. Enters the email
     * 3. Enters the password
     * 4. Taps the login button
     *
     * @param email - The email address to use for login
     * @param password - The password to use for login
     */
    async login(email: string, password: string): Promise<void> {
        await this.tapLoginAppBarButton();
        await this.setEmail(email);
        await this.setPassword(password);
        await this.tapLoginButton();
    }

    // ─── Assertions / Visibility Checks ─────────────────────────

    /**
     * Checks whether the app bar login button is currently visible.
     *
     * @returns `true` if the button is displayed
     */
    async isLoginAppBarButtonVisible(): Promise<boolean> {
        return this.isElementVisible(
            AuthenticationScreen.RESOURCE_IDS.LOGIN_APP_BAR_BUTTON,
        );
    }

    /**
     * Waits for the app bar login button to become visible.
     *
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async waitForLoginAppBarButtonVisible(
        timeout: number = 15000,
    ): Promise<void> {
        await this.waitForElementVisible(
            AuthenticationScreen.RESOURCE_IDS.LOGIN_APP_BAR_BUTTON,
            timeout,
        );
    }

    /**
     * Waits for the app bar login button to disappear (i.e., login succeeded).
     *
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async waitForLoginAppBarButtonNotVisible(
        timeout: number = 15000,
    ): Promise<void> {
        await this.waitForElementNotVisible(
            AuthenticationScreen.RESOURCE_IDS.LOGIN_APP_BAR_BUTTON,
            timeout,
        );
    }

    /**
     * Waits for the email input field to become visible.
     *
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async waitForEmailInputVisible(timeout: number = 15000): Promise<void> {
        await this.waitForElementVisible(
            AuthenticationScreen.RESOURCE_IDS.EMAIL_INPUT,
            timeout,
        );
    }

    /**
     * Waits for the password input field to become visible.
     *
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async waitForPasswordInputVisible(timeout: number = 15000): Promise<void> {
        await this.waitForElementVisible(
            AuthenticationScreen.RESOURCE_IDS.PASSWORD_INPUT,
            timeout,
        );
    }

    /**
     * Waits for the login submit button to become visible.
     *
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async waitForLoginButtonVisible(timeout: number = 15000): Promise<void> {
        await this.waitForElementVisible(
            AuthenticationScreen.RESOURCE_IDS.LOGIN_BUTTON,
            timeout,
        );
    }

    /**
     * Waits for an error message with the given text to be visible in the loginMessage element.
     * The element has resource-id="loginMessage" and the actual error text is in the content-desc attribute.
     *
     * Structure: <android.view.View content-desc="Senha não pode ser vazia" resource-id="loginMessage">
     *
     * @param errorMessage - The expected content-desc text of the error message
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async waitForErrorMessage(
        errorMessage: string,
        timeout: number = 15000,
    ): Promise<void> {
        // First, wait for the loginMessage element with the specific resource-id to be visible
        await this.waitForElementVisible(
            AuthenticationScreen.RESOURCE_IDS.LOGIN_MESSAGE,
            timeout,
        );

        // Now check if the element has the correct content-desc
        const selector = `//*[@resource-id="${AuthenticationScreen.RESOURCE_IDS.LOGIN_MESSAGE}" and @content-desc="${errorMessage}"]`;
        const element = $(selector);

        try {
            await element.waitForExist({
                timeout: 5000,
                timeoutMsg: `Error message with content-desc="${errorMessage}" not found in loginMessage element`,
            });
        } catch (error) {
            // If the specific content-desc wasn't found, get the actual content-desc to show in the error
            const messageElement = $(
                this.byResourceId(
                    AuthenticationScreen.RESOURCE_IDS.LOGIN_MESSAGE,
                ),
            );
            const actualContentDesc =
                await messageElement.getAttribute("content-desc");
            throw new Error(
                `Error message content-desc mismatch. Expected: "${errorMessage}", Got: "${actualContentDesc || "undefined"}"`,
            );
        }
    }

    /**
     * Waits for a welcome message containing the user's name to be visible.
     * The welcome screen is shown on first login for new users.
     *
     * @param userName - The user's first name expected in the welcome message
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async waitForWelcomeMessage(
        userName: string,
        timeout: number = 15000,
    ): Promise<void> {
        // First, wait for the loginMessage element with the specific resource-id to be visible
        await this.waitForElementVisible(
            AuthenticationScreen.RESOURCE_IDS.USERNAME,
            timeout,
        );

        // Now check if the element has the correct content-desc
        const selector = `//*[@resource-id="${AuthenticationScreen.RESOURCE_IDS.USERNAME}" and @content-desc="${userName}"]`;
        const element = $(selector);

        try {
            await element.waitForExist({
                timeout: 5000,
                timeoutMsg: `Usename with content-desc="${userName}" not found in loginMessage element`,
            });
        } catch (error) {
            // If the specific content-desc wasn't found, get the actual content-desc to show in the error
            const messageElement = $(
                this.byResourceId(AuthenticationScreen.RESOURCE_IDS.USERNAME),
            );
            const actualContentDesc =
                await messageElement.getAttribute("content-desc");
            throw new Error(
                `Error message content-desc mismatch. Expected: "${userName}", Got: "${actualContentDesc || "undefined"}"`,
            );
        }
    }

    async waitForBluetoothScreen(
        bluetoothMessage: string = "Bluetooth ligado",
        timeout: number = 15000,
    ): Promise<void> {
        // First, wait for the loginMessage element with the specific resource-id to be visible
        await this.waitForElementVisible(
            AuthenticationScreen.RESOURCE_IDS.BLUETOOTH_TEXT,
            timeout,
        );

        // Now check if the element has the correct content-desc
        const selector = `//*[@resource-id="${AuthenticationScreen.RESOURCE_IDS.BLUETOOTH_TEXT}" and @content-desc="${bluetoothMessage}"]`;
        const element = $(selector);

        try {
            await element.waitForExist({
                timeout: 5000,
                timeoutMsg: `Bluetooth with content-desc="${bluetoothMessage}" not found in bluetoothPermission element`,
            });
        } catch (error) {
            // If the specific content-desc wasn't found, get the actual content-desc to show in the error
            const messageElement = $(
                this.byResourceId(
                    AuthenticationScreen.RESOURCE_IDS.BLUETOOTH_TEXT,
                ),
            );
            const actualContentDesc =
                await messageElement.getAttribute("content-desc");
            throw new Error(
                `Error message content-desc mismatch. Expected: "${bluetoothMessage}", Got: "${actualContentDesc || "undefined"}"`,
            );
        }
    }

    /**
     * Taps the "Avançar" button on the welcome screen.
     * This button appears on first login for new users.
     */
    async tapAdvanceButton(): Promise<void> {
        await this.tapElement(AuthenticationScreen.RESOURCE_IDS.NEXT_BUTTON);
    }
}

export default new AuthenticationScreen();
