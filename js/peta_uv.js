console.log("=== PETA_UV.JS FINAL ===");
console.log("Versi: kompatibel dengan uv-datafinal.json");


/* =========================================================
   PETA UV SUMATERA UTARA
   Struktur JSON:

   uvData.data[]
   ├── datetime
   ├── date
   ├── time
   └── data[]
        ├── latitude
        ├── longitude
        └── uv_index
========================================================= */


/* =========================================================
   INISIALISASI PETA
========================================================= */

const map = L.map("uv-map", {

    zoomControl: true,

    minZoom: 6,
    maxZoom: 12,

    maxBounds: [
        [0.5, 97.0],
        [4.8, 100.8]
    ],

    maxBoundsViscosity: 0.8

});


map.setView(
    [2.5, 99.5],
    7
);


/* =========================================================
   OPENSTREETMAP
========================================================= */

L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',

        maxZoom: 19
    }
).addTo(map);


console.log(
    "Peta Leaflet berhasil dimuat."
);


/* =========================================================
   VARIABEL GLOBAL
========================================================= */

let sumutBoundary = null;

let uvData = null;

let uvLayer = null;

let boundaryLayer = null;

let currentTimeIndex = 0;

let currentDateRecords = [];

let availableDates = [];

let selectedLatitude = null;

let selectedLongitude = null;


/* =========================================================
   NAMA KOTA BERDASARKAN KOORDINAT
   =========================================================
   Bagian ini hanya digunakan supaya card LOKASI
   menampilkan nama kota, bukan koordinat.
========================================================= */

const cityLocations = [

    {
        name: "Medan",
        latitude: 3.5952,
        longitude: 98.6722
    },

    {
        name: "Binjai",
        latitude: 3.6001,
        longitude: 98.4854
    },

    {
        name: "Deli Serdang",
        latitude: 3.4202,
        longitude: 98.7041
    },

    {
        name: "Pematangsiantar",
        latitude: 2.9595,
        longitude: 99.0687
    },

    {
        name: "Tebing Tinggi",
        latitude: 3.3274,
        longitude: 99.1620
    },

    {
        name: "Tanjungbalai",
        latitude: 2.9664,
        longitude: 99.7983
    },

    {
        name: "Sibolga",
        latitude: 1.7402,
        longitude: 98.7817
    },

    {
        name: "Padangsidimpuan",
        latitude: 1.3733,
        longitude: 99.2735
    },

    {
        name: "Gunungsitoli",
        latitude: 1.2888,
        longitude: 97.6147
    }

];


/* =========================================================
   KOTA TERPILIH
========================================================= */

let selectedCityName = "Medan";


/* =========================================================
   ELEMENT HTML
========================================================= */

const uvDateSelect =
    document.getElementById(
        "uv-date-select"
    );


const uvTimeSlider =
    document.getElementById(
        "uv-time-slider"
    );


const uvTimeDisplay =
    document.getElementById(
        "uv-time-display"
    );


const uvStartTime =
    document.getElementById(
        "uv-start-time"
    );


const uvEndTime =
    document.getElementById(
        "uv-end-time"
    );


const uvPlayButton =
    document.getElementById(
        "uv-play-button"
    );


const selectedUVValue =
    document.getElementById(
        "selected-uv-value"
    );


const selectedUVCategory =
    document.getElementById(
        "selected-uv-category"
    );


const selectedLocation =
    document.getElementById(
        "selected-location"
    );


/* =========================================================
   ELEMENT CARD VALID TIME
========================================================= */

const selectedTime =
    document.getElementById(
        "selected-time"
    );


const selectedDate =
    document.getElementById(
        "selected-date"
    );


/* =========================================================
   FUNGSI MENCARI KOTA TERDEKAT
========================================================= */

function getNearestCity(
    latitude,
    longitude
) {

    if (
        latitude === null ||
        longitude === null
    ) {

        return "Medan";

    }


    let nearestCity =
        cityLocations[0];


    let smallestDistance =
        Infinity;


    cityLocations.forEach(
        city => {

            const distance =
                Math.sqrt(

                    Math.pow(
                        latitude -
                        city.latitude,
                        2
                    )

                    +

                    Math.pow(
                        longitude -
                        city.longitude,
                        2
                    )

                );


            if (
                distance <
                smallestDistance
            ) {

                smallestDistance =
                    distance;

                nearestCity =
                    city;

            }

        }
    );


    return nearestCity.name;

}


/* =========================================================
   UPDATE CARD VALID TIME
========================================================= */

