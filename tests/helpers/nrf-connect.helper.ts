/**
 * nRF Connect for Mobile - ADB Test Runner Helper
 *
 * Automates execution of nRF Connect XML test scripts on Android devices
 * via ADB (Android Debug Bridge). Uses the nRF Connect automated test
 * service to run BLE operations defined in XML files.
 *
 * @see https://github.com/NordicSemiconductor/Android-nRF-Connect/tree/main/documentation/Automated%20tests
 */

import { execSync } from "node:child_process";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import allure from "@wdio/allure-reporter";

/** Path on the Android device where nRF Connect stores test files */
const NRF_DEVICE_PATH =
    "/sdcard/Android/data/no.nordicsemi.android.mcp/files/Test";

/** Interval between result file polling attempts (ms) */
const POLL_INTERVAL_MS = 10_000;

/** Default maximum wait time for test completion (ms) */
const DEFAULT_TIMEOUT_MS = 180_000; // 3 minutes

/** Intent action to start the nRF Connect test service */
const NRF_INTENT_ACTION = "no.nordicsemi.android.action.START_TEST";

/** Intent extra key for the test file path */
const NRF_EXTRA_FILE_PATH = "no.nordicsemi.android.test.extra.EXTRA_FILE_PATH";

/** Result of an nRF Connect test execution */
export interface NrfTestResult {
    /** Whether all test operations passed */
    success: boolean;
    /** Raw text content of the result file */
    resultText: string;
    /** Local path where the result file was saved */
    localResultPath: string;
    /** Number of passed operations */
    passedCount: number;
    /** Number of failed operations */
    failedCount: number;
    /** Number of warning operations */
    warningCount: number;
}

/**
 * Helper class for executing nRF Connect automated tests via ADB.
 *
 * Flow:
 * 1. Push XML test file to Android device
 * 2. Start nRF Connect test service via broadcast intent
 * 3. Poll for result file
 * 4. Pull and parse result file
 *
 * @example
 * ```typescript
 * const nrf = new NrfConnectHelper("C1:33:36:33:4F:76");
 * const result = await nrf.executeAndVerify("ESC-01");
 * expect(result.success).toBe(true);
 * ```
 */
export class NrfConnectHelper {
    private bikeMac: string;
    private resultsDir: string;

    /**
     * @param bikeMac - BLE MAC address of the target device
     * @param resultsDir - Local directory for storing pulled result files
     */
    constructor(bikeMac: string, resultsDir?: string) {
        this.bikeMac = bikeMac;
        this.resultsDir =
            resultsDir || join(process.cwd(), "results", "nrf-connect");

        // Ensure results directory exists
        if (!existsSync(this.resultsDir)) {
            mkdirSync(this.resultsDir, { recursive: true });
        }
    }

    /**
     * Execute an ADB command and return stdout.
     * @param command - ADB command to execute
     * @param ignoreErrors - Whether to ignore command errors
     * @returns stdout output
     */
    private adb(command: string, ignoreErrors = false): string {
        try {
            const result = execSync(`adb ${command}`, {
                encoding: "utf-8",
                timeout: 30_000,
            });
            return result.trim();
        } catch (error) {
            if (ignoreErrors) {
                return "";
            }
            throw error;
        }
    }

    /**
     * Remove old result file from the Android device.
     * @param testName - Test name (e.g., "ESC-01")
     */
    private removeOldResult(testName: string): void {
        const resultFile = `${testName}_result.txt`;
        this.adb(
            `shell rm "${NRF_DEVICE_PATH}/${resultFile}"`,
            true, // ignore if file doesn't exist
        );
        console.log(`[nRF Connect] Removed old result file: ${resultFile}`);
    }

    /**
     * Push the XML test file to the Android device.
     * @param testName - Test name matching the XML filename (e.g., "ESC-01")
     */
    pushTestFile(testName: string): void {
        const localPath = join(process.cwd(), "resources", `${testName}.xml`);

        if (!existsSync(localPath)) {
            throw new Error(
                `Test file not found: ${localPath}. ` +
                    `Ensure resources/${testName}.xml exists.`,
            );
        }

        const output = this.adb(
            `push "${localPath}" "${NRF_DEVICE_PATH}/${testName}.xml"`,
        );
        console.log(`[nRF Connect] Pushed test file: ${output}`);
    }

    /**
     * Start the nRF Connect test service via ADB foreground service intent.
     * @param testName - Test name matching the XML filename
     */
    triggerTest(testName: string): void {
        const filePath = `${NRF_DEVICE_PATH}/${testName}.xml`;

        const output = this.adb(
            `shell am start-foreground-service ` +
                `-a ${NRF_INTENT_ACTION} ` +
                `-e ${NRF_EXTRA_FILE_PATH} "${filePath}" ` +
                `-e EXTRA_ADDRESS "${this.bikeMac}"`,
        );
        console.log(`[nRF Connect] Test service started: ${output}`);
    }

