---
name: iot-esp32-embedded
description: >-
  Expert engineering patterns for ESP32, ESP8266, and Arduino microcontroller firmware development,
  flashing with esptool, pinout configurations, FreeRTOS tasks, serial UART monitoring,
  and hardware bus integration (I2C, SPI, UART, ADC, PWM). Use when writing, debugging,
  or configuring embedded C/C++, MicroPython, or Arduino firmware for IoT devices.
license: Apache-2.0
metadata:
  version: v1
  publisher: antigravity-community
disable-model-invocation: true
---

# IoT ESP32 & Embedded Microcontroller Engineering Skill

Production engineering patterns for microcontroller firmware development, flashing, serial telemetry, and bus communications.

---

## 1. Hardware Flashing & Bootloader Management (esptool)

### Chip Identification & MAC Address Inspection
```bash
esptool --port COM3 chip_id
esptool --port COM3 read_mac
esptool --port COM3 flash_id
```

### Firmware Flashing Procedure
Always verify baud rate stability (use 460800 or 921600 for rapid flashing, fallback to 115200 on noisy lines):
```bash
esptool --chip esp32 --port COM3 --baud 460800 write_flash -z 0x10000 firmware.bin
```

### Complete Chip Erase (Clean Slate Recovery)
```bash
esptool --chip esp32 --port COM3 erase_flash
```

---

## 2. Pinout & Peripheral Safety Rules

* **ESP32 Strapping Pins**: Never pull GPIO 0, GPIO 2, GPIO 12, or GPIO 15 low/high unexpectedly during boot; they dictate boot mode and flash voltage.
* **Input-Only Pins**: GPIO 34, 35, 36 (SENSOR_VP), 39 (SENSOR_VN) have no internal pull-up/pull-down resistors and cannot be configured as outputs.
* **ADC Non-Linearity**: ESP32 ADC1 is usable with WiFi; ADC2 cannot be read while WiFi is active. Use multi-point calibration (`esp_adc_cal`).
* **I2C Bus Configuration**:
  - Default Pins: SDA = GPIO 21, SCL = GPIO 22.
  - Pull-up Resistors: 4.7 kOhm external pull-ups required on SDA and SCL lines for reliable 400kHz I2C bus speeds.

---

## 3. High-Throughput Serial UART Monitoring (Python)

Connect to microcontroller UART at standard baud rates (115200 default) with defensive error handling:

```python
import serial
import time

def monitor_serial(port: str = "COM3", baudrate: int = 115200, timeout: float = 1.0):
    with serial.Serial(port, baudrate, timeout=timeout) as ser:
        ser.reset_input_buffer()
        print(f"Connected to {port} at {baudrate} baud.")
        while True:
            line = ser.readline().decode("utf-8", errors="replace").strip()
            if line:
                print(f"[UART] {line}")
```

---

## 4. FreeRTOS Task Architecture (ESP-IDF / Arduino ESP32)

* **Task Pinning**: Pin networking tasks (WiFi/MQTT) to Core 0; pin sensor acquisition and real-time control to Core 1.
* **Stack Sizing**: Allocate minimum 4096 bytes stack for tasks performing string formatting or networking; 2048 bytes for simple GPIO tasks.
* **Queue-Driven Communication**: Decouple ISRs and peripheral reads via FreeRTOS Queues (`xQueueSendFromISR`) instead of blocking delays.