function updateSelectedTimeCard(
    record
) {

    if (
        !record
    ) {

        return;

    }


    /* -----------------------------------------------------
       UPDATE JAM
    ----------------------------------------------------- */

    if (
        selectedTime
    ) {

        let timeText =
            record.time || "";


        if (
            timeText.includes(":")
        ) {

            timeText =
                timeText.substring(
                    0,
                    5
                );

        }


        selectedTime.textContent =
            `${timeText} WIB`;

    }


    /* -----------------------------------------------------
       UPDATE TANGGAL
    ----------------------------------------------------- */

    if (
        selectedDate
    ) {

        let dateValue =
            record.date;


        if (
            dateValue
        ) {

            const dateObject =
                new Date(
                    `${dateValue}T00:00:00`
                );


            selectedDate.textContent =
                dateObject.toLocaleDateString(
                    "id-ID",
                    {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                    }
                );

        }

    }

}


/* =========================================================
   LOAD BOUNDARY SUMATERA UTARA
========================================================= */

fetch(
    "../data/boundary/sumatera-utara-provinsi.geojson"
)

.then(response => {

    if (!response.ok) {

        throw new Error(
            "File boundary Sumatera Utara tidak ditemukan."
        );

    }


    return response.json();

})

.then(data => {

    sumutBoundary =
        data;


    boundaryLayer =
        L.geoJSON(
            data,
            {

                style: {

                    color: "#0877bd",

                    weight: 2.5,

                    fillColor: "#ffffff",

                    fillOpacity: 0

                },

                interactive: false

            }
        ).addTo(map);


    map.fitBounds(
        boundaryLayer.getBounds(),
        {
            padding: [20, 20]
        }
    );


    console.log(
        "Boundary Sumatera Utara berhasil dimuat."
    );


    if (
        uvData
    ) {

        drawUV();

    }

})

.catch(error => {

    console.error(
        "Gagal memuat boundary Sumatera Utara:",
        error
    );

});


/* =========================================================
   LOAD DATA UV
========================================================= */

fetch(
    "../data/uv-datafinal.json"
)

.then(response => {

    if (!response.ok) {

        throw new Error(
            "File uv-datafinal.json tidak ditemukan."
        );

    }


    return response.json();

})

.then(data => {

    uvData =
        data;


    console.log(
        "=== CEK STRUKTUR DATA UV ==="
    );


    console.log(
        "uvData:",
        uvData
    );


    console.log(
        "Jumlah timestamp:",
        uvData.data.length
    );


    if (
        !uvData.data ||
        uvData.data.length === 0
    ) {

        throw new Error(
            "Data UV kosong."
        );

    }


    const firstRecord =
        uvData.data[0];


    console.log(
        "Record pertama:",
        firstRecord
    );


    console.log(
        "Datetime pertama:",
        firstRecord.datetime
    );


    console.log(
        "Tanggal pertama:",
        firstRecord.date
    );


    console.log(
        "Jam pertama:",
        firstRecord.time
    );


    console.log(
        "Jumlah titik grid:",
        firstRecord.data.length
    );


    console.log(
        "Titik grid pertama:",
        firstRecord.data[0]
    );


    /* =====================================================
       VALIDASI STRUKTUR
    ===================================================== */

    if (
        !firstRecord.datetime ||
        !firstRecord.date ||
        !firstRecord.time ||
        !Array.isArray(
            firstRecord.data
        )
    ) {

        throw new Error(
            "Struktur uv-datafinal.json tidak sesuai."
        );

    }


    if (
        !firstRecord.data[0].latitude ||
        !firstRecord.data[0].longitude ||
        firstRecord.data[0].uv_index === undefined
    ) {

        throw new Error(
            "Struktur titik UV tidak sesuai."
        );

    }


    console.log(
        "Struktur JSON: VALID"
    );


    /* =====================================================
       SIAPKAN TANGGAL
    ===================================================== */

    prepareUVDates();


    /* =====================================================
       TAMPILKAN DATA AWAL
    ===================================================== */

    updateCardFromRecord(
        firstRecord
    );


    updateSelectedTimeCard(
        firstRecord
    );


    if (
        sumutBoundary
    ) {

        drawUV();

    }

})

.catch(error => {

    console.error(
        "Gagal membaca data UV:",
        error
    );

});


/* =========================================================
   WARNA UV
========================================================= */

