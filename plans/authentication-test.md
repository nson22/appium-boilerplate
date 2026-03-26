# Authentication Test Implementation Plan

## Overview

Implement the authentication test for the `com.ziyouplus.debug` Android app, including a reusable base screen object with an XPath resource-id locator method, an `AuthenticationScreen` page object, and the completed spec file.

## Architecture

```mermaid
graph TD
    A[authentication.spec.ts] --> B[AuthenticationScreen]
    B --> C[AppScreen - Base Class]
    C --> D[XPath resource-id helper]
    A --> E[wdio.android.app.conf.ts]
    E --> F[app.apk]
```

## Files to Create/Modify

### 1. `tests/screenobjects/app.screen.ts` — Base Screen Object

A base class for all native app screen objects. Contains:

- **`byResourceId(id: string)`** — static/instance method that returns an XPath selector string like `'//*[@resource-id="<id>"]'` for locating elements by Android `resource-id`.
- **`waitForElementVisible(resourceId: string, timeout?: number)`** — waits for an element with the given resource-id to be displayed.
- **`waitForElementNotVisible(resourceId: string, timeout?: number)`** — waits for an element to not be displayed.
- **`isElementVisible(resourceId: string)`** — returns boolean.

### 2. `tests/screenobjects/authentication.screen.ts` — Authentication Screen Object

Extends `AppScreen`. Encapsulates all login-related interactions:

- **Selectors** — defines resource-ids as constants:
    - `btnAppBarLogin` — login button on the app bar
    - `userEmail` — email input field
    - `userPassword` — password input field
    - `btnLogin` — submit login button

- **Methods**:
    - `tapLoginAppBarButton()` — waits for and taps `btnAppBarLogin`
    - `setEmail(email: string)` — taps, clears, and types into `userEmail`
    - `setPassword(password: string)` — taps, clears, and types into `userPassword`
    - `tapLoginButton()` — waits for and taps `btnLogin`
    - `login(email: string, password: string)` — orchestrator that calls `tapLoginAppBarButton`, `setEmail`, `setPassword`, `tapLoginButton`
    - `isLoginAppBarButtonVisible()` — returns visibility boolean
    - `isLoginAppBarButtonNotVisible()` — waits for the button to disappear after login

### 3. `tests/specs/app/authentication.spec.ts` — Test Spec

Implements the TC-1 test case using `AuthenticationScreen`:

```
describe Authentication
  beforeEach: launch app with clear state via driver capabilities

  TC-1 Login com credenciais validas:
    1. Verify btnAppBarLogin is visible
    2. Tap btnAppBarLogin
    3. Verify userEmail is visible
    4. Tap, clear, type email into userEmail
    5. Verify userPassword is visible
    6. Tap, clear, type password into userPassword
    7. Verify btnLogin is visible
    8. Tap btnLogin
    9. Verify btnAppBarLogin is NOT visible - confirms login succeeded
```

### 4. `config/wdio.android.app.conf.ts` — Config Update

Update the capabilities to point to:

- `appium:app` → `apps/app.apk`
- Remove or update `appium:appWaitActivity` for `com.ziyouplus.debug`

## Selector Strategy

All element selectors use **XPath with `@resource-id`**:

```typescript
// Base helper method
byResourceId(id: string): string {
    return `//*[@resource-id="${id}"]`;
}

// Usage in screen object
get loginButton() { return $(this.byResourceId('btnAppBarLogin')); }
```

This approach is reusable across all screen objects and avoids coupling to accessibility IDs or UiSelector syntax.

## Key Design Decisions

1. **Screen objects go in `tests/screenobjects/`** — following the project convention where `pageobjects/` is for web and `screenobjects/` is for native apps.
2. **XPath resource-id as the standard locator** — per user requirement, create a reusable method rather than using accessibility IDs or UiSelector.
3. **Allure reporting integration** — follow the same pattern as `browser.wireless.spec.ts` with `allure.addFeature()`, `allure.addStory()`, `allure.addSeverity()`.
4. **ES module imports** — use `.js` extension in imports per the project's `"type": "module"` configuration.
