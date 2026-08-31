import xarray as xr
import json
import numpy as np


# =====================================================
# FILE INPUT
# =====================================================

file_nc = r"D:\JA2026\JA26\UV_Index_2026_718.nc"


# =====================================================
# BACA DATA NETCDF
# =====================================================

ds = xr.open_dataset(file_nc)


# =====================================================
# AMBIL KOORDINAT
# =====================================================

latitudes = ds.latitude.values.tolist()
longitudes = ds.longitude.values.tolist()
times = ds.valid_time.values


# =====================================================
# DATA UV
# =====================================================

uv = ds["uv_index"]


# =====================================================
# BUAT DATA JSON
# =====================================================

data = []


for time_index, time_value in enumerate(times):

    # Ambil tanggal dan jam
    time_string = str(time_value)[:19]

    # Ambil data UV untuk waktu tersebut
    values = uv.isel(valid_time=time_index).values

    # Ubah NaN menjadi None
    values = np.where(
        np.isnan(values),
        None,
        values
    )

    data.append({
        "valid_time": time_string,
        "values": values.tolist()
    })


# =====================================================
# STRUKTUR AKHIR
# =====================================================

output = {
    "latitude": latitudes,
    "longitude": longitudes,
    "data": data
}


# =====================================================
# SIMPAN JSON
# =====================================================

output_file = r"D:\uvsumut\data\uv-data.json"


with open(output_file, "w", encoding="utf-8") as f:

    json.dump(
        output,
        f,
        ensure_ascii=False,
        separators=(",", ":")
    )


ds.close()


print("========================================")
print("BERHASIL!")
print("========================================")
print(f"Jumlah waktu : {len(data)}")
print(f"Latitude     : {len(latitudes)}")
print(f"Longitude    : {len(longitudes)}")
print()
print(f"File dibuat:")
print(output_file)