function getUVColor(
    uv
) {

    if (
        !Number.isFinite(uv)
    ) {

        return [
            0,
            0,
            0
        ];

    }


    /* -----------------------------------------------------
       0 - 2
       HIJAU
    ----------------------------------------------------- */

    if (
        uv <= 2
    ) {

        return [
            0,
            176,
            80
        ];

    }


    /* -----------------------------------------------------
       2 - 5
       HIJAU -> KUNING
    ----------------------------------------------------- */

    if (
        uv <= 5
    ) {

        const t =
            (
                uv - 2
            ) / 3;


        return interpolateColor(
            [0, 176, 80],
            [255, 255, 0],
            t
        );

    }


    /* -----------------------------------------------------
       5 - 7
       KUNING -> ORANYE
    ----------------------------------------------------- */

    if (
        uv <= 7
    ) {

        const t =
            (
                uv - 5
            ) / 2;


        return interpolateColor(
            [255, 255, 0],
            [255, 165, 0],
            t
        );

    }


    /* -----------------------------------------------------
       7 - 10
       ORANYE -> MERAH
    ----------------------------------------------------- */

    if (
        uv <= 10
    ) {

        const t =
            (
                uv - 7
            ) / 3;


        return interpolateColor(
            [255, 165, 0],
            [255, 0, 0],
            t
        );

    }


    /* -----------------------------------------------------
       10 - 11+
       MERAH -> UNGU
    ----------------------------------------------------- */

    const t =
        Math.min(
            (
                uv - 10
            ) / 4,
            1
        );


    return interpolateColor(
        [255, 0, 0],
        [128, 0, 128],
        t
    );

}


/* =========================================================
   INTERPOLASI WARNA
========================================================= */

function interpolateColor(
    color1,
    color2,
    amount
) {

    amount =
        Math.max(
            0,
            Math.min(
                1,
                amount
            )
        );


    return [

        Math.round(
            color1[0] +
            (
                color2[0] -
                color1[0]
            ) *
            amount
        ),

        Math.round(
            color1[1] +
            (
                color2[1] -
                color1[1]
            ) *
            amount
        ),

        Math.round(
            color1[2] +
            (
                color2[2] -
                color1[2]
            ) *
            amount
        )

    ];

}


/* =========================================================
   KATEGORI UV
========================================================= */

function getUVCategory(
    uv
) {

    if (
        uv < 3
    ) {

        return "Rendah";

    }


    if (
        uv < 6
    ) {

        return "Sedang";

    }


    if (
        uv < 8
    ) {

        return "Tinggi";

    }


    if (
        uv < 11
    ) {

        return "Sangat Tinggi";

    }


    return "Ekstrem";

}


/* =========================================================
   MENGAMBIL GRID DARI SATU RECORD
========================================================= */

function getGridInfo(
    record
) {

    if (
        !record ||
        !Array.isArray(record.data) ||
        record.data.length === 0
    ) {

        return null;

    }


    const latitudes =
        [
            ...new Set(
                record.data.map(
                    point =>
                        Number(
                            point.latitude
                        )
                )
            )
        ]
        .sort(
            (a, b) => b - a
        );


    const longitudes =
        [
            ...new Set(
                record.data.map(
                    point =>
                        Number(
                            point.longitude
                        )
                )
            )
        ]
        .sort(
            (a, b) => a - b
        );


    return {

        latitudes,

        longitudes,

        points: record.data

    };

}


/* =========================================================
   MENCARI NILAI UV PADA KOORDINAT GRID
========================================================= */

function getGridValue(
    record,
    latIndex,
    lonIndex,
    latitudes,
    longitudes
) {

    const targetLat =
        latitudes[latIndex];


    const targetLon =
        longitudes[lonIndex];


    const point =
        record.data.find(
            item => {

                return (

                    Math.abs(
                        Number(
                            item.latitude
                        ) -
                        targetLat
                    ) < 0.00001

                    &&

                    Math.abs(
                        Number(
                            item.longitude
                        ) -
                        targetLon
                    ) < 0.00001

                );

            }
        );


    if (
        !point
    ) {

        return null;

    }


    const value =
        Number(
            point.uv_index
        );


    if (
        !Number.isFinite(value)
    ) {

        return null;

    }


    return value;

}


/* =========================================================
   INTERPOLASI NILAI UV
========================================================= */

