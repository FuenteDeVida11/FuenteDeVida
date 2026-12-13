// Colores de las redes
const NETWORK_COLORS = {
  "Red Rosa": "#D4537E",

  "Red Morada": "#7F77DD",

  "Red Roja": "#E24B4A",

  "Red Guinda": "#7B2D3E",

  "Red Azul": "#378ADD",

  "Red Verde": "#639922",
};
// Datos de las células
const cellsData = [
  {
    id: 1,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Allan RDZ",

    timoteo: "N/A",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.3,

    dia: "Martes",

    hora: "3:30 pm",
  },

  {
    id: 2,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Allan RDZ",

    timoteo: "Pedro Benavidez",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.4,

    dia: "Miercoles",

    hora: "6:00 pm",
  },

  {
    id: 3,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Levi Aleman",

    timoteo: "David",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.3,

    dia: "Sabado",

    hora: "6:00 pm",
  },

  {
    id: 4,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Luisa",

    timoteo: "Ines",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.5,

    dia: "Sabado",

    hora: "12:00 pm",
  },

  {
    id: 5,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Eduarrdo Garcia",

    timoteo: "Milton",

    zone: "Zona norte-oeste de Madison",

    lat: 43.2,

    lng: -89.4,

    dia: "Martes",

    hora: "6:30 pm",
  },

  {
    id: 6,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Eduardo Garcia",

    timoteo: "Emiliano",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.3,

    dia: "Miercoles",

    hora: "6:30 pm",
  },

  {
    id: 7,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Luisa",

    timoteo: "Ines",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.5,

    dia: "Sabado",

    hora: "12:00 am",
  },

  {
    id: 8,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Samantha",

    timoteo: "N/A",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.4,

    dia: "Martes",

    hora: "6:30 pm",
  },

  {
    id: 9,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Sthephany Velez",

    timoteo: "Carmen Pacehco",

    zone: "Zona norte-oeste de Madison",

    lat: 44.8,

    lng: -93.9,

    dia: "Viernes",

    hora: "6:30 pm",
  },

  {
    id: 10,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Lili Gonzalez",

    timoteo: "Yoselin Cid",

    zone: "Zona norte-este de Madison",

    lat: 43.2,

    lng: -89.2,

    dia: "Lunes",

    hora: "5:30 pm",
  },

  {
    id: 11,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Mario Davila",

    timoteo: "Carol, Erik",

    zone: "Zona de Madison y alrededores",

    dia: "Lunes",

    hora: "5:30 pm",
  },

  {
    id: 12,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Liseth",

    timoteo: "Freddy",

    zone: "Zona de Madison y alrededores",

    dia: "Sabado",

    hora: "11:00 am",
  },
  {
    id: 13,

    red: "Red Verde",

    pastorDeRed: "Luis Rosas",

    lideresDecelula: "Liseth",

    timoteo: "N/A",

    zone: "Zona de Madison y alrededores",

    dia: "Viernes",

    hora: "11:30 am",
  },

  {
    id: 1,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Rebeca Macias",

    timoteo: "Alicia/Dexi",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.5,

    dia: "Martes",

    hora: "7:30 pm",
  },

  {
    id: 2,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Lino",

    timoteo: "N/A",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.5,

    dia: "Viernes",

    hora: "8:00 pm",
  },

  {
    id: 3,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Aaron Rea",

    timoteo: "Sofia Sanches",

    zone: "Zona oeste de Madison",

    lat: 43.1,

    lng: -89.5,

    dia: "Viernes",

    hora: "7:00 pm",
  },

  {
    id: 4,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Raymundo Bautista",

    timoteo: "Mario",

    zone: "Zona sur de Madison",

    lat: 43.0,

    lng: -89.4,

    dia: "Martes",

    hora: "7:00 pm",
  },

  {
    id: 5,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Raymundo Bautista",

    timoteo: "N/A",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.7,

    dia: "Lunes",

    hora: "7:00 pm",
  },

  {
    id: 6,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Raymundo Bautista",

    timoteo: "Luiz Lopez",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.5,

    dia: "Viernes",

    hora: "7:00 pm",
  },

  {
    id: 7,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Raymundo Bautista",

    timoteo: "N/A",

    zone: "Zona de Madison y alrededores",

    dia: "Sabado",

    hora: "2:30 pm",
  },

  {
    id: 8,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Ramon",

    timoteo: "Marcelino",

    zone: "Zona de Madison y alrededores",

    dia: "Lunes",

    hora: "7:00 pm",
  },

  {
    id: 9,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Carlos Barrera",

    timoteo: "Yaquelin Acuna",

    zone: "Zona de Madison y alrededores",

    dia: "Viernes",

    hora: "7:00 pm",
  },

  {
    id: 10,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Carlos Barrera",

    timoteo: "N/A",

    zone: "Zona de Madison y alrededores",

    dia: "Sabado",

    hora: "7:00 pm",
  },

  {
    id: 11,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Carlos Barrera",

    timoteo: "Yaquelin Acuna",

    zone: "Zona de Madison y alrededores",

    dia: "Sabado",

    hora: "5:00 pm",
  },

  {
    id: 12,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Carlos Barrera",

    timoteo: "N/A",

    zone: "Zona de Madison y alrededores",

    dia: "Jueves",

    hora: "7:00 pm",
  },

  {
    id: 13,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Daniel Mota",

    timoteo: "N/A",

    zone: "Zona de Madison y alrededores",

    dia: "Viernes",

    hora: "6:30 am",
  },

  {
    id: 14,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Osmara Macias",

    timoteo: "N/A",

    zone: "Zona de Madison y alrededores",

    dia: "Martes",

    hora: "6:30 pm",
  },

  {
    id: 15,

    red: "Red Morada",

    pastorDeRed: "Omar Robles",

    lideresDecelula: "Omar Robles",

    timoteo: "Daniel",

    zone: "Zona de Madison y alrededores",

    dia: "Jueves",

    hora: "8:30 pm",
  },

  {
    id: 1,

    red: "Red Rosa",

    pastorDeRed: "Jorge Macias",

    lideresDecelula: "Jorge Macias",

    timoteo: "Jorge Jr",

    zone: "Zona sur-este de Madison",

    lat: 42.9,

    lng: -89.2,

    dia: "Sabado",

    hora: "7:00 pm",
  },

  {
    id: 2,

    red: "Red Rosa",

    pastorDeRed: "Jorge Macias",

    lideresDecelula: "Esgardo Trejo",

    timoteo: "Carlos",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.3,

    dia: "Miercoles",

    hora: "7:00 pm",
  },

  {
    id: 3,

    red: "Red Rosa",

    pastorDeRed: "Jorge Macias",

    lideresDecelula: "Jaime Olivos",

    timoteo: "N/A",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.3,

    dia: "Lunes",

    hora: "8:00 am",
  },

  {
    id: 4,

    red: "Red Rosa",

    pastorDeRed: "Jorge Macias",

    lideresDecelula: "Jose Rios",

    timoteo: "N/A",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.4,

    dia: "Sabados",

    hora: "7:00 pm",
  },

  {
    id: 1,

    red: "Red Azul",

    pastorDeRed: "Omar Falcon",

    lideresDecelula: "Rene Barahona",

    timoteo: "Raul",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.4,

    dia: "Martes",

    hora: "7:00 pm",
  },

  {
    id: 2,

    red: "Red Azul",

    pastorDeRed: "Omar Falcon",

    lideresDecelula: "Jose, Dixiana",

    timoteo: "N/A",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.4,

    dia: "Sabado",

    hora: "6:00 pm",
  },

  {
    id: 3,

    red: "Red Azul",

    pastorDeRed: "Omar Falcon",

    lideresDecelula: "Omar Falcon",

    timoteo: "N/A",

    zone: "Zona norte-oeste de Madison",

    lat: 43.1,

    lng: -89.5,

    dia: "Miercoles",

    hora: "7:30 am",
  },

  {
    id: 4,

    red: "Red Azul",

    pastorDeRed: "Omar Falcon",

    lideresDecelula: "Rene Barahona",

    timoteo: "N/A",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.5,

    dia: "Viernes",

    hora: "7:30 pm",
  },

  {
    id: 5,

    red: "Red Azul",

    pastorDeRed: "Omar Falcon",

    lideresDecelula: "Jose Delcid",

    timoteo: "Euler Montiel",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.5,

    dia: "Martes",

    hora: "7:30 pm",
  },

  {
    id: 6,

    red: "Red Azul",

    pastorDeRed: "Omar Falcon",

    lideresDecelula: "Maribel Leon",

    timoteo: "Gelson Duran",

    zone: "Zona de Madison y alrededores",

    dia: "Viernes, Sabado",

    hora: "7:00 pm",
  },

  {
    id: 1,

    red: "Red Roja",

    pastorDeRed: "Ricardo Chavarria",

    lideresDecelula: "Martha Amaya",

    timoteo: "Ana Soto",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.5,

    dia: "Jueves",

    hora: "12:00 pm",
  },

  {
    id: 2,

    red: "Red Roja",

    pastorDeRed: "Ricardo Chavarria",

    lideresDecelula: "Gladis Castro",

    timoteo: "Jorge",

    zone: "Zona oeste de Madison",

    lat: 43.1,

    lng: -89.5,

    dia: "Jueves",

    hora: "6:30 pm",
  },

  {
    id: 3,

    red: "Red Roja",

    pastorDeRed: "Ricardo Chavarria",

    lideresDecelula: "Facundo",

    timoteo: "Reyna",

    zone: "Zona sur-este de Madison",

    lat: 43.0,

    lng: -89.4,

    dia: "Martes",
    hora: "7:00 pm",
  },

  {
    id: 4,

    red: "Red Roja",

    pastorDeRed: "Ricardo Chavarria",

    lideresDecelula: "Reyna Alejandro",

    timoteo: "N/A",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.3,

    dia: "Jueves",

    hora: "7:00 pm",
  },

  {
    id: 5,

    red: "Red Roja",

    pastorDeRed: "Ricardo Chavarria",

    lideresDecelula: "Ricardo Chavarria",

    timoteo: "Christian Lopez",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.3,

    dia: "Miercoles",

    hora: "7:30 pm",
  },

  {
    id: 6,

    red: "Red Roja",

    pastorDeRed: "Ricardo Chavarria",

    lideresDecelula: "Ricardo Chavarria",

    timoteo: "Yuretzy castillo",

    zone: "Zona este de Madison",

    lat: 43.1,

    lng: -89.3,

    dia: "Martes",

    hora: "8:15 pm",
  },

  {
    id: 7,

    red: "Red Roja",

    pastorDeRed: "Ricardo Chavarria",

    lideresDecelula: "Ricardo Chavarria",

    timoteo: "Heidy Alanis",

    zone: "Zona sur de Madison",

    lat: 43.0,

    lng: -89.4,

    dia: "Jueves",

    hora: "7:00 pm",
  },

  {
    id: 8,

    red: "Red Roja",

    pastorDeRed: "Ricardo Chavarria",

    lideresDecelula: "Ricardo Chavarria",

    timoteo: "Kenia Moran",

    zone: "Zona sur de Madison",

    lat: 43.0,

    lng: -89.4,

    dia: "Martes",

    hora: "7:00 pm",
  },

  {
    id: 9,

    red: "Red Roja",

    pastorDeRed: "Ricardo Chavarria",

    lideresDecelula: "Martha Amaya",

    timoteo: "N/A",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.5,

    dia: "Miercoles",

    hora: "6:00 pm",
  },

  {
    id: 1,

    red: "Red Guinda",

    pastorDeRed: "Jennifer Alejandro",

    lideresDecelula: "Joana Basilio",

    timoteo: "Monica Mora",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.4,

    dia: "Jueves",

    hora: "7:30 pm",
  },

  {
    id: 2,

    red: "Red Guinda",

    pastorDeRed: "Jennifer Alejandro",

    lideresDecelula: "Jacobo Castillo",

    timoteo: "Anthony",

    zone: "Zona norte-oeste de Madison",

    lat: 43.2,

    lng: -89.5,

    dia: "Jueves",

    hora: "7:00 pm",
  },

  {
    id: 3,

    red: "Red Guinda",

    pastorDeRed: "Jennifer Alejandro",

    lideresDecelula: "Waldemar",

    timoteo: "Jeison Velazquez",

    zone: "Zona sur-oeste de Madison",

    lat: 43.0,

    lng: -89.5,

    dia: "Jueves",

    hora: "7:00 am",
  },

  {
    id: 4,

    red: "Red Guinda",

    pastorDeRed: "Jennifer Alejandro",

    lideresDecelula: "Jaqueline Robles",

    timoteo: "N/A",

    zone: "Zona sur-este de Madison",

    lat: 42.9,

    lng: -89.3,

    dia: "Martes",

    hora: "6:30 pm",
  },

  {
    id: 5,

    red: "Red Guinda",

    pastorDeRed: "Jennifer Alejandro",

    lideresDecelula: "Jose R, Jose V, Jenny",

    timoteo: "Ruby",

    zone: "Zona norte-este de Madison",

    lat: 43.1,

    lng: -89.3,

    dia: "MIercoles",

    hora: "7:00 pm",
  },
];

