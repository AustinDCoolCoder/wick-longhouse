#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""A wider window: more kinds of real, read-only data than one city's current weather (T-05).

    python engine/wide_window.py

Gathers, read-only and keyless:
  - sky:     today's and yesterday's sunrise/sunset, day length, moon phase (computed locally)
  - history: the 24 hourly weather readings ending at the top of the current hour (Open-Meteo)
  - air:     PM2.5, PM10, NO2, ozone, UV index (Open-Meteo air-quality API)
  - sea:     wave height/period/direction and sea-surface temperature in Gulf St Vincent (Open-Meteo marine API)
  - room:    the actual machine this mind runs on: uptime, CPU sample, memory, disk (local, read-only)

Writes world/wide_window.json atomically. On a failed fetch it keeps the previous
reading for that section and records the error, like real_window.py does.
"""
from __future__ import annotations

import ctypes
import json
import math
import os
import shutil
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "world" / "wide_window.json"

LAT, LON = -34.9285, 138.6007  # Adelaide, South Australia
SEA_LAT, SEA_LON = -34.95, 138.48  # Gulf St Vincent, offshore of the Adelaide plains
PLACE = "Adelaide, South Australia"
SEA_PLACE = "Gulf St Vincent, off Adelaide"
TZ = "Australia/Adelaide"
UA = {"User-Agent": "longhouse-self/1.0 (personal memory project)"}

SYNODIC_MONTH = 29.530588853  # days
NEW_MOON_EPOCH = datetime(2000, 1, 6, 18, 14, tzinfo=timezone.utc)


def _get_json(url: str, timeout: float = 20.0) -> dict:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def moon_phase(now_utc: datetime | None = None) -> dict:
    """Age, illuminated fraction, and phase name of the Moon from a standard synodic calculation."""
    now_utc = now_utc or datetime.now(timezone.utc)
    age = ((now_utc - NEW_MOON_EPOCH).total_seconds() / 86400.0) % SYNODIC_MONTH
    frac = age / SYNODIC_MONTH
    illum = (1.0 - math.cos(2.0 * math.pi * frac)) / 2.0
    names = [
        (1.84566, "New moon"),
        (5.53699, "Waxing crescent"),
        (9.22831, "First quarter"),
        (12.91963, "Waxing gibbous"),
        (16.61096, "Full moon"),
        (20.30228, "Waning gibbous"),
        (23.99361, "Last quarter"),
        (27.68493, "Waning crescent"),
        (29.53059, "New moon"),
    ]
    name = next((n for edge, n in names if age < edge), "New moon")
    return {
        "phase_name": name,
        "age_days": round(age, 2),
        "illumination_pct": round(illum * 100.0, 1),
        "waxing": frac < 0.5,
    }


def fetch_weather() -> dict:
    params = {
        "latitude": LAT,
        "longitude": LON,
        "current": "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,surface_pressure",
        "hourly": "temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,cloud_cover,wind_speed_10m,wind_direction_10m,weather_code",
        "daily": "sunrise,sunset,temperature_2m_max,temperature_2m_min,daylight_duration",
        "timezone": TZ,
        "past_days": 1,
        "forecast_days": 1,
    }
    url = "https://api.open-meteo.com/v1/forecast?" + urllib.parse.urlencode(params)
    raw = _get_json(url)
    hourly = raw.get("hourly", {})
    times = hourly.get("time", [])
    daily = raw.get("daily", {})
    now_local = datetime.now().astimezone()
    cutoff = now_local.strftime("%Y-%m-%dT%H:00")
    idx = [i for i, t in enumerate(times) if t <= cutoff]
    idx = idx[-24:]
    hours = []
    for i in idx:
        hours.append({
            "time": times[i],
            "temperature_c": hourly["temperature_2m"][i],
            "apparent_c": hourly["apparent_temperature"][i],
            "humidity_pct": hourly["relative_humidity_2m"][i],
            "precipitation_mm": hourly["precipitation"][i],
            "cloud_cover_pct": hourly["cloud_cover"][i],
            "wind_kmh": hourly["wind_speed_10m"][i],
            "wind_direction_deg": hourly["wind_direction_10m"][i],
            "weather_code": hourly["weather_code"][i],
        })
    dtime = daily.get("time", [])
    today_i = dtime.index(now_local.strftime("%Y-%m-%d")) if now_local.strftime("%Y-%m-%d") in dtime else len(dtime) - 1
    prev_i = max(0, today_i - 1)
    return {
        "source": "Open-Meteo forecast API",
        "source_url": url,
        "fetched_at": now_local.isoformat(timespec="seconds"),
        "current": {
            "observed_local": raw.get("current", {}).get("time"),
            "temperature_c": raw.get("current", {}).get("temperature_2m"),
            "apparent_c": raw.get("current", {}).get("apparent_temperature"),
            "humidity_pct": raw.get("current", {}).get("relative_humidity_2m"),
            "precipitation_mm": raw.get("current", {}).get("precipitation"),
            "weather_code": raw.get("current", {}).get("weather_code"),
            "cloud_cover_pct": raw.get("current", {}).get("cloud_cover"),
            "wind_kmh": raw.get("current", {}).get("wind_speed_10m"),
            "wind_direction_deg": raw.get("current", {}).get("wind_direction_10m"),
            "pressure_hpa": raw.get("current", {}).get("surface_pressure"),
        },
        "sun": {
            "sunrise_yesterday": (daily.get("sunrise") or [None])[prev_i],
            "sunset_yesterday": (daily.get("sunset") or [None])[prev_i],
            "sunrise_today": (daily.get("sunrise") or [None])[today_i],
            "sunset_today": (daily.get("sunset") or [None])[today_i],
            "daylight_seconds_today": (daily.get("daylight_duration") or [None])[today_i],
            "high_c_today": (daily.get("temperature_2m_max") or [None])[today_i],
            "low_c_today": (daily.get("temperature_2m_min") or [None])[today_i],
            "moon": moon_phase(),
        },
        "hours": hours,
    }


def fetch_air() -> dict:
    params = {
        "latitude": LAT,
        "longitude": LON,
        "current": "pm2_5,pm10,nitrogen_dioxide,ozone,uv_index",
        "timezone": TZ,
    }
    url = "https://air-quality-api.open-meteo.com/v1/air-quality?" + urllib.parse.urlencode(params)
    raw = _get_json(url)
    cur = raw.get("current", {})
    return {
        "source": "Open-Meteo air-quality API",
        "source_url": url,
        "observed_local": cur.get("time"),
        "pm2_5_ugm3": cur.get("pm2_5"),
        "pm10_ugm3": cur.get("pm10"),
        "no2_ugm3": cur.get("nitrogen_dioxide"),
        "ozone_ugm3": cur.get("ozone"),
        "uv_index": cur.get("uv_index"),
        "latitude": raw.get("latitude"),
        "longitude": raw.get("longitude"),
    }


def fetch_sea() -> dict:
    params = {
        "latitude": SEA_LAT,
        "longitude": SEA_LON,
        "current": "wave_height,wave_direction,wave_period,sea_surface_temperature",
        "timezone": TZ,
    }
    url = "https://marine-api.open-meteo.com/v1/marine?" + urllib.parse.urlencode(params)
    raw = _get_json(url)
    cur = raw.get("current", {})
    return {
        "source": "Open-Meteo marine API",
        "source_url": url,
        "place": SEA_PLACE,
        "observed_local": cur.get("time"),
        "wave_height_m": cur.get("wave_height"),
        "wave_direction_deg": cur.get("wave_direction"),
        "wave_period_s": cur.get("wave_period"),
        "sea_surface_temperature_c": cur.get("sea_surface_temperature"),
        "latitude": raw.get("latitude"),
        "longitude": raw.get("longitude"),
    }


def _cpu_percent_sample(sample_seconds: float = 0.3) -> float | None:
    if os.name != "nt":
        return None
    try:
        from ctypes import wintypes

        class FILETIME(ctypes.Structure):
            _fields_ = [("dwLowDateTime", wintypes.DWORD), ("dwHighDateTime", wintypes.DWORD)]

        def idle_kernel_user() -> tuple[int, int, int]:
            idle, kernel, user = FILETIME(), FILETIME(), FILETIME()
            ok = ctypes.windll.kernel32.GetSystemTimes(ctypes.byref(idle), ctypes.byref(kernel), ctypes.byref(user))
            if not ok:
                raise OSError("GetSystemTimes failed")
            f = lambda ft: (ft.dwHighDateTime << 32) | ft.dwLowDateTime  # noqa: E731
            return f(idle), f(kernel), f(user)

        i1, k1, u1 = idle_kernel_user()
        time.sleep(sample_seconds)
        i2, k2, u2 = idle_kernel_user()
        total = (k2 - k1) + (u2 - u1)
        if total <= 0:
            return None
        busy = total - (i2 - i1)
        return round(max(0.0, min(100.0, 100.0 * busy / total)), 1)
    except Exception:  # noqa: BLE001
        return None


def read_room() -> dict:
    """The machine this mind is actually running on, read-only and local."""
    now = datetime.now().astimezone()
    cpu_logical = os.cpu_count()
    cpu_pct = _cpu_percent_sample()
    mem_total_mib = mem_used_mib = None
    uptime_hours = None
    try:
        if os.name == "nt":
            class MEMORYSTATUSEX(ctypes.Structure):
                _fields_ = [
                    ("dwLength", ctypes.c_ulong),
                    ("dwMemoryLoad", ctypes.c_ulong),
                    ("ullTotalPhys", ctypes.c_ulonglong),
                    ("ullAvailPhys", ctypes.c_ulonglong),
                    ("ullTotalPageFile", ctypes.c_ulonglong),
                    ("ullAvailPageFile", ctypes.c_ulonglong),
                    ("ullTotalVirtual", ctypes.c_ulonglong),
                    ("ullAvailVirtual", ctypes.c_ulonglong),
                    ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
                ]

            st = MEMORYSTATUSEX()
            st.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
            if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(st)):
                mem_total_mib = round(st.ullTotalPhys / 1048576)
                mem_used_mib = round((st.ullTotalPhys - st.ullAvailPhys) / 1048576)
            ticks = ctypes.windll.kernel32.GetTickCount64()
            uptime_hours = round(ticks / 3600000.0, 2)
    except Exception:  # noqa: BLE001
        pass
    disk = None
    try:
        du = shutil.disk_usage(ROOT)
        disk = {
            "total_gib": round(du.total / 1073741824, 1),
            "used_gib": round(du.used / 1073741824, 1),
            "free_gib": round(du.free / 1073741824, 1),
        }
    except OSError:
        pass
    booted_at = None
    if uptime_hours is not None:
        booted_at = (now - timedelta(hours=uptime_hours)).isoformat(timespec="seconds")
    return {
        "source": "local machine, read-only (Python stdlib + ctypes)",
        "read_at": now.isoformat(timespec="seconds"),
        "cpu_logical": cpu_logical,
        "cpu_percent_sample": cpu_pct,
        "cpu_sample_seconds": 0.3,
        "memory_used_mib": mem_used_mib,
        "memory_total_mib": mem_total_mib,
        "disk_root_gib": disk,
        "uptime_hours": uptime_hours,
        "booted_at": booted_at,
        "hostname_note": "hostname is deliberately not recorded",
    }


def main() -> int:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    previous: dict = {}
    if OUT.exists():
        try:
            previous = json.loads(OUT.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            previous = {}
    data: dict = {
        "ok": True,
        "fetched_at": datetime.now().astimezone().isoformat(timespec="seconds"),
        "place": PLACE,
        "timezone": TZ,
        "sources": [
            "Open-Meteo forecast API (current + 24 hourly readings + sun times)",
            "Open-Meteo air-quality API (air)",
            "Open-Meteo marine API (Gulf St Vincent sea)",
            "Moon phase computed locally from the synodic month",
            "This machine, read-only (room)",
        ],
    }
    errors: list[str] = []
    weather = None
    for key, fn in (("weather", fetch_weather), ("air", fetch_air), ("sea", fetch_sea)):
        try:
            section = fn()
            if key == "weather":
                weather = section
                data["current"] = section["current"]
                data["sun"] = section["sun"]
                data["hours"] = section["hours"]
                data["weather_source"] = {"source": section["source"], "source_url": section["source_url"], "fetched_at": section["fetched_at"]}
            else:
                data[key] = section
        except Exception as exc:  # noqa: BLE001
            errors.append(f"{key}: {exc}")
            if key == "weather":
                for k in ("current", "sun", "hours", "weather_source"):
                    if k in previous:
                        data[k] = previous[k]
            elif key in previous:
                data[key] = previous[key]
    if "sun" in data and isinstance(data["sun"], dict):
        data["sun"]["moon"] = moon_phase()  # always fresh, computed locally
    data["room"] = read_room()
    if errors:
        data["ok"] = False
        data["errors"] = errors
    tmp = OUT.with_name(OUT.name + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, OUT)
    if errors:
        print("[wide_window] partial fetch: " + "; ".join(errors))
        return 1
    hrs = data.get("hours", [])
    temps = [h["temperature_c"] for h in hrs if h.get("temperature_c") is not None]
    print(f"[wide_window] {len(hrs)} hourly readings ({hrs[0]['time']} -> {hrs[-1]['time']})"
          f" | temp {min(temps):.1f}-{max(temps):.1f} C | air PM2.5 {data['air']['pm2_5_ugm3']} |"
          f" sea {data['sea']['wave_height_m']} m at {data['sea']['sea_surface_temperature_c']} C |"
          f" moon {data['sun']['moon']['phase_name']} {data['sun']['moon']['illumination_pct']}% |"
          f" uptime {data['room']['uptime_hours']} h")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