function interpolateUV(
    lat,
    lon,
    record
) {

    const grid =
        getGridInfo(
            record
        );


    if (
        !grid
    ) {

        return null;

    }


    const latitudes =
        grid.latitudes;


    const longitudes =
        grid.longitudes;


    let i =
        -1;


    let j =
        -1;


    /* -----------------------------------------------------
       CARI INTERVAL LATITUDE
    ----------------------------------------------------- */

    for (
        let k = 0;
        k < latitudes.length - 1;
        k++
    ) {

        const a =
            latitudes[k];


        const b =
            latitudes[k + 1];


        if (
            lat <= a &&
            lat >= b
        ) {

            i =
                k;

            break;

        }

    }


    /* -----------------------------------------------------
       CARI INTERVAL LONGITUDE
    ----------------------------------------------------- */

    for (
        let k = 0;
        k < longitudes.length - 1;
        k++
    ) {

        const a =
            longitudes[k];


        const b =
            longitudes[k + 1];


        if (
            lon >= a &&
            lon <= b
        ) {

            j =
                k;

            break;

        }

    }


    if (
        i === -1 ||
        j === -1
    ) {

        return null;

    }


    const lat1 =
        latitudes[i];


    const lat2 =
        latitudes[i + 1];


    const lon1 =
        longitudes[j];


    const lon2 =
        longitudes[j + 1];


    const v11 =
        getGridValue(
            record,
            i,
            j,
            latitudes,
            longitudes
        );


    const v12 =
        getGridValue(
            record,
            i,
            j + 1,
            latitudes,
            longitudes
        );


    const v21 =
        getGridValue(
            record,
            i + 1,
            j,
            latitudes,
            longitudes
        );


    const v22 =
        getGridValue(
            record,
            i + 1,
            j + 1,
            latitudes,
            longitudes
        );


    if (
        v11 === null ||
        v12 === null ||
        v21 === null ||
        v22 === null
    ) {

        return null;

    }


    const tx =
        (
            lon -
            lon1
        ) /
        (
            lon2 -
            lon1
        );


    const ty =
        (
            lat -
            lat1
        ) /
        (
            lat2 -
            lat1
        );


    const top =
        v11 +
        (
            v12 -
            v11
        ) *
        tx;


    const bottom =
        v21 +
        (
            v22 -
            v21
        ) *
        tx;


    return (
        top +
        (
            bottom -
            top
        ) *
        ty
    );

}


/* =========================================================
   DRAW UV
========================================================= */

