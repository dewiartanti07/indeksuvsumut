import json
from shapely.geometry import shape, mapping
from shapely.ops import unary_union


# =====================================================
# FILE INPUT
# =====================================================

input_file = r"D:\uvsumut\data\boundary\sumatera-utara.geojson"

output_file = r"D:\uvsumut\data\boundary\sumatera-utara-provinsi.geojson"


# =====================================================
# BACA GEOJSON
# =====================================================

with open(input_file, "r", encoding="utf-8") as f:
    data = json.load(f)


# =====================================================
# AMBIL POLYGON KABUPATEN/KOTA
# =====================================================

geometries = []

for feature in data["features"]:

    nama = feature["properties"].get("namobj")

    # Jangan masukkan feature bernama "Sumatera Utara"
    if nama == "Sumatera Utara":
        continue

    geom = shape(feature["geometry"])

    geometries.append(geom)


print("Jumlah polygon yang digabung:", len(geometries))


# =====================================================
# GABUNGKAN SEMUA POLYGON
# =====================================================

gabungan = unary_union(geometries)


print("Hasil geometry:", gabungan.geom_type)


# =====================================================
# BUAT GEOJSON BARU
# =====================================================

hasil = {
    "type": "FeatureCollection",
    "features": [
        {
            "type": "Feature",
            "properties": {
                "nama": "Sumatera Utara"
            },
            "geometry": mapping(gabungan)
        }
    ]
}


# =====================================================
# SIMPAN
# =====================================================

with open(output_file, "w", encoding="utf-8") as f:

    json.dump(
        hasil,
        f,
        ensure_ascii=False
    )


print()
print("BERHASIL!")
print("File dibuat:")
print(output_file)