let map;

let markers = [];

let currentView = "map";
// Crea el mapa de Leaflet y sitúa los marcadores de esta red.
function initMap() {
  map = L.map("map").setView([43.0731, -89.4012], 11);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",

    maxZoom: 19,
  }).addTo(map);
  // Agrega un marcador por cada célula con coordenadas
  cellsData.forEach((cell) => {
    // Las células sin coordenadas solo aparecen en la lista
    if (cell.lat && cell.lng) {
      const color = NETWORK_COLORS[cell.red] || "#1a7a8a";

      const marker = L.circleMarker([cell.lat, cell.lng], {
        radius: 12,

        fillColor: color,

        color: color,

        weight: 2,

        opacity: 1,

        fillOpacity: 0.8,
      }).addTo(map);

      const buildPopup = () => `
     
          <div class="popup-content">
     
            <div class="popup-badge" style="background-color: ${color};">${window.fdvCells.red(cell.red)}</div>
     
            <div class="popup-info">
     
              <strong>${window.t("celulas.pastor", "Pastor de red")}:</strong> ${cell.pastorDeRed}
     
              </div>
     
              <div class="popup-info">
     
                <strong>${window.t("celulas.leaders", "Líderes de célula")}:</strong> ${cell.lideresDecelula}
     
                </div>
     
                <div class="popup-info">
     
                  <strong>${window.t("celulas.timoteo", "Timoteo")}:</strong> ${cell.timoteo}
     
                  </div>
     
                  <div class="popup-info">
     
                    <i class="fas fa-map-pin"></i> ${cell.zone}
     
                    </div>
     
                    </div>
     
                    `;

      marker.bindPopup(buildPopup);

      markers.push(marker);
    }
  });
}
// Presenta los mismos datos como lista para ofrecer una alternativa al mapa.
function renderListView() {
  const listContainer = document.getElementById("listContainer");

  listContainer.innerHTML = "";
  // Mostrar todas las Células
  const cellsWithCoordinates = cellsData;
  // Agrupa las células por red
  const groupedByRed = {};

  cellsWithCoordinates.forEach((cell) => {
    if (!groupedByRed[cell.red]) {
      groupedByRed[cell.red] = [];
    }

    groupedByRed[cell.red].push(cell);
  });
  // Genera un bloque por cada red
  Object.entries(groupedByRed).forEach(([red, cells]) => {
    const color = NETWORK_COLORS[red] || "#1a7a8a";

    const redGroupHTML = `
        
        <div class="red-group">
        
          <div class="red-group-title">
        
            <div class="red-color-badge" style="background-color: ${color};"></div>
        
            ${window.fdvCells.red(red)}
        
            </div>
        
            <div class="cells-grid">
        
              ${cells
                .map(
                  (cell) => `
        
              <div class="cell-card" style="border-left-color: ${color};">
        
                <div class="cell-badge" style="background-color: ${color};">${window.fdvCells.red(cell.red)}</div>
        
                <h3>${window.t("celulas.cell", "Célula")} ${cell.id}</h3>
        
                <div class="cell-info">
        
                  <strong>${window.t("celulas.pastor", "Pastor de red")}:</strong><br>${cell.pastorDeRed}
        
                  </div>
        
                  <div class="cell-info">
        
        
                    <strong>${window.t("celulas.leaders", "Líderes de célula")}:</strong><br>${cell.lideresDecelula}
        
                    </div>
        
                    <div class="cell-info">
        
                      <strong>${window.t("celulas.timoteo", "Timoteo")}:</strong><br>${cell.timoteo}
        
                      </div>
        
                      <div class="cell-info">
        
                        <strong>${window.t("celulas.day", "Día")}:</strong> ${window.fdvCells.day(cell.dia)}
        
                        </div>
        
                        <div class="cell-info">
        
                          <strong>${window.t("celulas.time", "Hora")}:</strong> ${cell.hora}
        
                          </div>
        
                          <div class="cell-address">
        
                            <i class="fas fa-map-pin"></i>
        
                            <span>${cell.zone}</span>
        
                            </div>
        
                            </div>
        
                            `,
                )
                .join("")}
        
                            </div>
        
                            </div>
        
                            `;

    listContainer.innerHTML += redGroupHTML;
  });
}
// Alterna mapa y lista manteniendo sincronizado el control seleccionado.
function toggleView(view) {
  currentView = view;

  const mapView = document.getElementById("mapView");

  const listView = document.getElementById("listView");

  const mapToggle = document.getElementById("mapToggle");

  const listToggle = document.getElementById("listToggle");

  if (view === "map") {
    mapView.classList.remove("hidden");

    listView.classList.remove("active");

    mapToggle.classList.add("active");

    listToggle.classList.remove("active");

    setTimeout(() => map.invalidateSize(), 100);
  } else {
    mapView.classList.add("hidden");

    listView.classList.add("active");

    mapToggle.classList.remove("active");

    listToggle.classList.add("active");

    renderListView();
  }
}
// Escuchas de eventos
document
  .getElementById("mapToggle")
  .addEventListener("click", () => toggleView("map"));

document
  .getElementById("listToggle")
  .addEventListener("click", () => toggleView("list"));

// Al cambiar de idioma se vuelve a pintar la lista y se actualizan los popups abiertos
document.addEventListener("fdv:languagechange", () => {
  if (!map) return;
  renderListView();
  markers.forEach((marker) => {
    const popup = marker.getPopup();
    if (popup && popup.isOpen()) popup.update();
  });
});
// Inicializa la página al terminar de cargar
document.addEventListener("DOMContentLoaded", function () {
  initMap();

  renderListView();
});
