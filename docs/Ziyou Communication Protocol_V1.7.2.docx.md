

| Document | Version | Date | Remark | By |
| :---: | :---: | :---: | :---- | :---- |
| Ziyou Communication Protocol | V1.0 | 2023/06/02 | First version release |  |
| Ziyou Communication Protocol | V1.1 | 2023/06/16 | Changes Suggestions |  |
| Ziyou Communication Protocol | V1.2 | 2023/06/23 | Added WiFi Request schema |  |
| Ziyou Communication Protocol | V1.3 | 2023/06/28 | Add Equipment ID, Data to Ziyou back is 10 sec instead of 5 sec. Define bike and treadmill data to to sned over WIFI. | Austin |
| ZiYou Communication Protocol  | V1. 4 | 2023/06/28 | Added speed parameter in wifi request body | Rafael |
| ZiYou Communication Protocol  | V1.4.1 | 2023/06/29 | [WIFI configuration](#3.-configure-wifi) | Austin |
| ZiYou Communication Protocol  | V1.4.2 | 2023/06/29 | Changed token parameter to Serial Number | Rafael |
| ZiYou Communication Protocol  | V1.5.0 | 2023/07/27 | [Add encryption instructions](#logstorage-wifi-protocol-schema) | Philips |
| ZiYou Communication Protocol  | V.1.6.0 | 2023/08/04 | Added new HTTP backend with decryption | Rafael |
| ZiYou Communication Protocol  | V.1.6.1 | 2023/09/26 | [Add CTS test example](https://docs.google.com/document/d/1G4TIFV8lTRdO2lHZ1lKQFMKTKa9A_0TpDVyKSK2TiyI/edit?usp=drive_link) , Bike increases the transmission of AVG Speed  | Philips |
| ZiYou Communication Protocol  | V1.7.0 | 2025/03/06 | [BLE transmission specifies WIFI connection command BLE](#logstorage-bluetooth-device-profile) 傳輸指定 WIFI 連線指令  | Philips |
| ZiYou Communication Protocol | V1.7.1 | 2025/03/10 | [BLE Wi-Fi Connection Spec Change Proposal](#logstorage-bluetooth-device-profile) 匹配 AT 指令集语法以避免问题 | Rafael |
| ZiYou Communication Protocol | V1.7.2 | 2025/03/12 | Changed service and characteristics UUID from FE01 to FE02, to easily identify the different protocols. | Rafael |

**[1\. LogStorage Bluetooth Device Profile	2](#logstorage-bluetooth-device-profile)**

[**2\. LogStorage WiFi Protocol Schema	4**](#logstorage-wifi-protocol-schema)

[**3\. Configure  WIFI	11**](#3.-configure-wifi)

[3.2 WIFI connecting to SSID Reference	11](#3.2-wifi-connecting-to-ssid-reference)

[**4\. Development Testing Flow	12**](#4.-development-testing-flow)

[4.1. Login To Get Access token	13](#4.1.-login-to-get-access-token)

[4.2. Register Equipment with user	15](#4.2.-register-equipment-with-user)

[4.3. See workout history	15](#4.3.-see-workout-history)

1. # **LogStorage Bluetooth Device Profile** {#logstorage-bluetooth-device-profile}

You generally do not need to handle checksums in Bluetooth Low Energy (BLE) communication at the application level. The BLE protocol itself has built-in mechanisms for error checking at the lower layers of the communication stack.  
All Text Data is sent using a byte array, representing ASCII text.

**1.1. BLE Advertisement name**  
	Bike:BIKZU150 XXXXXX, BIKZU250 XXXXXX  
	Treadmill:TRMZU150 XXXXXX  
*XXXX=Serial number from 000001\~999999. The whole SN includes the starter for example BIKZU150.*

**1.2. Advertisement Service:** LogStorage Device Information Service

* UUID: FE020000-0000-1000-8000-00805F9B34FB

**1.2.1. Characteristics:**

* Characteristic 1:  
  * UUID: FE020001-0000-1000-8000-00805F9B34FB  
  * Properties: WRITE  
  * Description: Turn the WIFI Chipset ON  
    * Example : 54 55 52 4e 20 4f 4e 20 57 49 46 49 0a=\> TURN ON WIFI  
        
  * Description: SCAN WIFI AP (Send "AT+CWLAP" to the WIFI module under BLE, and the WIFI module will scan nearby 2.4G routers  
    BLE下”AT+CWLAP” 給WIFI模組 , WIFI 模組SCAN  附近2.4G 路由器)  
    * Example : 53 43 41 4e 20 57 49 46 49 0a=\>SCAN WIFI  
        
        
  * Description: Specify AP name & password, WIFI module connects according to the specified. (Under BLE, "AT+CWJAP\_DEF= "SSID" , "PASSWORD" to the WIFI module  
    指定AP 名稱 & 密碼 , WIFI 模組依照指定連線  BLE 下  "AT+CWJAP\_DEF= "SSID" , "PASSWORD"給WIFI模組)。  
    * Format: \<ssid\>,\<pwd\>~~\[,\<bssid\>\]~~  
      \<ssid\>: string, AP’s SSID \<pwd\>: string, MAX: 64 bytes ASCII ~~\[\<bssid\>\]: string, AP’s bssid(MAC addr), for several APs may have the same SSID~~   
    * Examples: 

    * SSID:12345 and Password:56987 \=\> APP Sends "12345","56987"  
    * 22 31 32 33 34 35 22 2C 22 35 36 39 38 37 22 0a=\> "12345","56987"

    * SSID:ab\\, c and Password:0123456789"\\ \=\> APP Sends "ab\\\\\\, c", "0123456789\\"\\\\"  
    * 22 61 62 5C 5C 5C 2C 20 63 22 2C 20 22 30 31 32 33 34 35 36 37 38 39 5C 22 5C 5C 22 0a=\> "ab\\\\\\, c", "0123456789\\"\\\\"

    * ~~SSID:abc and Password:0123456789 and Several APs with SSID abc \=\> APP Sends "abc", "0123456789", "ca:d7:19:d8:a6:44"~~  
    * ~~22 61 62 63 22 2C 20 22 30 31 32 33 34 35 36 37 38 39 22 2C 20 22 63 61 3A 64 37 3A 31 39 3A 64 38 3A 61 36 3A 34 34 22 0a\> "abc", "0123456789", "ca:d7:19:d8:a6:44"~~

    * SSID:abc and Password Blank \=\> "abc",""   
    * 22 61 62 63 22 2C 22 22 0a \=\> "abc",""

* Characteristic 2:  
  * UUID: FE020002-0000-1000-8000-00805F9B34FB  
  * Properties: NOTIFY  
  * Description: When the WIFI Chipset turns on, the console will advise the app.  
    * Example : 57 49 46 49 20 4f 4e 0a=\> WIFI ON  
        
  * Description: Return AP list (transmit each name once) to APP (WIFI module SCAN valid list)  
  * 回給 APP AP 清單(每一個名稱傳一次)給APP (WIFI 模組SCAN有效清單)  
  * Format:(\<ecn\>,\<ssid\>,\<rssi\>,\<mac\>~~)~~  
    * Example

		**LIST:**  
		(3,"Moto",-42,"00-B0-D0-63-C2-26")  
		(4,"PRANJAL",-95,"00:1B:44:11:3A:B7")  
		OK  
		**BLE Transfer:**  
		28 33 2C 22 4D 6F 74 6F 22 2C 2D 34 32 2C 22 30 30 2D 42 30 2D 44 30 2D 36 33 2D 43 32 2D 32 36 22 29 0a  
		28 34 2C 22 50 52 41 4E 4A 41 4C 22 2C 2D 39 35 2C 22 30 30 3A 31 42 3A 34 34 3A 31 31 3A 33 41 3A 42 37 22 29 0a  
 		4F 4B 0a

* Description: Return WiFi AP Connection *(AT+CWJAP\_DEF)* Response to APP  
  * Example:  
    * Connection Success  
      * 4F 4B 0a=\> OK *(After this response, APP will expect the Equipment to Reboot)*   
    * Connection Error \- Generic   
      * 46 41 49 4C 0a=\> FAIL

                **WIFI designated connection process WIFI 指定連接流程:**  
                                                             
		Step 1\. Scan WIFI in APP and send it to CONSOLE, CONSOLE returns the valid list of WIFI module scan to APP.  
步驟1. APP 下SCAN WIFI 給CONSOLE , CONSOLE回WIFI 模組SCAN有效清單 給APP  。  
		Step 2\. Assign SSID and PASSWORD to CONSOLE in APP.  
步驟2. APP 下指定SSID & PASSWORD 給CONSOLE 。  
Step 3\. CONSOLE Returns the AP Connection attempt result to APP.  
步骤 3：CONSOLE 将 AP 连接尝试结果返回给 APP。

* Characteristic 3 :  
  * UUID: FE020003-0000-1000-8000-00805F9B34FB  
  * Properties: READ  
  * Description: LogStorage Wifi Connection Status  
  * This will inform the application if the LogStorage is already connected to a WiFi SSID  
  * DATA: 0 Not Connected. 1 Connected.  
* Characteristic 4:  
  * UUID: FE020004-0000-1000-8000-00805F9B34FB  
  * Properties:READ  
  * Description: Console Firmware Version  
  * DATA:XX.XX.XX(XX.XX  (BIKZU: 6B.00, TRMZU:6B.01) XX (VER : 01\~09\~0A\~FF)

    Ex.BIKZU=6B.00  VER \=01 \=\>0x36 0x42 0x2E 0x30 0x30 0x2E 0x30 0x31

    

1.4 CTS\_BLE Time Service

The console with log storage will sync time with [BLE CTS](https://www.bluetooth.com/specifications/specs/current-time-service-1-1/). App needs to provide CTS available for the console to get the connected smart devices’ time and date. Please make sure Ziyou configures our firmware to use. 

    [CTS Use NRFCONNECT APP to test SOP](https://docs.google.com/document/d/1G4TIFV8lTRdO2lHZ1lKQFMKTKa9A_0TpDVyKSK2TiyI/edit?usp=drive_link)

Send the CTS data every time that we detect that the log storage is wrong.

2. # **LogStorage WiFi Protocol Schema** {#logstorage-wifi-protocol-schema}

**2.1. Description**

Upon the Log Storage possessing an active WiFi and internet connection, it should transmit the exercise data, by the WiFi internet connection, to the ZiYou Backend server, when the equipment is in use.  
The data will be transmitted at an interval of every **10** seconds, that is, the transmitted data should be the average of the data from the sensors **for those 10 seconds.** There is no restriction, from the product side, on how many data points in that interval the Log Storage will use to calculate the average data. Techniques like cumulative moving average (CMA) can be used to remove the storage size restriction while calculating the data to be sent.  
When the Log Storage does not possess an active Wifi or internet connection, workout sessions will be stored with start time\&date, average power, distance and token for bikes as well as start time\&date, average speed, distance and token for the treadmills to the log storage board. That stored exercise data shall be transmitted as soon as the connection is reestablished. If the storage is full, Log Storage should start clearing the oldest data to be able to save the newest incoming (First in First Out).

Our MCU cannot bear any ready-made encryption, so we can only define our own encryption, the encryption method is as attached "[SI8701 Wifi Encryption](https://docs.google.com/document/u/1/d/1QBxDtAwDnmyUr_b276hcQcm5WHgyjfLCQaCL1PaTymU/edit)".

After that, the transmitted content needs to be encrypted and decrypted

![][image1]

**2.2. Data Included**

Date\&Time: yyyy-MM-ddTHH:mm:ss  
Distance: 0.00\~99.99KM  
Average Power for bike: 0\~999W   
Average Speed for Bike & treadmill: 0\~99.9 KM/H  
~~Token: In Header~~  
~~Serial Number: In Header~~  
Bluetooth Id: In Header

**2.3. Details**

**URL: http://embedded.club.ziyou.com.br/connectivity/api/v1/logstorage**  
**Method: PUT**  
**HEADERS: x-bluetooth-id: \*string (header) required**  
**Request Body:**  
**JSON Format** 

```
{
  "data": Encrypted Data. Example: "0xFB 0xA2 0xE4 0xF4 0xA2 0xBA 0xA0 0xA2 0xB2 0xB0 0xB2 0xB3 0xAD 0xB0 0xB6 0xAD 0xB2 0xB5 0xD4 0xB1 0xB4 0xBA 0xB3 0xB1 0xBA 0xB4 0xB5 0xA2 0xAC 0xA2 0xE4 0xE9 0xF3 0xF4 0xA2 0xBA 0xA0 0xB2 0xB2 0xAE 0xB0 0xB5 0xAC 0xA2 0xF0 0xEF 0xF7 0xA2 0xBA 0xA0 0xB1 0xB7 0xAE 0xB0 0xFD"
}
```

**Curl:**

```
curl -X 'PUT' \
  'http://embedded.club.ziyou.com.br/connectivity/api/v1/logstorage' \
  -H 'accept: application/json' \
  -H 'x-bluetooth-id: BIKZU150-1234' \
  -H 'Content-Type: application/json' \
  -d '{
  "data": "0xFB 0xA2 0xE4 0xF4 0xA2 0xBA 0xA0 0xA2 0xB2 0xB0 0xB2 0xB3 0xAD 0xB0 0xB6 0xAD 0xB2 0xB5 0xD4 0xB1 0xB4 0xBA 0xB3 0xB1 0xBA 0xB4 0xB5 0xA2 0xAC 0xA2 0xE4 0xE9 0xF3 0xF4 0xA2 0xBA 0xA0 0xB2 0xB2 0xAE 0xB0 0xB5 0xAC 0xA2 0xF0 0xEF 0xF7 0xA2 0xBA 0xA0 0xB1 0xB7 0xAE 0xB0 0xFD"
}'
```

**2.3.1 Encryption Implementation And Validation Details**  
An example to test the encryption and decryption method considered by the backend of the application (In Typescript)  
[Playground to test](https://www.typescriptlang.org/play?ssl=24&ssc=29&pln=2&pc=1#code/FAMwrgdgxgLglgewgAgKbQE4E8AOMAUcEOYMAXMgM4wZEDmAlBdbRHcgN7DI-IaowwGFERIwAdJRwAbOAQDk8huIC2AQxz58UABZqMzGvQbIAvAD5O3XjahJqySHLPJd+8W4wBhBABNUAIIEAAwMANzWNjx2EA7oUNh4qL4AamrSYKgu+E4wyAB6yMEAHgAcoeIwCADKRmz4AIwAbMpVAKo4OKjeapSo+OGRUfyCwsjyJfLIANRomLgwyWkZqOI4ar61+gQATAA048FKETYAvsoAVghE+FPHwKfAoJCwiCj+CQv48YmLvgAiahgakMrEYoPoVls9jyACMsItKC4fgtkoDgZIZHJbuMGEMbOIQHBpIsMPh4YszJYKatqNtKAB1OQ6W6TBh4qK8VQackIrIWZDrDB9ACSEAINIOzRMhRK5UGNiGMQcHz83RcEFQAHdkAAVVDFGD-VB2fxk+SkEAAWlK92hsTyYCIMFKAQwGDUWA12uQbWdrvdnt5iIVvBGQneJrVGHEqv8OX9bo9WEGj2AyryaggAFFimoVDJUGlaGpYdJ+eMOAAiXwwKsUKs7YI7ADMVuCTStOwArLqGgAWMgthpkfvdqt7Gtwaj15A7HbiYLdyc4BBa2cNADsi9O8nTMLmnySqXSmWR8zw+CzufzheLcFL5cGyoQ5fE0gQdG+F7+y0yz4PD5fiWU8KyAr4UWPP9UAA2JX1WD8v3AqDQMGYAAHp0L1BBkHLfQUBUBB+GQUsEFIZAYB0LJpCzOgwDUOhUAOKBZCgABrEjYQQAA3LIiGQKsbwLctKCrZAiIEhk9BgeQkQAOW1KtxAwrCAHlKO6LVpyY5BGLyOkMD+ZB4T4VBCO4yENL6VwEBUFR0BgJEs18CiqOQLUiOkFzp2QLAyIwQUaKwOgMDIiBfGUnggA)

```javascript
function encrypt(input: string): string {
	return input.split('').map((char: string) => {
    	const unit = char.charCodeAt(0);
    	const encryptedValue = (unit ^ 0x80).toString(16).toUpperCase();
    	return '0x' + encryptedValue.padStart(2, '0');
	}).join(' ');
}

function decrypt(encryptedData: string): string {
	const bytes = encryptedData.split(' ')
    	.filter(byte => byte.startsWith('0x'))
    	.map(byte => parseInt(byte, 16) ^ 0x80);
    
	const decoder = new TextDecoder('utf-8');
	const uint8Array = new Uint8Array(bytes);
	return decoder.decode(uint8Array);
}

const anExampleVariable = '{"dt": "2023-06-25T14:31:45","dist": 22.05,"pow": 17.0}'
const encryptedValue = encrypt(anExampleVariable);
console.log(encryptedValue);
const decryptedValue = decrypt(encryptedValue);
console.log(decryptedValue);
```

**The decrypted data then passes a validation. We expect the following format for the decrypted data:**

```
{
  "dt": Complete ISO date 'yyyy-MM-ddTHH:mm:ss'. Required,
  "dist": Distance covered, from 0.00 to 9999.99. Required,
  "sp": Average Speed for treadmill, from 0 to 99.9 KM/H. Required if Treadmill,
  "pow": Average power for bike, from 0 to 9999.99. Required if Bike
}
```

**The header also passes a validation. We expect a string that starts with following the following prefixes:**

```
'BIKZU150'
'BIKZU_250'
'BIKZU250'
'ZIYOU CONNECT B'
'TRMZU150'
```

**We only validate the start of the string in the x-bluetooth-id parameter of the header, and if this is OK, if the user has the equipment registered with his account:**

```
validate(value: string) {
	if (!value || value === '') {
  	return false;
	}
	const validEquipmentPrefixes = [
  	'BIKZU150',
  	'BIKZU_250',
  	'BIKZU250',
  	'ZIYOU CONNECT B',
  	'TRMZU150',
	];
	const validEquipmentPrefix = validEquipmentPrefixes.find((prefix) =>
  	value.startsWith(prefix),
	);
	if (!validEquipmentPrefix) {
  	return false;
	}
	return true;
  }
```

**~~URL: [http://apiv2.club.ziyou.com.br/connectivity/v1/logstorage](https://apiv2.club.ziyou.com.br/connectivity/logstorage)~~**  
**~~Method: PUT~~**  
**~~HEADERS: x-serial-number: \*number (header) required~~**  
**~~Request Body:~~**  
**~~JSON Format (ESP8266 JSON Parsing Library Suggestion: [https://arduinojson.org/](https://arduinojson.org/) )~~**

```
{
  "dt": Complete ISO date 'yyyy-MM-ddTHH:mm:ss'. Required,
  "sp": Average Speed for treadmill, from 0 to 99.9 KM/H. Required if Treadmill,
  "dist": Distance covered, from 0.00 to 9999.99. Required,
  "pow": Average power for bike, from 0 to 9999.99. Required if Bike
}
```

**~~2.4. Examples~~**

**~~URL:~~** ~~https://apiv2.club.ziyou.com.br/connectivity/v1/logstorage~~  
**~~Method: PUT~~**  
**~~Headers:~~** 

```
x-serial-number: 123456
Content-Type: application/json
accept: application/json
```

**~~Body:=\> Bike~~**

```
{
  "dt": "2023-06-25T14:30:45",
  "dist": 45.23,
  "pow": 55
}
```

**~~Body 2:=\> Treadmill~~**

```
{
  "dt": "2023-06-25T14:30:45",
  "dist": 45.23,
  "sp": 10.05
}
```

**~~Curl:~~**

```
curl -X 'PUT' \
  'https://apiv2.club.ziyou.com.br/connectivity/v1/logstorage' \
  -H 'accept: application/json' \
  -H 'x-serial-number:123456' \
  -H 'Content-Type: application/json' \
  -d '{
  "dt": "2023-06-25T14:30:45",
  "dist": 12.05,
  "pow": 15
}'
```

**No Wifi:**  
Store data points (as much as log storage can). When wifi is available again, send multiple requests with the data stored (just like when wifi is connected)  
‘’’

# **3\. Configure  WIFI** {#3.-configure-wifi}

Above is a flow how the WIFI will be guided to the target SSID. The user does not need to connect to the WIFI bike via WIFI connection. Instead the App will actively locate the WIFI bike and have it connect to the SSID to join the WLAN. Be noted, the smart phone and WIFI bike bike must be connected to the same SSID. You can not use cellular to have the WIFI bike to join the target SSID. THis is the only limit.

## **3.2 WIFI connecting to SSID Reference** {#3.2-wifi-connecting-to-ssid-reference}

[https://www.espressif.com/zh-hans/support/download/sdks-demos?keys=\&field\_type\_tid%5B%5D=14](https://www.espressif.com/zh-hans/support/download/sdks-demos?keys=&field_type_tid%5B%5D=14)  
[https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/provisioning/wifi\_provisioning.html](https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/provisioning/wifi_provisioning.html)

# **4\. Development Testing Flow** {#4.-development-testing-flow}

This is the flow needed to test if the data is being received in production for the LogStorage:

* User will login in the app and get the access token  
* In pairing process, app will register the equipment bluetooth id with the user  
  * After that, backend will accept data sent by the logstorage  
* User can see the exercise history in the app

**WARNING: The workout functionality is still not live in production, so workout data may be cleared from time to time**

## **4.1. Login To Get Access token** {#4.1.-login-to-get-access-token}

To make requests 4.2 and 4.3, you need to be logged in. The user making the request is identified by the Bearer token (access token) in the Authorization header  
**URL: https://apiv2.club.ziyou.com.br/user/api/v1/auth**  
**Method: POST**  
**Request Body:**  
**JSON Request Format**

```
{
  "email": User email. Required,
  "password": User password. Required,
  "deviceType": Device Type. You can use 'android' for testing.
}
```

**Temporary Test Account**

```
{
	"email":"rafael.bariccatti@objectedge.com",
	"password":"logstorage@test123",
	"deviceType":"android"
}
email: info@iconsoleplus.com
password: iconsole123

email: soho@chang-yow.com.tw
password: iconsole123

email: cy180605@gmail.com
password: iconsole123

email: boqun168@gmail.com
password: iconsole123

email: ictest0417@gmail.com
password: iconsole123

email: ictest0418@gmail.com
password: iconsole123
```

**JSON Success Response Format Example**

```
{
	"error": false,
	"statusCode": 200,
	"status": "success",
	"message": "Logado com sucesso",
	"response": {
    	"accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2NGM3MjdiODdiNTA4MTYxNThhOWQ5MTgiLCJpc3MiOiJ6aXlvdV9jbHViIiwiaWF0IjoxNjkwNzczNDMyODI2LCJyb2wiOiJ1IiwiemlkIjoxMzQyOCwiZXhwIjoxNjkwNzczNTE5MjI2LCJqdGkiOiIwMUg2TVo2QUZWOTNTNU0wRzVZWDFYNjhUNCJ9.zP7QUIE5QqGOerZN48pxeJgsFkNBHzQTpRdiv5rzlBk",
    	"refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2NGM3MjdiODdiNTA4MTYxNThhOWQ5MTgiLCJpc3MiOiJ6aXlvdV9jbHViIiwiaWF0IjoxNjkwNzczNDMyODI2LCJyb2wiOiJ1IiwiemlkIjoxMzQyOCwiZXhwIjoxNjkwNzc4NjE2ODI2LCJqdGkiOiIwMUg2TVo2QUZaMjg5WFFXNUo4NFBHOTVDWiJ9.mZClB_PJt0E0UZGD0uAX8KmzQd3U5exx5xfQBkhjDyo",
    	"user": {
        	"ziyouId": 123123123,
        	"userName": "UrsinhoJovial#7033",
        	"firstName": "Test",
        	"lastName": "Test User",
        	"email": "testuser@email.com",
        	"phoneNumber": "19988042273",
        	"dateOfBirth": "1997-11-15T00:00:00.000Z",
        	"gender": 1,
        	"isActive": true,
        	"isArchived": false,
        	"_id": "64c727b87b50816158a9d918",
        	"createdAt": "2023-07-31T03:17:12.817Z",
        	"updatedAt": "2023-07-31T03:17:12.817Z",
        	"__v": 0
    	}
	}
}
```

## **4.2. Register Equipment with user** {#4.2.-register-equipment-with-user}

After the completion of this step, the equipment is registered with the account, and the log storage data is accepted by the backend.   
You only need to do this once. If you want to change the account associated with the Log Storage, then hit the endpoint again with the other account Bearer token  
**URL: https://apiv2.club.ziyou.com.br/connectivity/api/v1/equipment/user/:bluetoothId**  
**Method: PUT**  
**Headers: Authorization: Bearer :accessToken**  
**No Body Needed**

**Curl Example:**

```
curl -X 'PUT' \
  'https://apiv2.club.ziyou.com.br/connectivity/api/v1/equipment/user/BIKZU150-1234 \
  -H 'accept: application/json' \
  -H 'Authorization:Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2NGM3MjdiODdiNTA4MTYxNThhOWQ5MTgiLCJpc3MiOiJ6aXlvdV9jbHViIiwiaWF0IjoxNjkwNzczNDMyODI2LCJyb2wiOiJ1IiwiemlkIjoxMzQyOCwiZXhwIjoxNjkwNzczNTE5MjI2LCJqdGkiOiIwMUg2TVo2QUZWOTNTNU0wRzVZWDFYNjhUNCJ9.zP7QUIE5QqGOerZN48pxeJgsFkNBHzQTpRdiv5rzlBk'
```

**JSON Success Response Format Example**

```
{
	"error": false,
	"statusCode": 201,
	"status": "success",
	"message": "The equipment has been successfully registered."
}
```

## **4.3. See workout history** {#4.3.-see-workout-history}

You can see the all the data that was correctly received by the backend using this endpoint  
**URL: https://apiv2.club.ziyou.com.br/connectivity/api/v1/workout/:yyyymm**  
**Method: GET**  
**Headers: Authorization: Bearer :accessToken**  
**No Body Needed**

**Curl Example:**

```
curl -X 'GET' \
  'https://apiv2.club.ziyou.com.br/connectivity/api/v1/workout/202308 \
  -H 'accept: application/json' \
  -H 'Authorization:Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2NGM3MjdiODdiNTA4MTYxNThhOWQ5MTgiLCJpc3MiOiJ6aXlvdV9jbHViIiwiaWF0IjoxNjkwNzczNDMyODI2LCJyb2wiOiJ1IiwiemlkIjoxMzQyOCwiZXhwIjoxNjkwNzczNTE5MjI2LCJqdGkiOiIwMUg2TVo2QUZWOTNTNU0wRzVZWDFYNjhUNCJ9.zP7QUIE5QqGOerZN48pxeJgsFkNBHzQTpRdiv5rzlBk'
```

**JSON Success Response Format Example**

```
{
  "error": false,
  "statusCode": 200,
  "status": "success",
  "message": "Successfully retrieved workouts.",
  "response": [
    {
      "timestamp": "2023-06-25T17:31:45.000Z",
      "media": null,
      "distance": 22.05,
      "speed": null,
      "heartrate": null,
      "cadence": null,
      "power": 17
    },
    {
      "timestamp": "2023-06-25T17:30:45.000Z",
      "media": null,
      "distance": 12.05,
      "speed": null,
      "heartrate": null,
      "cadence": null,
      "power": 15
    }
  ]
}
```

[image1]: <data:image/png;base64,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>