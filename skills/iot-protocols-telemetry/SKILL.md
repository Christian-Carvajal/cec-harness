---
name: iot-protocols-telemetry
description: >-
  Industrial and IoT communication protocols, byte conversions, endianness packing,
  IEEE-754 binary floats, Modbus CRC16/CRC32 checksums, CBOR serialization,
  MQTT pub/sub messaging with paho-mqtt, and Bluetooth Low Energy (BLE) scanning with bleak.
  Use when designing telemetry ingest pipelines, parsing raw sensor packets, or handling wireless IoT protocols.
license: Apache-2.0
metadata:
  version: v1
  publisher: antigravity-community
disable-model-invocation: true
---

# IoT Protocols, Telemetry & Serialization Engineering Skill

Industrial communication protocols, sensor byte serialization, CRC calculation, and wireless messaging standards.

---

## 1. Binary Byte Packing & Endianness Conversions

Microcontrollers commonly transmit telemetry in packed binary structs or Modbus registers.

```python
import struct

# Convert 4 raw bytes into IEEE-754 32-bit float
def bytes_to_float32(raw_bytes: bytes, big_endian: bool = True) -> float:
    fmt = ">f" if big_endian else "<f"
    return struct.unpack(fmt, raw_bytes)[0]

# Convert IEEE-754 float into hex string
def float32_to_hex(val: float, big_endian: bool = True) -> str:
    fmt = ">f" if big_endian else "<f"
    return struct.pack(fmt, val).hex()

# Decode 16-bit Modbus registers (AB CD or CD AB byte swap)
def parse_modbus_words(reg_high: int, reg_low: int, word_swap: bool = False) -> float:
    if word_swap:
        raw = struct.pack(">HH", reg_low, reg_high)
    else:
        raw = struct.pack(">HH", reg_high, reg_low)
    return struct.unpack(">f", raw)[0]
```

---

## 2. CRC16-Modbus Checksum Verification

```python
import crcmod

# Standard Modbus CRC-16 (Polynomial 0x8005, reversed 0xA001, initial 0xFFFF)
crc16_modbus_func = crcmod.mkCrcFun(0x18005, rev=True, initCrc=0xFFFF, xorOut=0x0000)

def compute_modbus_crc(data: bytes) -> bytes:
    crc_val = crc16_modbus_func(data)
    # Modbus appends CRC as Low Byte first, then High Byte
    return struct.pack("<H", crc_val)

def verify_modbus_packet(packet: bytes) -> bool:
    if len(packet) < 3:
        return False
    payload, received_crc = packet[:-2], packet[-2:]
    return compute_modbus_crc(payload) == received_crc
```

---

## 3. MQTT Sensor Telemetry Pipeline (paho-mqtt)

```python
import json
import paho.mqtt.client as mqtt

def on_connect(client, userdata, flags, rc, properties=None):
    if rc == 0:
        print("Connected to MQTT Broker.")
        client.subscribe("telemetry/devices/+/data")
    else:
        print(f"MQTT Connection failed with code {rc}")

def on_message(client, userdata, msg):
    try:
        payload = json.loads(msg.payload.decode("utf-8"))
        print(f"[MQTT] Topic: {msg.topic} -> Data: {payload}")
    except Exception as exc:
        print(f"[MQTT Error] Failed to decode message: {exc}")

def start_mqtt_subscriber(broker_host: str = "localhost", broker_port: int = 1883):
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
    client.on_connect = on_connect
    client.on_message = on_message
    client.connect(broker_host, broker_port, keepalive=60)
    client.loop_start()
    return client
```

---

## 4. Bluetooth Low Energy (BLE) Device Discovery (bleak)

```python
import asyncio
from bleak import BleakScanner

async def discover_ble_peripherals(timeout_seconds: float = 5.0):
    devices = await BleakScanner.discover(timeout=timeout_seconds)
    results = []
    for d in devices:
        results.append({
            "name": d.name or "Unknown",
            "address": d.address,
            "rssi": d.rssi
        })
    return results
```

---

## 5. Concise Binary Object Representation (CBOR) Serialization

When bandwidth or payload size is constrained compared to JSON:

```python
import cbor2

# Serialize dictionary to compact binary
def pack_cbor(payload: dict) -> bytes:
    return cbor2.dumps(payload)

# Deserialize compact binary back to dictionary
def unpack_cbor(raw_data: bytes) -> dict:
    return cbor2.loads(raw_data)
```