function drawUV() {

    if (
        uvLayer
    ) {

        map.removeLayer(
            uvLayer
        );


        uvLayer =
            null;

    }


    if (
        !uvData ||
        !sumutBoundary
    ) {

        return;

    }


    const record =
        uvData.data[
            currentTimeIndex
        ];


    if (
        !record
    ) {

        console.error(
            "Record UV tidak ditemukan."
        );

        return;

    }


    const grid =
        getGridInfo(
            record
        );


    if (
        !grid
    ) {

        console.error(
            "Grid UV tidak valid."
        );

        return;

    }


    const latitudes =
        grid.latitudes;


    const longitudes =
        grid.longitudes;


    const minLat =
        Math.min(
            ...latitudes
        );


    const maxLat =
        Math.max(
            ...latitudes
        );


    const minLon =
        Math.min(
            ...longitudes
        );


    const maxLon =
        Math.max(
            ...longitudes
        );


    console.log(
        "Menggambar UV:",
        record.datetime
    );


    console.log(
        "Grid:",
        latitudes.length,
        "x",
        longitudes.length
    );


    /* =====================================================
       CANVAS
    ===================================================== */

    const width =
        260;


    const height =
        300;


    const canvas =
        document.createElement(
            "canvas"
        );


    canvas.width =
        width;


    canvas.height =
        height;


    const ctx =
        canvas.getContext(
            "2d"
        );


    const image =
        ctx.createImageData(
            width,
            height
        );


    /* =====================================================
       RASTER UV
    ===================================================== */

    for (
        let y = 0;
        y < height;
        y++
    ) {

        for (
            let x = 0;
            x < width;
            x++
        ) {

            const lon =
                minLon +
                (
                    x /
                    (
                        width - 1
                    )
                ) *
                (
                    maxLon -
                    minLon
                );


            const lat =
                maxLat -
                (
                    y /
                    (
                        height - 1
                    )
                ) *
                (
                    maxLat -
                    minLat
                );


            const uv =
                interpolateUV(
                    lat,
                    lon,
                    record
                );


            const pixelIndex =
                (
                    y *
                    width +
                    x
                ) * 4;


            if (
                uv === null ||
                !Number.isFinite(uv)
            ) {

                image.data[
                    pixelIndex
                ] = 0;


                image.data[
                    pixelIndex + 1
                ] = 0;


                image.data[
                    pixelIndex + 2
                ] = 0;


                image.data[
                    pixelIndex + 3
                ] = 0;


                continue;

            }


            const color =
                getUVColor(
                    uv
                );


            image.data[
                pixelIndex
            ] = color[0];


            image.data[
                pixelIndex + 1
            ] = color[1];


            image.data[
                pixelIndex + 2
            ] = color[2];


            image.data[
                pixelIndex + 3
            ] = 185;

        }

    }


    ctx.putImageData(
        image,
        0,
        0
    );


    /* =====================================================
       MASK SUMATERA UTARA
    ===================================================== */

    const maskCanvas =
        document.createElement(
            "canvas"
        );


    maskCanvas.width =
        width;


    maskCanvas.height =
        height;


    const maskCtx =
        maskCanvas.getContext(
            "2d"
        );


    function drawPolygon(
        polygon
    ) {

        polygon.forEach(
            ring => {

                maskCtx.beginPath();


                ring.forEach(
                    (
                        coordinate,
                        index
                    ) => {

                        const lon =
                            coordinate[0];


                        const lat =
                            coordinate[1];


                        const x =
                            (
                                lon -
                                minLon
                            ) /
                            (
                                maxLon -
                                minLon
                            ) *
                            width;


                        const y =
                            (
                                maxLat -
                                lat
                            ) /
                            (
                                maxLat -
                                minLat
                            ) *
                            height;


                        if (
                            index === 0
                        ) {

                            maskCtx.moveTo(
                                x,
                                y
                            );

                        } else {

                            maskCtx.lineTo(
                                x,
                                y
                            );

                        }

                    }
                );


                maskCtx.closePath();

                maskCtx.fill();

            }
        );

    }


    maskCtx.fillStyle =
        "#ffffff";


    if (
        sumutBoundary.type ===
        "FeatureCollection"
    ) {

        sumutBoundary.features.forEach(
            feature => {

                if (
                    !feature.geometry
                ) {

                    return;

                }


                const geometry =
                    feature.geometry;


                if (
                    geometry.type ===
                    "MultiPolygon"
                ) {

                    geometry.coordinates.forEach(
                        polygon => {

                            drawPolygon(
                                polygon
                            );

                        }
                    );

                }


                else if (
                    geometry.type ===
                    "Polygon"
                ) {

                    drawPolygon(
                        geometry.coordinates
                    );

                }

            }
        );

    }


    else if (
        sumutBoundary.type ===
        "Feature"
    ) {

        const geometry =
            sumutBoundary.geometry;


        if (
            geometry.type ===
            "MultiPolygon"
        ) {

            geometry.coordinates.forEach(
                polygon => {

                    drawPolygon(
                        polygon
                    );

                }
            );

        }


        else if (
            geometry.type ===
            "Polygon"
        ) {

            drawPolygon(
                geometry.coordinates
            );

        }

    }


    /* =====================================================
       GABUNGKAN UV + MASK
    ===================================================== */

    const finalCanvas =
        document.createElement(
            "canvas"
        );


    finalCanvas.width =
        width;


    finalCanvas.height =
        height;


    const finalCtx =
        finalCanvas.getContext(
            "2d"
        );


    finalCtx.drawImage(
        canvas,
        0,
        0
    );


    finalCtx.globalCompositeOperation =
        "destination-in";


    finalCtx.drawImage(
        maskCanvas,
        0,
        0
    );


    finalCtx.globalCompositeOperation =
        "source-over";


    /* =====================================================
       IMAGE OVERLAY
    ===================================================== */

    uvLayer =
        L.imageOverlay(
            finalCanvas.toDataURL(
                "image/png"
            ),
            [
                [
                    minLat,
                    minLon
                ],
                [
                    maxLat,
                    maxLon
                ]
            ],
            {

                opacity: 0.82,

                interactive: false

            }
        ).addTo(map);


    console.log(
        "Gradasi UV berhasil ditampilkan."
    );


    console.log(
        "Waktu:",
        record.datetime
    );


    /* =====================================================
       UPDATE CARD
    ===================================================== */

    updateCardFromRecord(
        record
    );


    updateSelectedTimeCard(
        record
    );

}


/* =========================================================
   UPDATE CARD DARI RECORD
========================================================= */

function updateCardFromRecord(
    record
) {

    if (
        !record ||
        !Array.isArray(record.data) ||
        record.data.length === 0
    ) {

        return;

    }


    let uvValue =
        null;


    /* -----------------------------------------------------
       Kalau user sudah memilih lokasi,
       ambil UV pada lokasi tersebut.
    ----------------------------------------------------- */

    if (
        selectedLatitude !== null &&
        selectedLongitude !== null
    ) {

        uvValue =
            interpolateUV(
                selectedLatitude,
                selectedLongitude,
                record
            );

    }


    /* -----------------------------------------------------
       Kalau belum memilih lokasi,
       gunakan titik pertama sebagai nilai awal.
    ----------------------------------------------------- */

    if (
        uvValue === null ||
        !Number.isFinite(uvValue)
    ) {

        uvValue =
            Number(
                record.data[0].uv_index
            );

    }


    if (
        !Number.isFinite(uvValue)
    ) {

        return;

    }


    if (
        selectedUVValue
    ) {

        selectedUVValue.textContent =
            uvValue.toFixed(1);

    }


    if (
        selectedUVCategory
    ) {

        selectedUVCategory.textContent =
            getUVCategory(
                uvValue
            );

    }


    /* -----------------------------------------------------
       CARD LOKASI
       Tetap nama kota, BUKAN koordinat.
    ----------------------------------------------------- */

    if (
        selectedLocation
    ) {

        selectedLocation.textContent =
            selectedCityName;

    }


    /* -----------------------------------------------------
       CARD VALID TIME
    ----------------------------------------------------- */

    updateSelectedTimeCard(
        record
    );

}


