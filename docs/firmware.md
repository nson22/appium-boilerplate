# Firmware validation for fixes for ESP-WROOM AT Command Stability & Ziyou LogStorage Protocol

## Objective

Validate the recent MCU firmware updates applied to the **Bike ZU 150/250 G2**. The testing must confirm that the root causes of the **ESP-WROOM-N2 Wi-Fi** module crashes (_AT command spamming, missing timeouts, stream mixing_) have been resolved. Additionally, validate that the core BLE Fitness Machine Service (_FTMS_) and the Ziyou Wi-Fi LogStorage data transmission comply with the Ziyou Communication Protocol V1.7.2.

Previous firmware versions exhibited consistent failure patterns in the Wi-Fi module (**Wroom-02, AT 1.7.3.0 / SDK 3.0.3**), leading to TCP/HTTP session drops and modem resets. This was caused by the MCU ignoring busy p... responses, lacking timeouts, and mixing Bluetooth debug data into the AT command UART stream. Fixes have been implemented in the MCU state machine to handle these sequences synchronously.

## Test Setup

1. Smartphone with Android OS
2. [Download nRF Connect app from Google Play](https://play.google.com/store/apps/details?id=no.nordicsemi.android.mcp&pcampaignid=web_share)
   ![nRF Connect](/docs/images/nrf.png)
3. Open nRF Connect
4. Scan equipment
   ![Scan](/docs/images/scan.png)
5. Select equipment and connect
   ![Connect](/docs/images/equipement.png)

## LogStorage

1. Send command to LogStorage service
   1.1 Select `0xFE020000` service and active the notification
   ![LogStorage](/docs/images/0xFE020000.png)
   1.2 Select `0xFE020001` command
   ![LogStorage command](/docs/images/0xFE020001.png)
   1.3 Send `TURN ON WIFI` and send to the equipament
   ![LogStorage write command turn on](/docs/images/turnonwifi.png)
   1.4 Response command response
   ![LogStorage response command turn on](/docs/images/response.png)
   1.4.1 For a better understand for the response the service can be set to display as `UTF-8`
   ![LogStorage response command turn on edit](/docs/images/edit.png)
   1.4.2 Response edit to show as `UTF-8`
   ![LogStorage write command turn on edit utf-8](/docs/images/editutf8.png)

## FTMS Protocol

This shows how the FTMS protocol can be tested with the nRF Connect, in this example the test is to start the equipemnt

1. Send command to FTMS service
   1.1 Select `0x1826` service and active the notification
   ![LogStorage](/docs/images/ftms.png)
   1.2 Select `0x2AD9` command
   ![LogStorage command](/docs/images/ftmssend.png)
   1.3 Send `0x00` and wait for the success response
   ![LogStorage write command turn on](/docs/images/0x00.png)
   1.4 Send `0x07 `and wait for the success response the expected outcome shuold start the equipment
   ![LogStorage write command turn on](/docs/images/0x07.png)
   1.5 Send `0x07 `and wait for the success response the expected outcome shuold start the equipment
   ![LogStorage write command turn on](/docs/images/indoor.png)

---

## Test Cases List

| Tag  | Description                         |
| ---- | ----------------------------------- |
| Pass | Expected outcome result is success  |
| Fail | Expected outcome result has failure |
| NA   | Not applied                         |

### Escape Character Logic & Parsing

| Test ID | SSID / Password                         | Expected Outcome                                                                  | Result |
| ------- | --------------------------------------- | --------------------------------------------------------------------------------- | ------ |
| ESC-01  | `home\\net` e `pass\\word`              | Connects to SSID `home\net` using password `pass\word`.                           | Fail   |
| ESC-02  | `my\"wifi\"` e `\"secret\"`             | Connects to SSID `my"wifi"` using password `"secret"`.                            | Fail   |
| ESC-03  | `\\\\\"\"` e `a\\\\\\b`                 | Connects to SSID `\\""` using password `a\\b`.                                    | Fail   |
| ESC-04  | `\\Start` e `\\password`                | Connects to SSID `\Start` using password `\pass`.                                 | Fail   |
| ESC-05  | `End\\` e `password\\`                  | Connects to SSID `End\` using password `password\`.                               | Fail   |
| ESC-06  | `home\net` e `pass\word`                | Device handles gracefully (safely rejects or treats as literal without crashing). | Fail   |
| ESC-07  | `my"wifi` e `pass"word`                 | Device handles gracefully without buffer overflow or crash.                       | Fail   |
| ESC-08  | `my\,wifi` e `pass\,word`               | Connects to SSID `my\,wifi` using password `pass\,word`.                          | Fail   |
| ESC-09  | `KitNet Vila Abadia 2.4` e `937268554K` | Connects to SSID `KitNet Vila Abadia 2.4` using password `937268554K`             | Fail   |

---

### US-ASCII Character Set Boundaries

| Teste  | SSID / Password                      | Expected Outcome      | Result |
| ------ | ------------------------------------ | --------------------- | ------ |
| ASC-01 | `MyHomeWifi123` e `Password123`      | OK / Connects.        | Pass   |
| ASC-02 | `!@#$-^&*()_+` e `[]:;<>.?/~`        | OK / Connects.        | Pass   |
| ASC-03 | `Home Network 5G` e `My Secret Pass` | Fail / Connects.      | Pass   |
| ASC-04 | `Café_Network` e `Pässwörd`          | Fail / Rejects input; | Pass   |
| ASC-05 | `Home 🏠` e `Pass🔒`                 | Fail / Rejects input; | Pass   |

---

### Length Boundaries (IEEE 802.11 Standards)

| Teste  | SSID / Password                                                                     | Expected Outcome                                          | Result |
| ------ | ----------------------------------------------------------------------------------- | --------------------------------------------------------- | ------ |
| LEN-01 | `A` e `12345678`                                                                    | OK / Connects.                                            | Pass   |
| LEN-02 | `A1234567890123456789012345678901` e `StandardPass`                                 | OK / Connects.                                            | Pass   |
| LEN-02 | `A12345678901234567890123456789012` e `StandardPass`                                | Fail / Rejects input.                                     | Pass   |
| LEN-03 | `NormalSSID` e `1234567`                                                            | Fail / Rejects input (WPA2 strictly requires >= 8 chars). | Pass   |
| LEN-04 | `NormalSSID` e `A12345678901234567890123456789012345678901234567890123456789012`    | Fail / Rejects input.                                     | Pass   |
| LEN-05 | `NormalSSID` e `A1234567890123456789012345678901234567890123456789012345678901\\\"` | Fail / Parses the \\ and \" down to 63 total characters   | Pass   |
| LEN-06 | `NormalSSID` e `A123456789012345678901234567890123456789012345678901234567890123`   | Fail / Rejects input;                                     | Pass   |

---

### Network Security Types

| Teste  | SSID / Password                    | Expected Outcome     | Result |
| ------ | ---------------------------------- | -------------------- | ------ |
| SEC-01 | `Public_Wifi` e ``                 | OK / Connects        | Pass   |
| SEC-02 | `WPA2_Network` e `SecurePass123`   | OK / Connects        | Pass   |
| SEC-03 | `WPA3_Network` e `HighlySecure123` | Fail / Rejects input | Pass   |
| SEC-04 | `Mixed_Network` e `TransitionPass` | Fail / Rejects input | Pass   |

---

### Connectivity & Operational Edge Cases

| Teste  | SSID / Password                    | Expected Outcome                                         | Result |
| ------ | ---------------------------------- | -------------------------------------------------------- | ------ |
| OPS-01 | `Real_Network` e `WrongPassword`   | FAIL / Times out, returns "Authentication Failed" state. | Pass   |
| OPS-02 | `Hidden_Network` e `HiddenPass123` | OK / Connects successfully when manually specified.      | Pass   |
| OPS-03 | `Far_Network` e `FarPass123`       | OK / Times out gracefully, returns "Network not found".  | NA     |

---

### Scan Control & Throttling

| Teste  | Actions                                                                    | Expected Outcome                                                                                          | Result |
| ------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------ |
| SCN-01 | Send SCAN WIFI to Characteristic `FE020001`. Do not send further commands. | AP list is sent over BLE Char FE020002. Scanning halts completely; no further AT+CWLAP commands are sent. | Pass   |
| SCN-02 | Send SCAN WIFI to Char `FE020001` 5 times rapidly within 2 seconds.        | ESP does not return busy p.... MCU waits for the first scan's OK before allowing another scan.            | Pass   |
| SCN-03 | Send SCAN WIFI. Once list starts populating, immediately send SSID & PWD.  | Continuous scanning ceases immediately. UART shows no AT+CWLAP commands once credentials are submitted.   | Pass   |

---

### Command Sequencing & Validation

| Teste  | Actions                                                                                                   | Expected Outcome                                                                                                     | Result |
| ------ | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------ |
| SEQ-01 | Send valid SSID and Password to Char `FE020001`.                                                          | MCU does not send any subsequent AT commands until ESP responds with **WIFI CONNECTED**,**WIFI GOT IP**, and **OK**. | Pass   |
| SEQ-02 | Send invalid/malformed command structure (if possible to inject) or force an **ERROR** response from ESP. | MCU parses the **ERROR**, logs it, and safely aborts the current routine without crashing or hanging.                | Pass   |

---

### Timeouts, Recovery, & Disconnect Handling

| Teste  | Actions                                                                           | Expected Outcome                                                                                                                               | Result |
| ------ | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| REC-01 | Send valid SSID, but power off the target router immediately so connection hangs. | MCU implements a 30s timeout. Upon timeout, MCU sends **FAIL** to BLE and safely resets its state machine.                                     | Pass   |
| REC-02 | Physically reset the **ESP-WROOM-N2** module (pull EN pin low temporarily).       | MCU detects the reset (by parsing ready or tracking missing heartbeats), executes post-crash recovery (AT+CWMODE=1, etc.), and restores state. | NA     |
| REC-03 | Connect device successfully. Then, turn off the target router.                    | MCU captures the event, updates Char `FE020003` status to `0`, and initiates an automated, rate-limited reconnection loop.                     | Pass   |

---

### BLE FTMS & Time Sync Validation

| Teste  | Actions                                                                   | Expected Outcome                                                                                                                                | Result |
| ------ | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| BLE-01 | Scan for BLE devices using a tool like nRF Connect.                       | Device advertises with the correct naming convention (e.g., `BIKZU150 XXXXXX` for bikes or `TRMZU150 XXXXXX` for treadmills).                   | Pass   |
| BLE-02 | Connect to the FTMS Service (`0x1826`). Start a workout on the equipment. | The Indoor Bike Data or Treadmill Data characteristic streams real-time metrics (speed, distance, power) matching the physical console display. | Pass   |
| BLE-03 | Connect to the panel and broadcast Current Time Service (CTS) data.       | The console syncs its internal date/time with the connected smart device's time. This ensures correct timestamps for Wi-Fi logs.                | Pass   |

---

### Wi-Fi LogStorage Data Transmission

| Teste  | Actions                                                                                | Expected Outcome                                                                                                                                                                     | Result |
| ------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| WIF-01 | Ensure Wi-Fi is connected. Start a workout and monitor network traffic for 30 seconds. | The panel transmits exercise data to the backend at an interval of exactly every 10 seconds.                                                                                         | Pass   |
| WIF-02 | Intercept the outgoing HTTP request during a workout.                                  | Request is a PUT to [https://embedded.club.ziyou.com.br/connectivity/v1/logstorage](https://embedded.club.ziyou.com.br/connectivity/v1/logstorage). Header contains x-serial-number. | Pass   |
| WIF-03 | Perform a workout on a Bike device and decrypt the payload.                            | Decrypted payload contains `dt` (Date/Time), `dist` (Distance), and `pow` (Average Power).                                                                                           | Pass   |
| WIF-04 | Perform a workout on a Treadmill device and decrypt the payload.                       | Decrypted payload contains `dt` (Date/Time), `dist` (Distance), and `sp` (Average Speed).                                                                                            | Pass   |
| WIF-05 | Ride/Run at a variable pace for 10 seconds. Note the exact physical metrics.           | The transmitted data represents the mathematical average of the sensor data for those 10 seconds (e.g., using cumulative moving average).                                            | Pass   |
| WIF-06 | Capture the raw JSON request body sent over Wi-Fi.                                     | The `data` field contains a customized hex string (e.g., `0xFB` `0xA2`...) rather than raw plaintext.                                                                                | Pass   |
| WIF-07 | Perform a 60+ minute workout and validate it's stability and data.                     | All `data` filed should be transmitted overt the service without error                                                                                                               | Pass   |

---

### Offline Storage & Recovery

| Teste  | Actions                                                                        | Expected Outcome                                                                                                | Result |
| ------ | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | ------ |
| OFF-01 | Disconnect the router from the internet. Perform a 1-minute workout.           | The panel detects the lack of connection and stores the 10-second data points locally on the log storage board. | NA     |
| OFF-02 | Restore the internet connection to the router after accumulating offline data. | As soon as the connection is reestablished, the panel sends multiple requests to upload the stored backlog.     | NA     |
