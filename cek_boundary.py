import json

file = r"D:\uvsumut\data\boundary\sumatera-utara.geojson"

with open(file, "r", encoding="utf-8") as f:
    data = json.load(f)

print("Jumlah feature:", len(data["features"]))

for i, feature in enumerate(data["features"][:5]):

    print("\nFeature", i + 1)

    print("Geometry:",
          feature["geometry"]["type"])

    print("Properties:")

    for key, value in feature["properties"].items():
        print(" ", key, "=", value)