/* =========================================================
   KLIK PETA
========================================================= */

map.on(
    "click",
    function (e) {

        if (
            !uvData
        ) {

            return;

        }


        const record =
            uvData.data[
                currentTimeIndex
            ];


        if (
            !record
        ) {

            return;

        }


        const clickedLat =
            e.latlng.lat;


        const clickedLon =
            e.latlng.lng;


        const clickedUV =
            interpolateUV(
                clickedLat,
                clickedLon,
                record
            );


        if (
            clickedUV === null ||
            !Number.isFinite(clickedUV)
        ) {

            console.log(
                "Lokasi berada di luar grid UV."
            );

            return;

        }


        selectedLatitude =
            clickedLat;


        selectedLongitude =
            clickedLon;


        /* -------------------------------------------------
           CARI KOTA TERDEKAT
        ------------------------------------------------- */

        selectedCityName =
            getNearestCity(
                clickedLat,
                clickedLon
            );


        console.log(
            "=== LOKASI DIPILIH ==="
        );


        console.log(
            "Latitude:",
            clickedLat
        );


        console.log(
            "Longitude:",
            clickedLon
        );


        console.log(
            "Kota terdekat:",
            selectedCityName
        );


        console.log(
            "UV Index:",
            clickedUV
        );


        console.log(
            "Kategori:",
            getUVCategory(
                clickedUV
            )
        );


        /* -------------------------------------------------
           UPDATE CARD LOKASI
        ------------------------------------------------- */

        if (
            selectedLocation
        ) {

            selectedLocation.textContent =
                selectedCityName;

        }


        /* -------------------------------------------------
           UPDATE UV
        ------------------------------------------------- */

        if (
            selectedUVValue
        ) {

            selectedUVValue.textContent =
                clickedUV.toFixed(1);

        }


        if (
            selectedUVCategory
        ) {

            selectedUVCategory.textContent =
                getUVCategory(
                    clickedUV
                );

        }


        /* -------------------------------------------------
           UPDATE VALID TIME
        ------------------------------------------------- */

        updateSelectedTimeCard(
            record
        );

    }
);


/* =========================================================
   SIAPKAN DAFTAR TANGGAL
========================================================= */

function prepareUVDates() {

    if (
        !uvData
    ) {

        return;

    }


    const dates =
        new Set();


    uvData.data.forEach(
        record => {

            if (
                record &&
                record.date
            ) {

                dates.add(
                    record.date
                );

            }

        }
    );


    availableDates =
        Array.from(
            dates
        ).sort();


    console.log(
        "Jumlah tanggal:",
        availableDates.length
    );


    if (
        !uvDateSelect
    ) {

        console.warn(
            "Dropdown tanggal tidak ditemukan."
        );

        return;

    }


    uvDateSelect.innerHTML =
        "";


    availableDates.forEach(
        date => {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                date;


            const dateObject =
                new Date(
                    `${date}T00:00:00`
                );


            option.textContent =
                dateObject.toLocaleDateString(
                    "id-ID",
                    {
                        day: "2-digit",
                        month: "long",
                        year: "numeric"
                    }
                );


            uvDateSelect.appendChild(
                option
            );

        }
    );


    if (
        availableDates.length > 0
    ) {

        uvDateSelect.value =
            availableDates[0];


        loadUVDate(
            availableDates[0]
        );

    }

}


/* =========================================================
   LOAD DATA BERDASARKAN TANGGAL
========================================================= */

