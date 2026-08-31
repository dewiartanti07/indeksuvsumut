import requests
import json
import os


# =====================================================
# URL LAYER ADMINISTRASI PROVINSI BIG
# =====================================================

url = (
    "https://geoservices.big.go.id/rbi/rest/services/"
    "BATASWILAYAH/BATAS_WILAYAH/MapServer/12/query"
)


# =====================================================
# PARAMETER
# =====================================================

params = {
    "where": "WADMPR = 'Sumatera Utara'",
    "outFields": "*",
    "returnGeometry": "true",
    "f": "geojson"
}


# =====================================================
# AMBIL DATA
# =====================================================

response = requests.get(
    url,
    params=params,
    timeout=30
)


response.raise_for_status()

geojson = response.json()


# =====================================================
# CEK HASIL
# =====================================================

jumlah = len(
    geojson.get("features", [])
)

print("====================================")
print("BOUNDARY SUMATERA UTARA")
print("====================================")
print("Jumlah feature :", jumlah)


if jumlah == 0:

    print("Boundary tidak ditemukan.")

    exit()


# =====================================================
# BUAT FOLDER
# =====================================================

folder = r"D:\uvsumut\data\boundary"

os.makedirs(
    folder,
    exist_ok=True
)


# =====================================================
# SIMPAN GEOJSON
# =====================================================

output_file = (
    folder +
    r"\sumatera-utara.geojson"
)


with open(
    output_file,
    "w",
    encoding="utf-8"
) as f:

    json.dump(
        geojson,
        f,
        ensure_ascii=False
    )


print()
print("BERHASIL!")
print("File dibuat:")
print(output_file)