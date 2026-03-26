# POC Plan: ESC-01 nRF Connect BLE WiFi Provisioning Integration

## Objective

Integrate **nRF Connect for Mobile** automated XML test execution into the existing WDIO browser test pipeline. After each browser test changes the router WiFi SSID/password, the corresponding nRF Connect XML test executes on an Android device to send those WiFi credentials to a spinning bike via BLE, then verify the bike connects to the new WiFi network.

**POC Scope**: Only ESC-01 test case. Once validated, extend to ESC-02 through ESC-09.

---

## Architecture Overview

```mermaid
sequenceDiagram
    participant WDIO as WDIO Test Runner - Desktop
    participant Chrome as Desktop Chrome
    participant Router as Router 192.168.0.1
    participant ADB as ADB via Node.js child_process
    participant nRF as nRF Connect on Samsung SM_A325M
    participant Bike as Bike BLE C1:33:36:33:4F:76

    WDIO->>Chrome: 1. Open router page
    Chrome->>Router: 2. Login + set SSID/password
    Router-->>Chrome: 3. Success toast
    WDIO->>WDIO: 4. Verify SSID/password saved

    Note over WDIO,nRF: Phase 2 - BLE WiFi Provisioning via ADB
    WDIO->>ADB: 5. adb push ESC-01.xml to device
    WDIO->>ADB: 6. adb shell am start-foreground-service
    ADB->>nRF: 7. Start test service
    nRF->>Bike: 8. BLE Connect + Discover Services
    nRF->>Bike: 9. Enable notifications on Char2
    nRF->>Bike: 10. Write TURN ON WIFI to Char1
    Bike-->>nRF: 11. Notify WIFI ON on Char2
    nRF->>Bike: 12. Write WiFi credentials to Char1
    Bike-->>nRF: 13. Notify OK on Char2
    nRF->>Bike: 14. Read Char3 = 1 - connected
    nRF->>nRF: 15. Disconnect + save results
    WDIO->>ADB: 16. Poll + pull result file
    ADB-->>WDIO: 17. Parse results
    WDIO->>WDIO: 18. Report to Allure
```

---

## Confirmed nRF Connect XML Schema

