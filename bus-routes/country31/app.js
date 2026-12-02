
const map = L.map('map').setView(
    [52.0907, 5.1214], 12
);

// OpenStreetMap background
L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    {
        attribution: '© OpenStreetMap'
    }
).addTo(map);

// Download GTFS data
async function loadRoutes() {
    const response = await fetch(
        'https://gtfs.ovapi.nl/nl/shapes.txt'
    );

    const csv = await response.text();

    const result = Papa.parse(csv, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true
    });

    const shapes = {};

    // Group coordinates by shape ID
    result.data.forEach(row => {
        if (!shapes[row.shape_id]) {
            shapes[row.shape_id] = [];
        }

        shapes[row.shape_id].push({
            lat: row.shape_pt_lat,
            lon: row.shape_pt_lon,
            sequence: row.shape_pt_sequence
        });
    });

    // Draw routes
    Object.values(shapes).forEach(points => {
        points.sort((a, b) =>
            a.sequence - b.sequence
        );

        const coordinates = points.map(point => [
            point.lat,
            point.lon
        ]);

        L.polyline(coordinates, {
            color: 'blue',
            weight: 3
        }).addTo(map);
    });
}

loadRoutes().catch(console.error);
