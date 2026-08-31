import xarray as xr
import json
import numpy as np
from pathlib import Path

# ============================================================
# KONFIGURASI
# ============================================================

INPUT_FILE = Path(
    r"D:\JA2026\JA26\UV_Index_2026_FINAL.nc"
)

OUTPUT_FILE = Path(
    r"D:\uvsumut\data\uv-datafinal.json"
)

# ============================================================
# HEADER
# ============================================================

print("=" * 70)
print("       KONVERSI MASTER UV INDEX -> JSON WEBSITE")
print("=" * 70)

print("\nInput :")
print(INPUT_FILE)

print("\nOutput:")
print(OUTPUT_FILE)

# ============================================================
# CEK FILE
# ============================================================

if not INPUT_FILE.exists():
    print("\nERROR: File input tidak ditemukan!")
    raise SystemExit

# Buat folder output jika belum ada
OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

# ============================================================
# BACA DATA
# ============================================================

print("\n" + "=" * 70)
print("MEMBACA MASTER DATA")
print("=" * 70)

ds = xr.open_dataset(INPUT_FILE)

print("OK: Dataset berhasil dibaca")

# ============================================================
# AMBIL KOORDINAT
# ============================================================

times = ds["valid_time_wib"].values
latitudes = ds["latitude"].values
longitudes = ds["longitude"].values
uv = ds["uv_index"]

print("\nJumlah timestamp :", len(times))
print("Jumlah latitude  :", len(latitudes))
print("Jumlah longitude :", len(longitudes))

# ============================================================
# SIAPKAN DATA JSON
# ============================================================

print("\n" + "=" * 70)
print("MEMBUAT DATA JSON")
print("=" * 70)

data = []

for i, time in enumerate(times):

    timestamp = np.datetime_as_string(
        time,
        unit="m"
    )

    # Format:
    # 2026-01-06T07:00

    values = uv.isel(
        valid_time_wib=i
    ).values

    grid = []

    for lat_index, lat in enumerate(latitudes):

        for lon_index, lon in enumerate(longitudes):

            value = float(
                values[lat_index, lon_index]
            )

            grid.append({
                "latitude": round(float(lat), 4),
                "longitude": round(float(lon), 4),
                "uv_index": round(value, 4)
            })

    data.append({
        "datetime": timestamp,
        "date": timestamp[:10],
        "time": timestamp[11:16],
        "data": grid
    })

    if (i + 1) % 100 == 0 or i == len(times) - 1:
        print(
            f"  Diproses: {i + 1}/{len(times)}"
        )

# ============================================================
# METADATA
# ============================================================

print("\n" + "=" * 70)
print("MEMBUAT METADATA")
print("=" * 70)

hours = sorted(
    set(
        int(
            str(t)[11:13]
        )
        for t in times
    )
)

metadata = {
    "title": "UV Index Sumatera Utara",
    "source": "Copernicus Atmosphere Monitoring Service (CAMS)",
    "period": {
        "start": np.datetime_as_string(
            times[0],
            unit="m"
        ),
        "end": np.datetime_as_string(
            times[-1],
            unit="m"
        )
    },
    "timezone": "WIB (UTC+7)",
    "hour_filter": "07:00-18:00 WIB",
    "hours": hours,
    "latitude": [
        round(float(x), 4)
        for x in latitudes
    ],
    "longitude": [
        round(float(x), 4)
        for x in longitudes
    ],
    "dimensions": {
        "timestamp": len(times),
        "latitude": len(latitudes),
        "longitude": len(longitudes)
    },
    "conversion": "UV Index = UVBED × 40",
    "processing": "Latest forecast selected for each valid time"
}

# ============================================================
# GABUNGKAN
# ============================================================

output = {
    "metadata": metadata,
    "data": data
}

# ============================================================
# SIMPAN JSON
# ============================================================

print("\n" + "=" * 70)
print("MENYIMPAN JSON")
print("=" * 70)

with open(
    OUTPUT_FILE,
    "w",
    encoding="utf-8"
) as f:

    json.dump(
        output,
        f,
        ensure_ascii=False,
        separators=(",", ":")
    )

# ============================================================
# CEK UKURAN FILE
# ============================================================

size_mb = OUTPUT_FILE.stat().st_size / (
    1024 * 1024
)

print("\nFile berhasil dibuat!")

print("\nOutput:")
print(OUTPUT_FILE)

print(f"\nUkuran file: {size_mb:.2f} MB")

# ============================================================
# CEK DATA PERTAMA
# ============================================================

print("\n" + "=" * 70)
print("CEK DATA")
print("=" * 70)

print("\nTimestamp pertama:")
print(data[0]["datetime"])

print("\nTimestamp terakhir:")
print(data[-1]["datetime"])

print("\nContoh data pertama:")
print(data[0]["data"][:3])

print("\nJumlah grid per timestamp:")
print(len(data[0]["data"]))

print("\n" + "=" * 70)
print("KONVERSI BERHASIL")
print("=" * 70)

ds.close()