    /**
     * Poll for the test result file until it appears or timeout.
     * The nRF Connect app creates a {testName}_result.txt file when
     * the test completes.
     *
     * @param testName - Test name
     * @param timeout - Maximum wait time in ms
     * @returns Raw content of the result file
     * @throws Error if timeout exceeded
     */
    async waitForResult(
        testName: string,
        timeout = DEFAULT_TIMEOUT_MS,
    ): Promise<string> {
        const resultFileName = `${testName}_result.txt`;
        const remoteResultPath = `${NRF_DEVICE_PATH}/${resultFileName}`;
        const localResultPath = join(this.resultsDir, resultFileName);
        const startTime = Date.now();

        console.log(
            `[nRF Connect] Waiting for result file: ${resultFileName} (timeout: ${timeout}ms)`,
        );

        while (Date.now() - startTime < timeout) {
            try {
                // Try to pull the result file
                this.adb(`pull "${remoteResultPath}" "${localResultPath}"`);

                if (existsSync(localResultPath)) {
                    const content = readFileSync(localResultPath, "utf-8");
                    if (content.length > 0) {
                        const elapsed = Date.now() - startTime;
                        console.log(
                            `[nRF Connect] Result file retrieved after ${elapsed}ms`,
                        );
                        return content;
                    }
                }
            } catch {
                // File not ready yet — this is expected during test execution
            }

            // Wait before next poll
            await new Promise((resolve) =>
                setTimeout(resolve, POLL_INTERVAL_MS),
            );
        }

        throw new Error(
            `[nRF Connect] Test "${testName}" timed out after ${timeout}ms. ` +
                `No result file found at ${remoteResultPath}`,
        );
    }

    /**
     * Parse the nRF Connect result text to determine pass/fail status.
     *
     * The nRF Connect result file uses these patterns:
     * - "...OK" at end of line = operation passed
     * - Standalone "OK" (trimmed) = assertion passed
     * - "FAIL:" or "FAIL" = operation/assertion failed
     * - "WARNING" = warning (non-fatal)
     *
     * Example output:
     * ```
     *    Connect to spinning bike...OK
     *    |- Write TURN ON WIFI command...OK
     *    OK
     *    FAIL:
     *      - Notification not received
     * ```
     *
     * @param resultText - Raw result file content
     * @param localResultPath - Path where the result file was saved
     * @returns Parsed test result
     */
    parseResult(resultText: string, localResultPath: string): NrfTestResult {
        const lines = resultText.split("\n");

        let passedCount = 0;
        let failedCount = 0;
        let warningCount = 0;

        for (const line of lines) {
            const trimmed = line.trim();

            // Match lines ending with "...OK" (operation results)
            // or standalone "OK" (assertion results)
            if (trimmed.endsWith("...OK") || trimmed === "OK") {
                passedCount++;
            }
            // Match "FAIL:" or "FAIL" lines (but not sub-detail lines like "- Notification not received")
            else if (trimmed === "FAIL:" || trimmed === "FAIL") {
                failedCount++;
            }
            // Match WARNING lines
            else if (trimmed.includes("WARNING")) {
                warningCount++;
            }
        }

        const success = failedCount === 0;

        return {
            success,
            resultText,
            localResultPath,
            passedCount,
            failedCount,
            warningCount,
        };
    }

    /**
     * Full test execution orchestration:
     * 1. Remove old result files
     * 2. Push XML test file to device
     * 3. Trigger nRF Connect test service
     * 4. Wait for result file
     * 5. Pull and parse results
     *
     * @param testName - Test name (e.g., "ESC-01")
     * @param timeout - Maximum wait time for test completion
     * @returns Parsed test result
     */
    async executeAndVerify(
        testName: string,
        timeout = DEFAULT_TIMEOUT_MS,
    ): Promise<NrfTestResult> {
        console.log(
            `[nRF Connect] Starting test: ${testName} (device: ${this.bikeMac})`,
        );

        // Step 1: Clean up old results
        this.removeOldResult(testName);

        // Step 2: Push test file to device
        this.pushTestFile(testName);

        // Step 3: Trigger the test
        this.triggerTest(testName);

        // Step 4: Wait for result
        const resultText = await this.waitForResult(testName, timeout);

        // Step 5: Parse result
        const localResultPath = join(this.resultsDir, `${testName}_result.txt`);
        const result = this.parseResult(resultText, localResultPath);

        // Step 6: Attach results to Allure report
        try {
            allure.addAttachment(
                `nRF Connect Result - ${testName}`,
                result.resultText,
                "text/plain",
            );

            const xmlPath = join(process.cwd(), "resources", `${testName}.xml`);
            if (existsSync(xmlPath)) {
                const xmlContent = readFileSync(xmlPath, "utf-8");
                allure.addAttachment(
                    `nRF Connect Test Script - ${testName}.xml`,
                    xmlContent,
                    "application/xml",
                );
            }
        } catch {
            // Allure reporter may not be available in all contexts
            console.log(
                `[nRF Connect] Warning: Could not attach results to Allure`,
            );
        }

        // Step 7: Log summary
        console.log(
            `[nRF Connect] Test ${testName} completed: ` +
                `${result.success ? "PASSED" : "FAILED"} ` +
                `(${result.passedCount} passed, ${result.failedCount} failed, ${result.warningCount} warnings)`,
        );

        return result;
    }
}