function loadUVDate(
    date
) {

    if (
        !uvData
    ) {

        return;

    }


    currentDateRecords =
        uvData.data.filter(
            record =>
                record.date === date
        );


    console.log(
        "Tanggal dipilih:",
        date
    );


    console.log(
        "Jumlah waktu:",
        currentDateRecords.length
    );


    if (
        currentDateRecords.length === 0
    ) {

        console.warn(
            "Tidak ada data UV pada tanggal:",
            date
        );

        return;

    }


    /* =====================================================
       SORT JAM
    ===================================================== */

    currentDateRecords.sort(
        (
            a,
            b
        ) =>
            a.time.localeCompare(
                b.time
            )
    );


    /* =====================================================
       SLIDER
    ===================================================== */

    if (
        uvTimeSlider
    ) {

        uvTimeSlider.min =
            0;


        uvTimeSlider.max =
            currentDateRecords.length - 1;


        uvTimeSlider.value =
            0;

    }


    /* =====================================================
       JAM AWAL
    ===================================================== */

    const firstRecord =
        currentDateRecords[0];


    const lastRecord =
        currentDateRecords[
            currentDateRecords.length - 1
        ];


    if (
        uvStartTime
    ) {

        uvStartTime.textContent =
            firstRecord.time;

    }


    if (
        uvEndTime
    ) {

        uvEndTime.textContent =
            lastRecord.time;

    }


    /* =====================================================
       CARI INDEX ASLI
    ===================================================== */

    const originalIndex =
        uvData.data.indexOf(
            firstRecord
        );


    if (
        originalIndex !== -1
    ) {

        setUVTime(
            originalIndex
        );

    }


    /* =====================================================
       UPDATE DISPLAY WAKTU
    ===================================================== */

    updateUVTimeDisplay(
        firstRecord.datetime
    );


    /* =====================================================
       UPDATE CARD TANGGAL + JAM
    ===================================================== */

    updateSelectedTimeCard(
        firstRecord
    );


    console.log(
        "Waktu pertama:",
        firstRecord.datetime
    );

}


/* =========================================================
   SET WAKTU UV
========================================================= */

function setUVTime(
    index
) {

    if (
        !uvData
    ) {

        console.log(
            "Data UV belum tersedia."
        );

        return;

    }


    if (
        index < 0 ||
        index >= uvData.data.length
    ) {

        console.log(
            "Index waktu tidak valid:",
            index
        );

        return;

    }


    currentTimeIndex =
        index;


    const record =
        uvData.data[
            index
        ];


    console.log(
        "Waktu UV sekarang:",
        record.datetime
    );


    drawUV();


    updateUVTimeDisplay(
        record.datetime
    );


    updateSelectedTimeCard(
        record
    );

}


/* =========================================================
   FORMAT JAM
========================================================= */

function formatUVTime(
    datetime
) {

    if (
        !datetime
    ) {

        return "--:--";

    }


    const parts =
        datetime.split(
            "T"
        );


    if (
        parts.length < 2
    ) {

        return "--:--";

    }


    return parts[1];

}


/* =========================================================
   FORMAT TANGGAL + JAM
========================================================= */

