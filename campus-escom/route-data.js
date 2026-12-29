export const ROUTE_GEO={
  "descripcion": "ESCOM · proyección afín métrica; control interno OSM/Esri, no levantamiento. Ver calibracion/puntos.json y FUENTES.md.",
  "plano": "plano_2d.png",
  "ancho": 1220,
  "alto": 1420,
  "metrosPorUnidad": 1.01585589,
  "superiorIzquierda": [
    19.5064146426,
    -99.1481937559
  ],
  "superiorDerecha": [
    19.5063422988,
    -99.1452255478
  ],
  "inferiorIzquierda": [
    19.5031912619,
    -99.1481660085
  ],
  "calibracion": {
    "fechaConsulta": "2026-10-20",
    "proveedor": "Esri World Imagery (teselas z19) / OpenStreetMap",
    "puntos": "calibracion/puntos.json",
    "matrizAfinEsteNorte": [
      [
        1.0211766398388482,
        -0.026404197765262098
      ],
      [
        0.008201653070029413,
        -1.0107749393181746
      ],
      [
        -0.05693636852506764,
        -0.42316198951734313
      ]
    ],
    "origen": [
      19.504703075069635,
      -99.14671897888184
    ],
    "rmsMetros": 0.816,
    "maximoMetros": 1.4674,
    "independiente": false,
    "incertidumbreAbsolutaMetros": [
      5,
      12
    ],
    "advertencia": "Residuos internos entre esquinas OSM y cubierta satelital, NO precisión absoluta. Paralaje de cubierta, antigüedad no determinada de mosaico y trazado manual. Sin medidas de campo; alturas, accesos y detalles aproximados.",
    "encuadre": {
      "xMin": -150,
      "xMax": 155,
      "zMin": -185,
      "zMax": 170,
      "pxPorMetro": 4
    },
    "teselas": {
      "zoom": 19,
      "x": 117748,
      "y": 233170,
      "size": 1536
    },
    "urlImagen": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer",
    "referenciaMercator": [
      -11036962.27055292,
      2214447.591821309
    ],
    "cosLatitud": 0.9426167278766954
  }
};
export const BASE_ROUTES={
  "version": 1,
  "unidad": "escom",
  "nodos": [
    {
      "id": "n1",
      "x": 140.063,
      "z": -68.121,
      "lat": 19.50528459,
      "lon": -99.14536178,
      "nivel": 0,
      "tipo": "acceso"
    },
    {
      "id": "n2",
      "x": 114.842,
      "z": -50.755,
      "lat": 19.50513289,
      "lon": -99.14560587,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n3",
      "x": 88.665,
      "z": -51.463,
      "lat": 19.50514552,
      "lon": -99.14586067,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n4",
      "x": 70.722,
      "z": -47.932,
      "lat": 19.50511772,
      "lon": -99.14603501,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n5",
      "x": 63.189,
      "z": -36.597,
      "lat": 19.50501658,
      "lon": -99.14610744,
      "nivel": 0,
      "tipo": "acceso"
    },
    {
      "id": "n6",
      "x": 56.546,
      "z": -33.082,
      "lat": 19.50498624,
      "lon": -99.14617181,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n7",
      "x": 50.399,
      "z": -22.619,
      "lat": 19.5048927,
      "lon": -99.14623081,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n8",
      "x": 53.691,
      "z": -30.778,
      "lat": 19.504966,
      "lon": -99.14619942,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n9",
      "x": 53.691,
      "z": -32.078,
      "lat": 19.50497781,
      "lon": -99.14619952,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n10",
      "x": 51.458,
      "z": -72.936,
      "lat": 19.50534932,
      "lon": -99.14622444,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n11",
      "x": 50.158,
      "z": -74.236,
      "lat": 19.50536144,
      "lon": -99.14623719,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n12",
      "x": 10.544,
      "z": -92.565,
      "lat": 19.50553726,
      "lon": -99.14662414,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n13",
      "x": 9.244,
      "z": -92.565,
      "lat": 19.50553757,
      "lon": -99.1466368,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n14",
      "x": -11.209,
      "z": -48.868,
      "lat": 19.50514565,
      "lon": -99.14683243,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n15",
      "x": 8.8745,
      "z": -37.4518,
      "lat": 19.50503723,
      "lon": -99.14663608,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n16",
      "x": 31.5995,
      "z": -24.534,
      "lat": 19.50491455,
      "lon": -99.14641392,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n17",
      "x": 23.116,
      "z": -23.02,
      "lat": 19.50490281,
      "lon": -99.14649636,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n18",
      "x": 8.546,
      "z": -27.651,
      "lat": 19.50494832,
      "lon": -99.14663851,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n19",
      "x": -0.558,
      "z": -26.578,
      "lat": 19.50494073,
      "lon": -99.14672703,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n20",
      "x": -11.818,
      "z": -31.575,
      "lat": 19.50498878,
      "lon": -99.146837,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n21",
      "x": -24.449,
      "z": -37.37,
      "lat": 19.50504439,
      "lon": -99.14696038,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n22",
      "x": -30.05,
      "z": -26.365,
      "lat": 19.50494579,
      "lon": -99.14701402,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n23",
      "x": -35.384,
      "z": -14.252,
      "lat": 19.50483707,
      "lon": -99.14706499,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n24",
      "x": -26.9825,
      "z": 3.1989,
      "lat": 19.50467663,
      "lon": -99.14698186,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n25",
      "x": -26.4233,
      "z": 4.3604,
      "lat": 19.50466595,
      "lon": -99.14697633,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n26",
      "x": -35.805,
      "z": 7.823,
      "lat": 19.50463673,
      "lon": -99.14706736,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n27",
      "x": -46.0334,
      "z": 10.1686,
      "lat": 19.50461786,
      "lon": -99.14716672,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n28",
      "x": -51.9673,
      "z": 22.5512,
      "lat": 19.50450684,
      "lon": -99.1472235,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n29",
      "x": -57.9562,
      "z": 35.0485,
      "lat": 19.50439478,
      "lon": -99.1472808,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n30",
      "x": -63.7814,
      "z": 47.2042,
      "lat": 19.50428579,
      "lon": -99.14733654,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n31",
      "x": -65.123,
      "z": 50.61,
      "lat": 19.50425518,
      "lon": -99.14734933,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n32",
      "x": -70.426,
      "z": 59.338,
      "lat": 19.50417719,
      "lon": -99.14740026,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n33",
      "x": -78.252,
      "z": 72.908,
      "lat": 19.50405583,
      "lon": -99.14747536,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n34",
      "x": -89.705,
      "z": 91.863,
      "lat": 19.50388644,
      "lon": -99.14758534,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n35",
      "x": -110.373,
      "z": 91.568,
      "lat": 19.50389402,
      "lon": -99.1477865,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n36",
      "x": -118.675,
      "z": 95.683,
      "lat": 19.50385863,
      "lon": -99.14786697,
      "nivel": 0,
      "tipo": "acceso"
    },
    {
      "id": "n37",
      "x": -13.428,
      "z": -26.1895,
      "lat": 19.50494026,
      "lon": -99.14685225,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n38",
      "x": 40.4797,
      "z": -3.4858,
      "lat": 19.50472132,
      "lon": -99.14632585,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n39",
      "x": 34.5392,
      "z": 9.0363,
      "lat": 19.50460903,
      "lon": -99.14638269,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n40",
      "x": 27.804,
      "z": 24.51,
      "lat": 19.50447013,
      "lon": -99.14644702,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n41",
      "x": 26.504,
      "z": 24.51,
      "lat": 19.50447044,
      "lon": -99.14645967,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n42",
      "x": 24.3929,
      "z": 24.0801,
      "lat": 19.50447484,
      "lon": -99.14648025,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n43",
      "x": 24.142,
      "z": 25.89,
      "lat": 19.50445847,
      "lon": -99.14648255,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n44",
      "x": 23.73,
      "z": 25.89,
      "lat": 19.50445857,
      "lon": -99.14648656,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n45",
      "x": 22.842,
      "z": 25.89,
      "lat": 19.50445878,
      "lon": -99.1464952,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n46",
      "x": 18.9031,
      "z": 25.4378,
      "lat": 19.50446382,
      "lon": -99.14653357,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n47",
      "x": 22.894,
      "z": 26.732,
      "lat": 19.50445112,
      "lon": -99.14649463,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n48",
      "x": 22.894,
      "z": 27.8033,
      "lat": 19.50444139,
      "lon": -99.14649455,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n49",
      "x": 22.894,
      "z": 28.032,
      "lat": 19.50443931,
      "lon": -99.14649453,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n50",
      "x": 19.9357,
      "z": 34.053,
      "lat": 19.50438535,
      "lon": -99.14652285,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n51",
      "x": 14.4384,
      "z": 45.2415,
      "lat": 19.50428506,
      "lon": -99.14657547,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n52",
      "x": 8.4817,
      "z": 57.7553,
      "lat": 19.50417285,
      "lon": -99.14663247,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n53",
      "x": 1.4965,
      "z": 72.4294,
      "lat": 19.50404126,
      "lon": -99.1466993,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n54",
      "x": -1.976,
      "z": 80.343,
      "lat": 19.50397023,
      "lon": -99.14673247,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n55",
      "x": -3.276,
      "z": 81.643,
      "lat": 19.50395874,
      "lon": -99.14674502,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n56",
      "x": -5.743,
      "z": 82.607,
      "lat": 19.50395057,
      "lon": -99.14676895,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n57",
      "x": -8.878,
      "z": 82.791,
      "lat": 19.50394964,
      "lon": -99.14679945,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n58",
      "x": -15.605,
      "z": 96.889,
      "lat": 19.50382323,
      "lon": -99.14686381,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n59",
      "x": -21.766,
      "z": 109.023,
      "lat": 19.50371451,
      "lon": -99.14692282,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n60",
      "x": -27.378,
      "z": 121.422,
      "lat": 19.50360326,
      "lon": -99.14697647,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n61",
      "x": -33.028,
      "z": 1.279,
      "lat": 19.50469549,
      "lon": -99.14704084,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n62",
      "x": -25.2897,
      "z": 3.7365,
      "lat": 19.50467135,
      "lon": -99.14696534,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n63",
      "x": 23.492,
      "z": 26.54,
      "lat": 19.50445272,
      "lon": -99.14648883,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n64",
      "x": -7.043,
      "z": 82.607,
      "lat": 19.50395088,
      "lon": -99.14678161,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n65",
      "x": -17.263,
      "z": 78.081,
      "lat": 19.5039944,
      "lon": -99.14688142,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n66",
      "x": -17.263,
      "z": 76.781,
      "lat": 19.5040062,
      "lon": -99.14688152,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n67",
      "x": -8.6133,
      "z": 49.0838,
      "lat": 19.50425564,
      "lon": -99.14679951,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n68",
      "x": -1.786,
      "z": 27.222,
      "lat": 19.50445252,
      "lon": -99.14673477,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n69",
      "x": 2.915,
      "z": 17.245,
      "lat": 19.504542,
      "lon": -99.14668981,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n70",
      "x": 4.215,
      "z": 15.945,
      "lat": 19.50455349,
      "lon": -99.14667726,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n71",
      "x": 13.733,
      "z": 12.867,
      "lat": 19.50457918,
      "lon": -99.14658487,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n72",
      "x": 4.394,
      "z": 8.934,
      "lat": 19.50461711,
      "lon": -99.14667606,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n73",
      "x": -57.396,
      "z": 49.809,
      "lat": 19.50426062,
      "lon": -99.1472742,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n74",
      "x": -50.3587,
      "z": 52.865,
      "lat": 19.50423121,
      "lon": -99.14720547,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n75",
      "x": -4.241,
      "z": 50.4396,
      "lat": 19.50424229,
      "lon": -99.14675685,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n76",
      "x": -12.731,
      "z": 47.807,
      "lat": 19.50426821,
      "lon": -99.14683968,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n77",
      "x": -36.529,
      "z": 128.343,
      "lat": 19.50354259,
      "lon": -99.14706498,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n78",
      "x": -50.546,
      "z": 123.419,
      "lat": 19.50359063,
      "lon": -99.14720178,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n79",
      "x": -64.28,
      "z": 117.652,
      "lat": 19.50364625,
      "lon": -99.14733589,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n80",
      "x": -77.734,
      "z": 111.321,
      "lat": 19.50370692,
      "lon": -99.14746731,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n81",
      "x": -18.568,
      "z": -48.94,
      "lat": 19.50514805,
      "lon": -99.14690405,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n82",
      "x": -11.778,
      "z": -49.506,
      "lat": 19.50515158,
      "lon": -99.14683801,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n83",
      "x": -5.301,
      "z": -63.139,
      "lat": 19.50527383,
      "lon": -99.14677604,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n84",
      "x": -5.301,
      "z": -64.439,
      "lat": 19.50528563,
      "lon": -99.14677615,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n85",
      "x": -10.0369,
      "z": -66.0583,
      "lat": 19.50530146,
      "lon": -99.14682236,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n86",
      "x": -3.99,
      "z": -79.672,
      "lat": 19.50542364,
      "lon": -99.14676458,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n87",
      "x": 2.734,
      "z": -93.213,
      "lat": 19.50554499,
      "lon": -99.1467002,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n88",
      "x": 8.617,
      "z": -105.062,
      "lat": 19.50565119,
      "lon": -99.14664387,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n89",
      "x": 15.062,
      "z": -118.317,
      "lat": 19.50577001,
      "lon": -99.14658219,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n90",
      "x": 17.631,
      "z": -129.244,
      "lat": 19.50586862,
      "lon": -99.14655804,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n91",
      "x": -6.879,
      "z": -97.417,
      "lat": 19.50558545,
      "lon": -99.14679408,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n92",
      "x": -14.022,
      "z": -100.294,
      "lat": 19.50561326,
      "lon": -99.14686382,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n93",
      "x": -24.168,
      "z": -106.711,
      "lat": 19.50567394,
      "lon": -99.14696306,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n94",
      "x": -33.198,
      "z": -114.829,
      "lat": 19.50574979,
      "lon": -99.14705157,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n95",
      "x": -36.699,
      "z": -125.04,
      "lat": 19.50584333,
      "lon": -99.14708644,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n96",
      "x": 11.093,
      "z": -138.819,
      "lat": 19.50595711,
      "lon": -99.14662242,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n97",
      "x": 3.161,
      "z": -146.408,
      "lat": 19.5060279,
      "lon": -99.1467002,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n98",
      "x": -4.226,
      "z": -153.176,
      "lat": 19.50609111,
      "lon": -99.14677262,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n99",
      "x": 61.069,
      "z": -47.123,
      "lat": 19.50511266,
      "lon": -99.14612889,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n100",
      "x": 68.088,
      "z": -63.177,
      "lat": 19.50525677,
      "lon": -99.14606184,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n101",
      "x": 80.623,
      "z": -79.655,
      "lat": 19.50540341,
      "lon": -99.14594114,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n102",
      "x": 91.712,
      "z": -87.741,
      "lat": 19.5054742,
      "lon": -99.14583385,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n103",
      "x": -109.69,
      "z": 75.122,
      "lat": 19.50404319,
      "lon": -99.14778113,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n104",
      "x": -107.648,
      "z": 61.146,
      "lat": 19.5041696,
      "lon": -99.14776235,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n105",
      "x": -96.203,
      "z": 43.026,
      "lat": 19.50433142,
      "lon": -99.14765239,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n106",
      "x": -83.581,
      "z": 15.687,
      "lat": 19.50457666,
      "lon": -99.14753169,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n107",
      "x": -69.847,
      "z": -12.795,
      "lat": 19.50483202,
      "lon": -99.14740026,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n108",
      "x": -57.236,
      "z": -38.742,
      "lat": 19.50506462,
      "lon": -99.14727956,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n109",
      "x": -46.021,
      "z": -62.424,
      "lat": 19.505277,
      "lon": -99.14717227,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n110",
      "x": -29.814,
      "z": -82.038,
      "lat": 19.50545125,
      "lon": -99.14701608,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n111",
      "x": -27.883,
      "z": -86.549,
      "lat": 19.50549175,
      "lon": -99.14699764,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n112",
      "x": -27.883,
      "z": -87.849,
      "lat": 19.50550355,
      "lon": -99.14699774,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n113",
      "x": -31.6878,
      "z": -88.9117,
      "lat": 19.5055141,
      "lon": -99.14703485,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n114",
      "x": -27.262,
      "z": -30.336,
      "lat": 19.50498119,
      "lon": -99.1469872,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n115",
      "x": -56.0809,
      "z": 31.8448,
      "lat": 19.50442343,
      "lon": -99.1472628,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n116",
      "x": 22.7721,
      "z": -6.661,
      "lat": 19.50475435,
      "lon": -99.14649843,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n117",
      "x": -4.3591,
      "z": 49.9908,
      "lat": 19.50424639,
      "lon": -99.14675804,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n118",
      "x": -12.824,
      "z": -9.272,
      "lat": 19.5047865,
      "lon": -99.14684505,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n119",
      "x": -50.3526,
      "z": 52.1613,
      "lat": 19.50423759,
      "lon": -99.14720547,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n120",
      "x": 8.916,
      "z": -39.356,
      "lat": 19.50505451,
      "lon": -99.14663583,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n121",
      "x": 33.239,
      "z": -82.315,
      "lat": 19.50543881,
      "lon": -99.14640248,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n122",
      "x": -117.684,
      "z": 75.331,
      "lat": 19.50404319,
      "lon": -99.14785891,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n123",
      "x": -29.316,
      "z": -83.466,
      "lat": 19.50546409,
      "lon": -99.14701134,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n124",
      "x": 2.4328,
      "z": -21.4355,
      "lat": 19.50489333,
      "lon": -99.14669752,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n125",
      "x": -37.073,
      "z": 24.4963,
      "lat": 19.50448564,
      "lon": -99.14707839,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n126",
      "x": -2.378,
      "z": 37.0947,
      "lat": 19.50436302,
      "lon": -99.14673976,
      "nivel": 0,
      "tipo": "entrada"
    },
    {
      "id": "n127",
      "x": 8.3375,
      "z": -37.757,
      "lat": 19.50504013,
      "lon": -99.14664133,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n128",
      "x": 4.5093,
      "z": -27.1752,
      "lat": 19.50494495,
      "lon": -99.14667776,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n129",
      "x": -30.9375,
      "z": -5.016,
      "lat": 19.50475216,
      "lon": -99.14702099,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n130",
      "x": -28.7055,
      "z": -0.3799,
      "lat": 19.50470953,
      "lon": -99.14699891,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n131",
      "x": -27.4281,
      "z": 2.2734,
      "lat": 19.50468514,
      "lon": -99.14698627,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n132",
      "x": -29.3175,
      "z": 5.4286,
      "lat": 19.50465694,
      "lon": -99.14700441,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n133",
      "x": -35.6141,
      "z": 7.7525,
      "lat": 19.50463733,
      "lon": -99.14706551,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n134",
      "x": -36.4526,
      "z": 7.9715,
      "lat": 19.50463554,
      "lon": -99.14707365,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n135",
      "x": -2.6401,
      "z": -22.956,
      "lat": 19.50490834,
      "lon": -99.14674701,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n136",
      "x": 49.6748,
      "z": -22.4812,
      "lat": 19.50489162,
      "lon": -99.14623785,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n137",
      "x": -28.1855,
      "z": 3.5383,
      "lat": 19.50467383,
      "lon": -99.14699354,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n138",
      "x": -30.9416,
      "z": 2.2524,
      "lat": 19.50468616,
      "lon": -99.14702046,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n139",
      "x": -30.7337,
      "z": 2.0076,
      "lat": 19.50468833,
      "lon": -99.14701846,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n140",
      "x": -27.8225,
      "z": 2.9321,
      "lat": 19.50467925,
      "lon": -99.14699006,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n141",
      "x": -8.9328,
      "z": 50.1069,
      "lat": 19.50424642,
      "lon": -99.14680254,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n142",
      "x": -5.766,
      "z": 39.9664,
      "lat": 19.50433775,
      "lon": -99.14677251,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n143",
      "x": -1.7948,
      "z": 27.2503,
      "lat": 19.50445227,
      "lon": -99.14673486,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n144",
      "x": 8.4081,
      "z": 10.6245,
      "lat": 19.50460081,
      "lon": -99.14663686,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n145",
      "x": -5.5878,
      "z": 50.022,
      "lat": 19.5042464,
      "lon": -99.14676999,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n146",
      "x": -40.4703,
      "z": 24.0526,
      "lat": 19.50449048,
      "lon": -99.14711149,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n147",
      "x": -48.5635,
      "z": 22.9957,
      "lat": 19.50450199,
      "lon": -99.14719034,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n148",
      "x": -48.7819,
      "z": 22.9672,
      "lat": 19.5045023,
      "lon": -99.14719246,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n149",
      "x": 38.529,
      "z": -20.36,
      "lat": 19.504875,
      "lon": -99.14634616,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n150",
      "x": -17.592,
      "z": -11.814,
      "lat": 19.50481072,
      "lon": -99.14689165,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n151",
      "x": -18.992,
      "z": -11.814,
      "lat": 19.50481105,
      "lon": -99.14690527,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n152",
      "x": 5.433,
      "z": -0.013,
      "lat": 19.5046981,
      "lon": -99.14666665,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n153",
      "x": 5.433,
      "z": 1.387,
      "lat": 19.50468539,
      "lon": -99.14666654,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n154",
      "x": -1.786,
      "z": 27.172,
      "lat": 19.50445298,
      "lon": -99.14673478,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n155",
      "x": -2.9606,
      "z": 37.5885,
      "lat": 19.50435867,
      "lon": -99.1467454,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n156",
      "x": -53.514,
      "z": 47.623,
      "lat": 19.50427955,
      "lon": -99.14723659,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n157",
      "x": -18.001,
      "z": 50.337,
      "lat": 19.50424649,
      "lon": -99.14689077,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n158",
      "x": -49.2084,
      "z": 38.6815,
      "lat": 19.50435972,
      "lon": -99.14719539,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n159",
      "x": -49.456,
      "z": 38.589,
      "lat": 19.50436062,
      "lon": -99.1471978,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n160",
      "x": -53.514,
      "z": 46.223,
      "lat": 19.50429226,
      "lon": -99.1472367,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n161",
      "x": -41.8394,
      "z": 26.339,
      "lat": 19.50447004,
      "lon": -99.14712464,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n162",
      "x": -48.756,
      "z": 37.889,
      "lat": 19.50436681,
      "lon": -99.14719105,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n163",
      "x": -31.303,
      "z": -2.498,
      "lat": 19.50472938,
      "lon": -99.14702435,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n164",
      "x": -35.755,
      "z": 7.123,
      "lat": 19.50464308,
      "lon": -99.14706693,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n165",
      "x": 2.865,
      "z": 17.295,
      "lat": 19.50454156,
      "lon": -99.14669029,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n166",
      "x": -42.153,
      "z": 39.584,
      "lat": 19.50434985,
      "lon": -99.14712665,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n167",
      "x": -40.7396,
      "z": 37.2271,
      "lat": 19.50437092,
      "lon": -99.14711308,
      "nivel": 0,
      "tipo": "entrada",
      "nombre": "Laboratorios · acceso poniente al pasillo 3–4"
    },
    {
      "id": "n168",
      "x": -28.4813,
      "z": 41.5278,
      "lat": 19.50432896,
      "lon": -99.14699345,
      "nivel": 0,
      "tipo": "cruce",
      "nombre": "Laboratorios · pasillo interior transversal"
    },
    {
      "id": "n169",
      "x": -16.223,
      "z": 45.8285,
      "lat": 19.504287,
      "lon": -99.14687382,
      "nivel": 0,
      "tipo": "entrada",
      "nombre": "Laboratorios · acceso oriente al pasillo 3–4"
    },
    {
      "id": "n170",
      "x": -8.4485,
      "z": 48.5561,
      "lat": 19.50426039,
      "lon": -99.14679795,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n171",
      "x": -47.0366,
      "z": 35.0179,
      "lat": 19.50439247,
      "lon": -99.14717454,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n172",
      "x": -41.294,
      "z": 37.0326,
      "lat": 19.50437281,
      "lon": -99.14711849,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n173",
      "x": -13.7186,
      "z": 46.7071,
      "lat": 19.50427843,
      "lon": -99.14684938,
      "nivel": 0,
      "tipo": "cruce"
    },
    {
      "id": "n174",
      "x": -18.2055,
      "z": -17.1232,
      "nivel": 0,
      "tipo": "cruce",
      "lat": 19.50485907,
      "lon": -99.14689803
    },
    {
      "id": "n175",
      "x": 4.5258,
      "z": -3.6341,
      "nivel": 0,
      "tipo": "cruce",
      "lat": 19.5047312,
      "lon": -99.14667576
    },
    {
      "id": "n176",
      "x": 9.9332,
      "z": -13.8967,
      "nivel": 0,
      "tipo": "cruce",
      "lat": 19.5048231,
      "lon": -99.14662394
    }
  ],
  "aristas": [
    {
      "de": "n1",
      "a": "n2",
      "metros": 30.64,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n2",
      "a": "n3",
      "metros": 26.74,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n3",
      "a": "n4",
      "metros": 18.53,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n4",
      "a": "n5",
      "metros": 13.57,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n5",
      "a": "n6",
      "metros": 7.54,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n6",
      "a": "n7",
      "metros": 12.1,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n7",
      "a": "n8",
      "metros": 8.79,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n8",
      "a": "n9",
      "metros": 1.31,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n9",
      "a": "n10",
      "metros": 41.39,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n10",
      "a": "n11",
      "metros": 1.9,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n11",
      "a": "n12",
      "metros": 45.02,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n12",
      "a": "n13",
      "metros": 1.33,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n13",
      "a": "n14",
      "metros": 48.16,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n14",
      "a": "n127",
      "metros": 23.21,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n127",
      "a": "n15",
      "metros": 0.64,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n15",
      "a": "n16",
      "metros": 26.99,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n16",
      "a": "n17",
      "metros": 8.74,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n17",
      "a": "n18",
      "metros": 15.74,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n18",
      "a": "n128",
      "metros": 4.13,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n128",
      "a": "n19",
      "metros": 5.19,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n19",
      "a": "n20",
      "metros": 12.7,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n20",
      "a": "n21",
      "metros": 14.33,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n21",
      "a": "n22",
      "metros": 12.32,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n22",
      "a": "n23",
      "metros": 13.22,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n23",
      "a": "n129",
      "metros": 10.51,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n129",
      "a": "n130",
      "metros": 5.28,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n130",
      "a": "n131",
      "metros": 3.02,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n131",
      "a": "n24",
      "metros": 1.05,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n24",
      "a": "n25",
      "metros": 1.32,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n25",
      "a": "n132",
      "metros": 3.11,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n132",
      "a": "n133",
      "metros": 6.77,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n133",
      "a": "n26",
      "metros": 0.21,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n26",
      "a": "n134",
      "metros": 0.67,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n134",
      "a": "n27",
      "metros": 9.95,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n27",
      "a": "n28",
      "metros": 13.7,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n28",
      "a": "n29",
      "metros": 13.83,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n29",
      "a": "n30",
      "metros": 13.45,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n30",
      "a": "n31",
      "metros": 3.66,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n31",
      "a": "n32",
      "metros": 10.18,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n32",
      "a": "n33",
      "metros": 15.62,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n33",
      "a": "n34",
      "metros": 22.08,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n34",
      "a": "n35",
      "metros": 21.1,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n35",
      "a": "n36",
      "metros": 9.31,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n19",
      "a": "n135",
      "metros": 4.17,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n8",
      "a": "n136",
      "metros": 9.2,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n136",
      "a": "n38",
      "metros": 21.06,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n38",
      "a": "n39",
      "metros": 13.83,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n39",
      "a": "n40",
      "metros": 16.85,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n40",
      "a": "n41",
      "metros": 1.33,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n41",
      "a": "n42",
      "metros": 2.21,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n42",
      "a": "n43",
      "metros": 1.84,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n43",
      "a": "n44",
      "metros": 0.42,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n44",
      "a": "n45",
      "metros": 0.91,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n45",
      "a": "n46",
      "metros": 4.06,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n46",
      "a": "n47",
      "metros": 4.32,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n47",
      "a": "n48",
      "metros": 1.08,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n48",
      "a": "n49",
      "metros": 0.23,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n49",
      "a": "n50",
      "metros": 6.69,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n50",
      "a": "n51",
      "metros": 12.44,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n51",
      "a": "n52",
      "metros": 13.83,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n52",
      "a": "n53",
      "metros": 16.22,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n53",
      "a": "n54",
      "metros": 8.63,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n54",
      "a": "n55",
      "metros": 1.83,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n55",
      "a": "n56",
      "metros": 2.67,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n56",
      "a": "n57",
      "metros": 3.2,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n57",
      "a": "n58",
      "metros": 15.59,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n58",
      "a": "n59",
      "metros": 13.58,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n59",
      "a": "n60",
      "metros": 13.59,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n25",
      "a": "n137",
      "metros": 2.01,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n137",
      "a": "n138",
      "metros": 3.14,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n138",
      "a": "n61",
      "metros": 2.37,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n61",
      "a": "n139",
      "metros": 2.48,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n139",
      "a": "n140",
      "metros": 3.14,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n140",
      "a": "n24",
      "metros": 0.91,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n24",
      "a": "n62",
      "metros": 1.83,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n42",
      "a": "n44",
      "metros": 1.93,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n44",
      "a": "n63",
      "metros": 0.69,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n63",
      "a": "n48",
      "metros": 1.4,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n48",
      "a": "n50",
      "metros": 6.9,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n50",
      "a": "n54",
      "metros": 51.12,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n56",
      "a": "n64",
      "metros": 1.33,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n64",
      "a": "n65",
      "metros": 11.53,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n65",
      "a": "n66",
      "metros": 1.31,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n66",
      "a": "n141",
      "metros": 27.96,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n141",
      "a": "n67",
      "metros": 1.07,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n67",
      "a": "n170",
      "metros": 0.55,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n170",
      "a": "n142",
      "metros": 9.01,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n142",
      "a": "n143",
      "metros": 13.33,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n143",
      "a": "n68",
      "metros": 0.03,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n68",
      "a": "n69",
      "metros": 11.01,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n69",
      "a": "n70",
      "metros": 1.83,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n70",
      "a": "n71",
      "metros": 10.1,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n71",
      "a": "n144",
      "metros": 5.96,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n144",
      "a": "n72",
      "metros": 4.49,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n30",
      "a": "n73",
      "metros": 7.11,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n73",
      "a": "n74",
      "metros": 7.91,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n52",
      "a": "n54",
      "metros": 24.85,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n66",
      "a": "n75",
      "metros": 29.32,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n75",
      "a": "n145",
      "metros": 1.45,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n145",
      "a": "n67",
      "metros": 3.26,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n67",
      "a": "n76",
      "metros": 4.44,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n60",
      "a": "n77",
      "metros": 11.47,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n77",
      "a": "n78",
      "metros": 15.3,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n78",
      "a": "n79",
      "metros": 15.36,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n79",
      "a": "n80",
      "metros": 15.34,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n80",
      "a": "n34",
      "metros": 23.48,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n21",
      "a": "n81",
      "metros": 12.95,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n81",
      "a": "n82",
      "metros": 6.93,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n82",
      "a": "n83",
      "metros": 15.07,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n83",
      "a": "n84",
      "metros": 1.31,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n84",
      "a": "n85",
      "metros": 5.15,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n85",
      "a": "n86",
      "metros": 14.87,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n86",
      "a": "n87",
      "metros": 15.09,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n87",
      "a": "n88",
      "metros": 13.2,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n88",
      "a": "n89",
      "metros": 14.71,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n89",
      "a": "n90",
      "metros": 11.25,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n87",
      "a": "n91",
      "metros": 10.82,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n91",
      "a": "n92",
      "metros": 7.94,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n92",
      "a": "n93",
      "metros": 12.4,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n93",
      "a": "n94",
      "metros": 12.54,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n94",
      "a": "n95",
      "metros": 11.02,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n90",
      "a": "n96",
      "metros": 11.93,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n96",
      "a": "n97",
      "metros": 11.33,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n97",
      "a": "n98",
      "metros": 10.34,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n6",
      "a": "n99",
      "metros": 14.76,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n99",
      "a": "n100",
      "metros": 17.5,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n100",
      "a": "n101",
      "metros": 20.64,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n101",
      "a": "n102",
      "metros": 13.73,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n35",
      "a": "n103",
      "metros": 16.6,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n103",
      "a": "n104",
      "metros": 14.19,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n104",
      "a": "n105",
      "metros": 21.37,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n105",
      "a": "n106",
      "metros": 30.06,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n106",
      "a": "n107",
      "metros": 31.56,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n107",
      "a": "n108",
      "metros": 28.79,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n108",
      "a": "n109",
      "metros": 26.16,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n109",
      "a": "n110",
      "metros": 25.37,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n110",
      "a": "n111",
      "metros": 4.9,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n111",
      "a": "n112",
      "metros": 1.31,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n112",
      "a": "n113",
      "metros": 4.06,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n113",
      "a": "n93",
      "metros": 19.3,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n114",
      "a": "n22",
      "metros": 4.84,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n115",
      "a": "n29",
      "metros": 3.7,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n116",
      "a": "n17",
      "metros": 16.51,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n117",
      "a": "n75",
      "metros": 0.47,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n119",
      "a": "n74",
      "metros": 0.71,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n120",
      "a": "n15",
      "metros": 1.92,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n15",
      "a": "n18",
      "metros": 9.89,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n121",
      "a": "n11",
      "metros": 19.34,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n122",
      "a": "n103",
      "metros": 8.15,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n123",
      "a": "n110",
      "metros": 1.51,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n124",
      "a": "n19",
      "metros": 6.11,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n125",
      "a": "n146",
      "metros": 3.51,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n146",
      "a": "n147",
      "metros": 8.36,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n147",
      "a": "n148",
      "metros": 0.22,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n148",
      "a": "n28",
      "metros": 3.29,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n126",
      "a": "n68",
      "metros": 9.97,
      "tipo": "exterior",
      "accesible": false
    },
    {
      "de": "n5",
      "a": "n7",
      "metros": 18.89,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n7",
      "a": "n136",
      "metros": 0.75,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n136",
      "a": "n149",
      "metros": 11.5,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n149",
      "a": "n17",
      "metros": 16.04,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n124",
      "a": "n135",
      "metros": 5.45,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n118",
      "a": "n150",
      "metros": 5.58,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n150",
      "a": "n151",
      "metros": 1.43,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n151",
      "a": "n130",
      "metros": 14.96,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n130",
      "a": "n139",
      "metros": 3.12,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n139",
      "a": "n138",
      "metros": 0.32,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n138",
      "a": "n133",
      "metros": 7.2,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n133",
      "a": "n147",
      "metros": 19.94,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n147",
      "a": "n115",
      "metros": 11.58,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n118",
      "a": "n152",
      "metros": 21.13,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n152",
      "a": "n153",
      "metros": 1.41,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n153",
      "a": "n154",
      "metros": 26.81,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n154",
      "a": "n143",
      "metros": 0.08,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n143",
      "a": "n155",
      "metros": 10.47,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n155",
      "a": "n117",
      "metros": 12.56,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n115",
      "a": "n156",
      "metros": 16.23,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n156",
      "a": "n119",
      "metros": 5.69,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n117",
      "a": "n145",
      "metros": 1.25,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n145",
      "a": "n141",
      "metros": 3.41,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n141",
      "a": "n157",
      "metros": 9.25,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n157",
      "a": "n158",
      "metros": 34.32,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n158",
      "a": "n159",
      "metros": 0.27,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n159",
      "a": "n160",
      "metros": 8.63,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n160",
      "a": "n156",
      "metros": 1.41,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n151",
      "a": "n131",
      "metros": 16.37,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n131",
      "a": "n140",
      "metros": 0.77,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n140",
      "a": "n137",
      "metros": 0.7,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n137",
      "a": "n132",
      "metros": 2.2,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n132",
      "a": "n146",
      "metros": 21.65,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n146",
      "a": "n161",
      "metros": 2.66,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n161",
      "a": "n171",
      "metros": 10.09,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n171",
      "a": "n162",
      "metros": 3.34,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n162",
      "a": "n158",
      "metros": 0.91,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n158",
      "a": "n160",
      "metros": 8.66,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n124",
      "a": "n128",
      "metros": 6.1,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n128",
      "a": "n127",
      "metros": 11.25,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n127",
      "a": "n120",
      "metros": 1.7,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n114",
      "a": "n129",
      "metros": 25.71,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n129",
      "a": "n163",
      "metros": 2.56,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n163",
      "a": "n164",
      "metros": 10.58,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n164",
      "a": "n134",
      "metros": 1.1,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n134",
      "a": "n148",
      "metros": 19.35,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n148",
      "a": "n115",
      "metros": 11.46,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n116",
      "a": "n144",
      "metros": 22.41,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n144",
      "a": "n165",
      "metros": 8.65,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n165",
      "a": "n154",
      "metros": 10.9,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n115",
      "a": "n161",
      "metros": 15.38,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n161",
      "a": "n125",
      "metros": 5.15,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n117",
      "a": "n126",
      "metros": 13.11,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n125",
      "a": "n172",
      "metros": 13.23,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n172",
      "a": "n166",
      "metros": 2.69,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n166",
      "a": "n157",
      "metros": 27.26,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n157",
      "a": "n173",
      "metros": 5.61,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n173",
      "a": "n142",
      "metros": 10.41,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n142",
      "a": "n155",
      "metros": 3.67,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n155",
      "a": "n126",
      "metros": 0.76,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n36",
      "a": "n122",
      "metros": 20.54,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n115",
      "a": "n171",
      "metros": 9.87,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n171",
      "a": "n172",
      "metros": 6.27,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n172",
      "a": "n167",
      "metros": 0.6,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n167",
      "a": "n168",
      "metros": 13.38,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n168",
      "a": "n169",
      "metros": 13.38,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n169",
      "a": "n173",
      "metros": 2.73,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n173",
      "a": "n170",
      "metros": 5.75,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n170",
      "a": "n117",
      "metros": 4.46,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n135",
      "a": "n37",
      "metros": 11.59,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n37",
      "a": "n114",
      "metros": 14.86,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n37",
      "a": "n174",
      "metros": 10.22,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n114",
      "a": "n174",
      "metros": 16.48,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n174",
      "a": "n118",
      "metros": 9.8,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n118",
      "a": "n175",
      "metros": 18.78,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n175",
      "a": "n116",
      "metros": 18.76,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n124",
      "a": "n176",
      "metros": 10.98,
      "tipo": "pasillo",
      "accesible": false
    },
    {
      "de": "n176",
      "a": "n116",
      "metros": 15.22,
      "tipo": "pasillo",
      "accesible": false
    }
  ],
  "destinos": [
    {
      "id": "1",
      "nombre": "Edificio 1",
      "nodo": "n114"
    },
    {
      "id": "3",
      "nombre": "Edificio 3",
      "nodo": "n115"
    },
    {
      "id": "2",
      "nombre": "Edificio 2",
      "nodo": "n116"
    },
    {
      "id": "4",
      "nombre": "Edificio 4",
      "nodo": "n117"
    },
    {
      "id": "LAB",
      "nombre": "Edificio de Laboratorios",
      "nodo": "n118"
    },
    {
      "id": "5",
      "nombre": "Edificio 5",
      "nodo": "n119"
    },
    {
      "id": "GOB",
      "nombre": "Gobierno · Biblioteca",
      "nodo": "n120"
    },
    {
      "id": "AUD",
      "nombre": "Auditorio",
      "nodo": "n121"
    },
    {
      "id": "CAF",
      "nombre": "Cafetería",
      "nodo": "n122"
    },
    {
      "id": "CAFE",
      "nombre": "Barra de café",
      "nodo": "n123"
    },
    {
      "id": "EXPLANADA",
      "nombre": "Explanada principal",
      "nodo": "n124"
    },
    {
      "id": "PATIO_O",
      "nombre": "Patio poniente",
      "nodo": "n125"
    },
    {
      "id": "PATIO_E",
      "nombre": "Patio oriente",
      "nodo": "n126"
    },
    {
      "id": "ACCESO_PRINCIPAL",
      "nombre": "Acceso principal",
      "nodo": "n5"
    },
    {
      "id": "ACCESO_GOBIERNO",
      "nombre": "Acceso estacionamiento Gobierno",
      "nodo": "n1"
    },
    {
      "id": "ACCESO_CAFETERIA",
      "nombre": "Acceso cafetería (verificar apertura)",
      "nodo": "n36"
    },
    {
      "id": "BIBLIOTECA",
      "nombre": "Biblioteca · Gobierno PB",
      "nodo": "n120"
    },
    {
      "id": "GESTION",
      "nombre": "Gestión Escolar · Gobierno PB",
      "nodo": "n120"
    },
    {
      "id": "MEDICO",
      "nombre": "Servicios de salud · Gobierno PB",
      "nodo": "n120"
    }
  ],
  "evidencia": {
    "estado": "Borrador peatonal PB contrastado con croquis y visor; incluye cruce interior de LAB confirmado por Gabriel. Sin levantamiento de campo.",
    "accesibilidad": "Sin verificación; accesible=false por prudencia. No es una red de evacuación ni certificación de accesibilidad.",
    "accesos": "Principal/Gobierno contrastados; cafetería documentada en 2020, apertura actual por verificar.",
    "pasos": "Conexiones PB entre aulas, LAB, 5, explanada y accesos; franjas explícitas en route-space.js, incluido el pasillo interior 3–LAB–4 confirmado por Gabriel. Resto de interiores y puentes P1/P2 no habilitados. Anchos y ejes aproximados.",
    "entradas": "Destinos en el acceso exterior de referencia del modelo; cuando entry cae en la huella, sobre el borde más próximo desplazado 0.35 m al exterior, nunca en el centro. Biblioteca/Gestión/Salud comparten acceso exterior de Gobierno. Puertas exactas pendientes de comprobación de campo.",
    "interiorLaboratorios": "Gabriel confirma tránsito interior entre edificios 3 y 4 (21-10-2026). Pasillo transversal PB con entradas poniente/oriente; trazado y ancho aproximados sobre el modelo, sin habilitar otros interiores."
  }
};
