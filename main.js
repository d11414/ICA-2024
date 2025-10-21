document.addEventListener('DOMContentLoaded', function() {

    // ------------------- INICIALIZAR MAPA -------------------
    const map = L.map('map').setView([18.5, -92.5], 7);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    // ------------------- CONTROL DE INFORMACIÓN -------------------
    const info = L.control({ position: 'topleft' });
    info.onAdd = function () {
        this._div = L.DomUtil.create('div', 'info');
        this.update('Mueve el mouse sobre la capa para ver información');
        return this._div;
    };
    info.update = function(content) { 
        this._div.innerHTML = `<h4>ÍCA - Calidad del Agua</h4>${content}`; 
    };
    info.addTo(map);

    // ------------------- FUNCIONES DE COLOR Y LABEL -------------------
    function getColor(value) {
        if (value === null || value === undefined || isNaN(value)) return 'rgba(128,128,128,0.5)'; 
        if (value >= 0 && value < 2) return '#FF0000';   // 🔴 Mala calidad
        if (value >= 2 && value < 4) return '#FFCC00';  // 🟡 Regular
        if (value >= 4 && value <= 6) return '#00CC00'; // 🟢 Buena
        return 'rgba(128,128,128,0.5)';                 
    }

    function getLabel(value) {
        if (value === null || value === undefined || isNaN(value)) return 'Sin datos';
        if (value >= 0 && value < 2) return '🔴 Mala Calidad (0–2)';
        if (value >= 2 && value < 4) return '🟡 Calidad Regular (2–4)';
        if (value >= 4 && value <= 6) return '🟢 Buena Calidad (4–6)';
        return `Valor fuera de rango: ${value}`;
    }

    function style(feature) {
        const val = parseFloat(feature.properties.ICA); // 👈 Aquí especificas el atributo ICA
        return {
            fillColor: getColor(val),
            weight: 1,
            opacity: 1,
            color: 'black',
            fillOpacity: 0.7
        };
    }

    // ------------------- CARGAR GEOJSON -------------------
    fetch('ICA.geojson')
        .then(response => response.json())
        .then(data => {
            const geojsonLayer = L.geoJSON(data, {
                style: style,
                onEachFeature: function(feature, layer) {

                    // 👇 Esto te ayuda a verificar que sí está leyendo ICA correctamente
                    console.log(feature.properties);

                    layer.on({
                        mouseover: function() {
                            const val = parseFloat(feature.properties.ICA);
                            info.update(getLabel(val));
                        },
                        mouseout: function() {
                            info.update('Mueve el mouse sobre la capa para ver información');
                        }
                    });
                }
            }).addTo(map);

            map.fitBounds(geojsonLayer.getBounds());
        })
        .catch(error => {
            console.error("Error cargando el GeoJSON:", error);
            info.update(`🔴 Error cargando GeoJSON: ${error.message}`);
        });

    // ------------------- LEYENDA -------------------
    const legend = L.control({ position: 'bottomleft' });
    legend.onAdd = function() {
        const div = L.DomUtil.create('div', 'info legend');
        div.innerHTML = '<h4>Índice de Calidad (ICA)</h4>' +
                        '<i style="background:#FF0000"></i> Mala Calidad (0–2)<br>' +
                        '<i style="background:#FFCC00"></i> Calidad Regular (2–4)<br>' +
                        '<i style="background:#00CC00"></i> Buena Calidad (4–6)<br>';
        return div;
    };
    legend.addTo(map);

});