Verified from official [NordicSemiconductor/Android-nRF-Connect documentation](https://github.com/NordicSemiconductor/Android-nRF-Connect/tree/main/documentation/Automated%20tests).

### Root Structure

```xml
<test-suite description="Test Description">
  <set name="KEY" value="VALUE" />
  <target id="TARGET_ID" name="TARGET_NAME" address="AA:BB:CC:DD:EE:FF" />
  <test id="TEST_ID" description="DESCRIPTION" target="TARGET_ID">
    <!-- operations -->
  </test>
  <run-test ref="TEST_ID" description="DESCRIPTION" />
</test-suite>
```

### Key Operations Used in Our Test

| Operation               | Purpose                                                                |
| ----------------------- | ---------------------------------------------------------------------- |
| `<connect>`             | Connect to BLE device                                                  |
| `<discover-services>`   | Discover GATT services                                                 |
| `<write-descriptor>`    | Enable notifications by writing `0100` to CCCD                         |
| `<write>`               | Write value to characteristic — `value="HEX"` or `value-string="TEXT"` |
| `<assert-notification>` | Wait for notification with expected value                              |
| `<read>`                | Read characteristic value with assertion                               |
| `<sleep>`               | Wait between operations                                                |
| `<disconnect>`          | Disconnect from device                                                 |

### Value Formats

- **Hex bytes**: `value="0100"` — raw bytes in hex
- **String text**: `value-string="TEXT"` — UTF-8 string
- **CCCD enable notifications**: write `0100` to descriptor `00002902-0000-1000-8000-00805f9b34fb`

---

## Confirmed ADB Test Triggering

From official `test.bat` script:

```batch
rem 1. Push XML file to device
adb push ESC-01.xml "/sdcard/Android/data/no.nordicsemi.android.mcp/files/Test/ESC-01.xml"

rem 2. Start nRF Connect test service with device address
adb shell am start-foreground-service ^
  -a no.nordicsemi.android.action.START_TEST ^
  -e no.nordicsemi.android.test.extra.EXTRA_FILE_PATH "/sdcard/Android/data/no.nordicsemi.android.mcp/files/Test/ESC-01.xml" ^
  -E EXTRA_ADDRESS "C1:33:36:33:4F:76"

rem 3. Poll for result file
adb pull "/sdcard/Android/data/no.nordicsemi.android.mcp/files/Test/ESC-01_result.txt" "ESC-01_result.txt"
```

**Key paths:**

- XML file path on device: `/sdcard/Android/data/no.nordicsemi.android.mcp/files/Test/`
- Result file: `{test_name}_result.txt` — in the same directory
- Intent action: `no.nordicsemi.android.action.START_TEST`
- Intent extra: `no.nordicsemi.android.test.extra.EXTRA_FILE_PATH`
- Extra params: `-E EXTRA_ADDRESS "MAC_ADDRESS"`

---

## BLE Protocol Details — Ziyou Communication Protocol V1.7.2

| Component                            | UUID                                   |
| ------------------------------------ | -------------------------------------- |
| **Service**                          | `FE020000-0000-1000-8000-00805F9B34FB` |
| **Char 1** — Write commands          | `FE020001-0000-1000-8000-00805F9B34FB` |
| **Char 2** — Notifications/responses | `FE020002-0000-1000-8000-00805F9B34FB` |
| **Char 3** — WiFi status read        | `FE020003-0000-1000-8000-00805F9B34FB` |

### ESC-01 Test Case Values

| Field    | JS Literal     | Actual String | Ziyou-escaped  | Hex Bytes              |
| -------- | -------------- | ------------- | -------------- | ---------------------- |
| SSID     | `home\\\\net`  | `home\\net`   | `home\\\\net`  | `686F6D655C5C6E6574`   |
| Password | `pass\\\\word` | `pass\\word`  | `pass\\\\word` | `706173735C5C776F7264` |

### Commands — Hex Encoding

| Command                    | String                           | Hex                                                     |
| -------------------------- | -------------------------------- | ------------------------------------------------------- |
| TURN ON WIFI + LF          | `TURN ON WIFI\n`                 | `5455524E204F4E20574946490A`                            |
| WiFi credentials + LF      | `"home\\\\net","pass\\\\word"\n` | `22686F6D655C5C6E657422 2C 22706173735C5C776F726422 0A` |
| Expected: WIFI ON + LF     | `WIFI ON\n`                      | `574946492 04F4E0A`                                     |
| Expected: OK + LF          | `OK\n`                           | `4F4B0A`                                                |
| Expected: status connected | `1`                              | `31`                                                    |

> **Note**: In the actual XML, hex values use no spaces. Spaces above are for readability only.

---

## Files to Create/Modify

### 1. `resources/ESC-01.xml` — nRF Connect XML Test Script

```xml
<?xml version="1.0" encoding="UTF-8"?>
<test-suite description="ESC-01: WiFi Provisioning - Escaped Backslash">

    <set name="WIFI_SERVICE" value="FE020000-0000-1000-8000-00805F9B34FB" />
    <set name="WIFI_WRITE_CHAR" value="FE020001-0000-1000-8000-00805F9B34FB" />
    <set name="WIFI_NOTIFY_CHAR" value="FE020002-0000-1000-8000-00805F9B34FB" />
    <set name="WIFI_STATUS_CHAR" value="FE020003-0000-1000-8000-00805F9B34FB" />
    <set name="CCCD_UUID" value="00002902-0000-1000-8000-00805F9B34FB" />

    <target id="bike" name="Spinning Bike" address="${EXTRA_ADDRESS}" />

    <test id="wifi_provision" description="WiFi provisioning with escaped backslash" target="bike">

        <!-- Step 1: Connect to bike -->
        <connect description="Connect to bike" timeout="10000" />

        <!-- Step 2: Discover services -->
        <discover-services description="Discover GATT services" timeout="10000" />

        <!-- Step 3: Enable notifications on WiFi notify characteristic -->
        <write-descriptor
            description="Enable notifications on WiFi response char"
            uuid="${CCCD_UUID}"
            service-uuid="${WIFI_SERVICE}"
            characteristic-uuid="${WIFI_NOTIFY_CHAR}"
            value="0100" />

        <!-- Step 4: Write TURN ON WIFI command and wait for WIFI ON notification -->
        <assert-notification
            description="Wait for WIFI ON response"
            service-uuid="${WIFI_SERVICE}"
            characteristic-uuid="${WIFI_NOTIFY_CHAR}"
            timeout="30000">

            <write
                description="Write TURN ON WIFI command"
                service-uuid="${WIFI_SERVICE}"
                characteristic-uuid="${WIFI_WRITE_CHAR}"
                value="5455524E204F4E20574946490A" />

            <assert-value
                description="Check WIFI ON response"
                value-string="WIFI ON&#10;"
                expected="SUCCESS" />
        </assert-notification>

        <!-- Step 5: Small delay before sending credentials -->
        <sleep description="Wait before sending credentials" timeout="2000" />

        <!-- Step 6: Write WiFi credentials and wait for OK notification -->
        <assert-notification
            description="Wait for WiFi connection result"
            service-uuid="${WIFI_SERVICE}"
            characteristic-uuid="${WIFI_NOTIFY_CHAR}"
            timeout="60000">

            <write
                description="Write WiFi credentials: home\\net / pass\\word"
                service-uuid="${WIFI_SERVICE}"
                characteristic-uuid="${WIFI_WRITE_CHAR}"
                value="22686F6D655C5C6E6574222C22706173735C5C776F726422 0A" />

            <assert-value
                description="Check OK response"
                value-string="OK&#10;"
                expected="SUCCESS" />
        </assert-notification>

        <!-- Step 7: Wait for WiFi to fully connect -->
        <sleep description="Wait for WiFi connection to stabilize" timeout="5000" />

        <!-- Step 8: Read WiFi connection status -->
        <read
            description="Read WiFi connection status"
            service-uuid="${WIFI_SERVICE}"
            characteristic-uuid="${WIFI_STATUS_CHAR}">
            <assert-value
                description="Verify WiFi is connected - status = 1"
                value="31"
                expected="SUCCESS" />
        </read>

        <!-- Step 9: Disconnect -->
        <disconnect description="Disconnect from bike" />

    </test>

    <run-test ref="wifi_provision" description="ESC-01: Escaped backslash WiFi provisioning" />

</test-suite>
```

### 2. `tests/helpers/nrf-connect.helper.ts` — ADB Test Runner

```typescript
import { execSync, exec } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const NRF_DEVICE_PATH =
    "/sdcard/Android/data/no.nordicsemi.android.mcp/files/Test";
const POLL_INTERVAL_MS = 10_000; // 10 seconds between polls
const DEFAULT_TIMEOUT_MS = 180_000; // 3 minutes max wait

export interface NrfTestResult {
    success: boolean;
    resultText: string;
    resultFile: string;
}

export class NrfConnectHelper {
    private bikeMac: string;

    constructor(bikeMac: string) {
        this.bikeMac = bikeMac;
    }

    /** Remove old result file from device */
    private removeOldResult(testName: string): void {
        const resultFile = `${testName}_result.txt`;
        execSync(`adb shell rm "${NRF_DEVICE_PATH}/${resultFile}"`, {
            stdio: "ignore",
        });
    }

    /** Push XML test file to the Android device */
    pushTestFile(testName: string): void {
        const localPath = join(process.cwd(), "resources", `${testName}.xml`);
        execSync(
            `adb push "${localPath}" "${NRF_DEVICE_PATH}/${testName}.xml"`,
        );
    }

    /** Start the nRF Connect test service via ADB */
    triggerTest(testName: string): void {
        const filePath = `${NRF_DEVICE_PATH}/${testName}.xml`;
        execSync(
            `adb shell am start-foreground-service ` +
                `-a no.nordicsemi.android.action.START_TEST ` +
                `-e no.nordicsemi.android.test.extra.EXTRA_FILE_PATH "${filePath}" ` +
                `-e EXTRA_ADDRESS "${this.bikeMac}"`,
        );
    }

    /** Poll for result file until it appears or timeout */
    async waitForResult(
        testName: string,
        timeout = DEFAULT_TIMEOUT_MS,
    ): Promise<string> {
        const resultFile = `${testName}_result.txt`;
        const localResult = join(process.cwd(), "results", resultFile);
        const start = Date.now();

        while (Date.now() - start < timeout) {
            try {
                execSync(
                    `adb pull "${NRF_DEVICE_PATH}/${resultFile}" "${localResult}"`,
                    { stdio: "pipe" },
                );
                if (existsSync(localResult)) {
                    return readFileSync(localResult, "utf-8");
                }
            } catch {
                // File not ready yet, wait and retry
            }
            await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
        }
        throw new Error(`nRF Connect test timed out after ${timeout}ms`);
    }

    /** Parse result text to determine pass/fail */
    parseResult(resultText: string): NrfTestResult {
        const success = !resultText.includes("FAIL");
        return { success, resultText, resultFile: "" };
    }

    /** Full orchestration: push -> trigger -> wait -> parse */
    async executeAndVerify(testName: string): Promise<NrfTestResult> {
        // Clean up old results
        try {
            this.removeOldResult(testName);
        } catch {
            /* ignore */
        }

        // Push and trigger
        this.pushTestFile(testName);
        this.triggerTest(testName);

        // Wait for and parse results
        const resultText = await this.waitForResult(testName);
        return this.parseResult(resultText);
    }
}
```

### 3. Modified `tests/specs/browser.wireless.spec.ts` — ESC-01 Only

Add BLE provisioning step after the browser test assertions:

```typescript
import { NrfConnectHelper } from "../helpers/nrf-connect.helper.js";

const BIKE_MAC = process.env.BIKE_MAC || "C1:33:36:33:4F:76";
const nrfHelper = new NrfConnectHelper(BIKE_MAC);

// Inside ESC-01 test, after existing browser assertions:
allure.startStep("Execute BLE WiFi provisioning via nRF Connect");
const bleResult = await nrfHelper.executeAndVerify("ESC-01");
allure.addAttachment("nRF Connect Result", bleResult.resultText, "text/plain");
expect(bleResult.success).toBe(true);
allure.endStep(Status.PASSED);
```

### 4. `.env.example` — New Variables

```
BIKE_MAC=C1:33:36:33:4F:76
```

### 5. `results/` — New Directory

Create `results/` directory for storing pulled nRF Connect result files.

---

## Implementation Order — POC Tasks

1. **Create** [`resources/ESC-01.xml`](resources/ESC-01.xml) with the nRF Connect XML test script above
2. **Manual validation**: Push XML to device and run manually via nRF Connect to verify BLE flow
3. **Create** [`tests/helpers/nrf-connect.helper.ts`](tests/helpers/nrf-connect.helper.ts) with ADB execution logic
4. **Create** `results/` directory for result files
5. **Modify** [`tests/specs/browser.wireless.spec.ts`](tests/specs/browser.wireless.spec.ts:32) — add BLE step to ESC-01
6. **Update** [`.env.example`](.env.example) with `BIKE_MAC`
7. **End-to-end test**: Run `npm run browser` and verify full flow
8. **Attach results** to Allure report

---

## Known Risks and Mitigations

| Risk                                                | Impact | Mitigation                                                       |
| --------------------------------------------------- | ------ | ---------------------------------------------------------------- |
| `value-string` encoding for `\n` in nRF Connect XML | High   | Use `&#10;` XML entity for newline, or use hex `value` attribute |
| Char2 notification value might include extra bytes  | Medium | Use `expected="SUCCESS_WARNING_ON_FAIL"` on assert-value         |
| BLE connection intermittent failures                | Medium | Add retry logic in helper, increase connect timeout              |
| ADB `start-foreground-service` needs Android 8+     | Low    | Samsung SM_A325M runs Android 11+ — confirmed compatible         |
| Result file polling race condition                  | Low    | 10s poll interval with 3min timeout is generous                  |
| Credential hex encoding errors                      | High   | Manual validation step before automation                         |

---

## Post-POC: Full Implementation

After POC validates the approach:

1. Create XML files for ESC-02 through ESC-09 with correct hex-encoded credentials
2. Add BLE step to all 9 test cases
3. Create npm script: `npm run test:wireless:ble`
4. Add WiFi reset between tests — restore known-good SSID
5. Dynamic XML generation as alternative to static files
