/**
 * Base class for all native app screen objects.
 * Provides reusable helper methods for element location using XPath resource-id.
 */
export default class AppScreen {
    /**
     * Returns an XPath selector string that matches any element
     * with the given Android `resource-id` attribute.
     *
     * @param id - The resource-id value (e.g. "btnAppBarLogin")
     * @returns XPath selector string like `//*[@resource-id="btnAppBarLogin"]`
     *
     * @example
     * ```ts
     * const selector = this.byResourceId("btnLogin");
     * // => '//*[@resource-id="btnLogin"]'
     * const element = $(selector);
     * ```
     */
    byResourceId(id: string): string {
        return `//*[@resource-id="${id}"]`;
    }

    /**
     * Returns an XPath selector string that matches any element
     * with the given Android `content-desc` attribute.
     *
     * @param desc - The content-desc value (e.g. "Senha não pode ser vazia")
     * @returns XPath selector string like `//*[@content-desc="Senha não pode ser vazia"]`
     *
     * @example
     * ```ts
     * const selector = this.byContentDesc("Senha não pode ser vazia");
     * const element = $(selector);
     * ```
     */
    byContentDesc(desc: string): string {
        return `//*[@content-desc="${desc}"]`;
    }

    /**
     * Waits until the element identified by the given content-desc is displayed.
     *
     * @param contentDesc - The content-desc of the element
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async waitForContentDescVisible(
        contentDesc: string,
        timeout: number = 15000,
    ): Promise<void> {
        const element = $(this.byContentDesc(contentDesc));
        await element.waitForDisplayed({
            timeout,
            timeoutMsg: `Element with content-desc "${contentDesc}" was not visible after ${timeout}ms`,
        });
    }

    /**
     * Waits until the element identified by the given resource-id is displayed.
     *
     * @param resourceId - The resource-id of the element
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async waitForElementVisible(
        resourceId: string,
        timeout: number = 15000,
    ): Promise<void> {
        const element = $(this.byResourceId(resourceId));
        await element.waitForDisplayed({
            timeout,
            timeoutMsg: `Element with resource-id "${resourceId}" was not visible after ${timeout}ms`,
        });
    }

    /**
     * Waits until the element identified by the given resource-id is no longer displayed.
     *
     * @param resourceId - The resource-id of the element
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async waitForElementNotVisible(
        resourceId: string,
        timeout: number = 15000,
    ): Promise<void> {
        const element = $(this.byResourceId(resourceId));
        await element.waitForDisplayed({
            timeout,
            reverse: true,
            timeoutMsg: `Element with resource-id "${resourceId}" was still visible after ${timeout}ms`,
        });
    }

    /**
     * Checks whether the element identified by the given resource-id is currently displayed.
     *
     * @param resourceId - The resource-id of the element
     * @returns `true` if the element is displayed, `false` otherwise
     */
    async isElementVisible(resourceId: string): Promise<boolean> {
        const element = $(this.byResourceId(resourceId));
        return element.isDisplayed();
    }

    /**
     * Taps on an element identified by the given resource-id.
     * Waits for the element to be displayed before tapping.
     *
     * @param resourceId - The resource-id of the element
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async tapElement(
        resourceId: string,
        timeout: number = 15000,
    ): Promise<void> {
        const element = $(this.byResourceId(resourceId));
        await element.waitForDisplayed({ timeout });
        await element.click();
    }

    /**
     * Taps on an element identified by the given content-desc.
     * Waits for the element to be displayed before tapping.
     *
     * @param contentDesc - The content-desc of the element
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async tapContentDescElement(
        contentDesc: string,
        timeout: number = 15000,
    ): Promise<void> {
        const element = $(this.byContentDesc(contentDesc));
        await element.waitForDisplayed({ timeout });
        await element.click();
    }

    /**
     * Clears and types a value into an input element identified by the given resource-id.
     * Waits for the element to be displayed, taps it, clears it, then sets the value.
     *
     * @param resourceId - The resource-id of the input element
     * @param value - The text to type into the input
     * @param timeout - Maximum wait time in milliseconds (default: 15000)
     */
    async setInputValue(
        resourceId: string,
        value: string,
        timeout: number = 15000,
    ): Promise<void> {
        const element = $(this.byResourceId(resourceId));
        await element.waitForDisplayed({ timeout });
        await element.click();
        await element.clearValue();
        await element.setValue(value);
    }
}