function updateUVTimeDisplay(
    datetime
) {

    if (
        !uvTimeDisplay ||
        !datetime
    ) {

        return;

    }


    const parts =
        datetime.split(
            "T"
        );


    if (
        parts.length < 2
    ) {

        return;

    }


    const date =
        new Date(
            `${parts[0]}T00:00:00`
        );


    const formattedDate =
        date.toLocaleDateString(
            "id-ID",
            {
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        );


    const time =
        parts[1];


    uvTimeDisplay.textContent =
        `${formattedDate} • ${time} WIB`;

}


/* =========================================================
   SLIDER
========================================================= */

if (
    uvTimeSlider
) {

    uvTimeSlider.addEventListener(
        "input",
        function () {

            updateUVFromSlider();

        }
    );

}


/* =========================================================
   UPDATE DARI SLIDER
========================================================= */

function updateUVFromSlider() {

    const index =
        Number(
            uvTimeSlider.value
        );


    const selectedRecord =
        currentDateRecords[index];


    if (
        !selectedRecord
    ) {

        return;

    }


    const originalIndex =
        uvData.data.indexOf(
            selectedRecord
        );


    if (
        originalIndex === -1
    ) {

        return;

    }


    setUVTime(
        originalIndex
    );


    updateUVTimeDisplay(
        selectedRecord.datetime
    );


    updateSelectedTimeCard(
        selectedRecord
    );

}


/* =========================================================
   DROPDOWN TANGGAL
========================================================= */

if (
    uvDateSelect
) {

    uvDateSelect.addEventListener(
        "change",
        function () {

            loadUVDate(
                this.value
            );

        }
    );

}


/* =========================================================
   ANIMASI UV
========================================================= */

let uvAnimation =
    null;


let isUVPlaying =
    false;


/* =========================================================
   BUTTON PLAY
========================================================= */

if (
    uvPlayButton
) {

    uvPlayButton.addEventListener(
        "click",
        function () {

            if (
                isUVPlaying
            ) {

                stopUVAnimation();

            } else {

                startUVAnimation();

            }

        }
    );

}


/* =========================================================
   MULAI ANIMASI
========================================================= */

function startUVAnimation() {

    if (
        !currentDateRecords ||
        currentDateRecords.length === 0
    ) {

        console.log(
            "Data waktu UV belum tersedia."
        );

        return;

    }


    isUVPlaying =
        true;


    if (
        uvPlayButton
    ) {

        uvPlayButton.innerHTML =
            "⏸ <span>Jeda</span>";

    }


    let currentIndex =
        Number(
            uvTimeSlider.value
        );


    uvAnimation =
        setInterval(
            function () {

                currentIndex++;


                if (
                    currentIndex >=
                    currentDateRecords.length
                ) {

                    currentIndex =
                        0;

                }


                uvTimeSlider.value =
                    currentIndex;


                updateUVFromSlider();

            },

            1500
        );

}


/* =========================================================
   STOP ANIMASI
========================================================= */

function stopUVAnimation() {

    if (
        uvAnimation
    ) {

        clearInterval(
            uvAnimation
        );

    }


    uvAnimation =
        null;


    isUVPlaying =
        false;


    if (
        uvPlayButton
    ) {

        uvPlayButton.innerHTML =
            "▶ <span>Putar</span>";

    }

}


/* =========================================================
   DEBUG DATA UV
========================================================= */

function debugCurrentUV() {

    if (
        !uvData
    ) {

        console.log(
            "uvData belum tersedia."
        );

        return;

    }


    const record =
        uvData.data[
            currentTimeIndex
        ];


    console.log(
        "=============================="
    );


    console.log(
        "DEBUG UV"
    );


    console.log(
        "Datetime:",
        record.datetime
    );


    console.log(
        "Date:",
        record.date
    );


    console.log(
        "Time:",
        record.time
    );


    console.log(
        "Jumlah titik:",
        record.data.length
    );


    const values =
        record.data.map(
            point =>
                Number(
                    point.uv_index
                )
        );


    console.log(
        "UV minimum:",
        Math.min(
            ...values
        )
    );


    console.log(
        "UV maximum:",
        Math.max(
            ...values
        )
    );


    console.log(
        "UV rata-rata:",
        values.reduce(
            (
                sum,
                value
            ) =>
                sum + value,
            0
        ) /
        values.length
    );


    console.log(
        "=============================="
    );

}

/* =========================================================
   SEARCH KOTA
========================================================= */

const citySearch = document.getElementById("city-search");


if (citySearch) {

    citySearch.addEventListener("keydown", function (e) {

        if (e.key !== "Enter") {
            return;
        }

        const keyword = this.value
            .trim()
            .toLowerCase();

        if (!keyword) {
            return;
        }


        /* -------------------------------------------------
           CARI KOTA
        ------------------------------------------------- */

        const foundCity = cityLocations.find(
            city =>
                city.name
                    .toLowerCase()
                    .includes(keyword)
        );


        if (!foundCity) {

            alert(
                "Kota tidak ditemukan."
            );

            return;

        }


        /* -------------------------------------------------
           SIMPAN KOTA TERPILIH
        ------------------------------------------------- */

        selectedCityName =
            foundCity.name;

        selectedLatitude =
            foundCity.latitude;

        selectedLongitude =
            foundCity.longitude;


        /* -------------------------------------------------
           PINDAHKAN PETA KE KOTA
        ------------------------------------------------- */

        map.setView(
            [
                foundCity.latitude,
                foundCity.longitude
            ],
            9
        );


        /* -------------------------------------------------
           AMBIL RECORD WAKTU SEKARANG
        ------------------------------------------------- */

        if (
            uvData &&
            uvData.data &&
            uvData.data[currentTimeIndex]
        ) {

            const record =
                uvData.data[currentTimeIndex];


            /* ---------------------------------------------
               HITUNG UV DI LOKASI KOTA
            --------------------------------------------- */

            const uvValue =
                interpolateUV(
                    foundCity.latitude,
                    foundCity.longitude,
                    record
                );


            if (
                uvValue !== null &&
                Number.isFinite(uvValue)
            ) {

                selectedUVValue.textContent =
                    uvValue.toFixed(1);


                selectedUVCategory.textContent =
                    getUVCategory(
                        uvValue
                    );

            }


            /* ---------------------------------------------
               UPDATE CARD LOKASI
            --------------------------------------------- */

            selectedLocation.textContent =
                foundCity.name;


            /* ---------------------------------------------
               UPDATE VALID TIME
            --------------------------------------------- */

            updateSelectedTimeCard(
                record
            );

        }


        console.log(
            "=== SEARCH KOTA ==="
        );

        console.log(
            "Kota:",
            foundCity.name
        );

        console.log(
            "Latitude:",
            foundCity.latitude
        );

        console.log(
            "Longitude:",
            foundCity.longitude
        );

    });

}