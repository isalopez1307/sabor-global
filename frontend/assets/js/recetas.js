const API_RECETAS = "http://127.0.0.1:8000/api/v1/recetas";

let recetasGlobales = [];

document.addEventListener("DOMContentLoaded", () => {
  const formBusqueda = document.getElementById("form-busqueda");
  const inputIngrediente = document.getElementById("ingrediente");
  const limpiarBtn = document.getElementById("limpiar-btn");

  cargarRecetas();

  formBusqueda.addEventListener("submit", (e) => {
    e.preventDefault();

    const ingrediente = inputIngrediente.value.trim().toLowerCase();

    if (!ingrediente) {
      mostrarRecetas(recetasGlobales);
      actualizarMensaje("Escribe un ingrediente para filtrar recetas.");
      return;
    }

    const recetasFiltradas = recetasGlobales.filter((receta) => {
      const ingredientes = normalizarIngredientes(receta.ingredientes);
      return ingredientes.toLowerCase().includes(ingrediente);
    });

    mostrarRecetas(recetasFiltradas);

    if (recetasFiltradas.length === 0) {
      actualizarMensaje("No se encontraron recetas con ese ingrediente.");
    } else {
      actualizarMensaje(`Se encontraron ${recetasFiltradas.length} receta(s).`);
    }
  });

  limpiarBtn.addEventListener("click", () => {
    inputIngrediente.value = "";
    mostrarRecetas(recetasGlobales);
    actualizarMensaje("Mostrando todas las recetas.");
  });
});

async function cargarRecetas() {
  try {
    actualizarMensaje("Cargando recetas desde la API...");

    const response = await fetch(API_RECETAS);

    if (!response.ok) {
      throw new Error("Error al cargar recetas desde la API");
    }

    recetasGlobales = await response.json();

    mostrarRecetas(recetasGlobales);
    actualizarMensaje(`Se cargaron ${recetasGlobales.length} receta(s).`);

    cargarMapa(recetasGlobales);
    activarFAQ();

  } catch (error) {
    console.error("Error:", error);
    actualizarMensaje("No se pudieron cargar las recetas desde la API.");
  }
}

function mostrarRecetas(recetas) {
  const lista = document.getElementById("lista-recetas");

  if (!lista) {
    console.error("No existe el elemento #lista-recetas");
    return;
  }

  lista.innerHTML = "";

  recetas.forEach((receta) => {
    const li = document.createElement("li");
    li.classList.add("receta-card");

    const nombre = receta.nombre || "Receta sin nombre";
    const pais = receta.pais || receta.categoria || "Internacional";
    const tiempo = receta.tiempo || `${receta.tiempo_preparacion || "?"} minutos`;
    const dificultad = receta.dificultad || "No indicada";
    const descripcion = receta.descripcion || "Receta internacional de Sabor Global.";
    const imagen = obtenerImagen(receta);

    li.innerHTML = `
      <img src="${imagen}" alt="${nombre}" class="receta-img">

      <div class="receta-info">
        <h3>${nombre}</h3>
        <p class="receta-pais">${pais}</p>
        <p>${descripcion}</p>

        <div class="receta-meta">
          <span><strong>Tiempo:</strong> ${tiempo}</span>
          <span><strong>Dificultad:</strong> ${dificultad}</span>
        </div>

        <a href="receta.html?id=${receta.id}" class="btn-receta">
          Ver receta
        </a>
      </div>
    `;

    lista.appendChild(li);
  });
}

function normalizarIngredientes(ingredientes) {
  if (Array.isArray(ingredientes)) {
    return ingredientes.join(", ");
  }

  if (typeof ingredientes === "string") {
    return ingredientes;
  }

  return "";
}

function obtenerImagen(receta) {
  if (receta.imagen) {
    return receta.imagen.replace("imagenes/", "../assets/img/");
  }

  const mapa = {
    "Pad Thai": "pad-thai.jpg",
    "Pad Thai de gambas": "pad-thai.jpg",
    "Shakshuka": "shakshuka.jpg",
    "Tacos al pastor": "tacos-al-pastor.jpg",
    "Curry de garbanzos": "curry-garbanzos.jpg",
    "Pasta al pomodoro": "pasta-pomodoro.jpg",
    "Tortilla de patatas": "tortilla-patatas.jpg",
    "Ramen de pollo": "ramen-pollo.jpg",
    "Ceviche peruano": "ceviche.jpg",
    "Falafel": "falafel.jpg",
    "Hamburguesa clásica": "hamburguesa.jpg",
    "Sushi maki": "sushi.jpg",
    "Paella de marisco": "paella.jpg",
    "Kebab turco": "kebab.jpg",
    "Arepas venezolanas": "arepas.jpg",
    "Risotto de setas": "risotto.jpg",
    "Bibimbap": "bibimbap.jpg",
    "Sopa pho": "pho.jpg",
    "Chili con carne": "chili.jpg",
    "Goulash húngaro": "goulash.jpg",
    "Baklava": "baklava.jpg",
    "Tiramisú": "tiramisu.jpg",
    "Créme brûlée": "creme-brulee.jpg",
    "Cheesecake de Nueva York": "cheesecake.jpg",
    "Mochi dulce": "mochi.jpg",
    "Churros con chocolate": "churros.jpg",
    "Pastel tres leches": "tres-leches.jpg",
    "Brownie de chocolate": "brownie.jpg"
  };

  const archivo = mapa[receta.nombre] || "hero-mundo.jpg";
  return `../assets/img/${archivo}`;
}

function actualizarMensaje(texto) {
  const mensaje = document.getElementById("mensaje-estado");

  if (mensaje) {
    mensaje.textContent = texto;
  }
}

function activarFAQ() {
  const preguntas = document.querySelectorAll(".faq-pregunta");

  preguntas.forEach((pregunta) => {
    pregunta.addEventListener("click", () => {
      const respuesta = pregunta.nextElementSibling;

      if (respuesta) {
        respuesta.classList.toggle("activa");
      }
    });
  });
}

function cargarMapa(recetas) {
  const mapContainer = document.getElementById("map");

  if (!mapContainer || typeof L === "undefined") {
    return;
  }

  if (mapContainer.dataset.loaded === "true") {
    return;
  }

  mapContainer.dataset.loaded = "true";

  const map = L.map("map").setView([20, 0], 2);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  const coordenadas = {
    "Tailandia": [15.87, 100.99],
    "Israel / Marruecos": [31.77, 35.21],
    "México": [23.63, -102.55],
    "Mexico": [23.63, -102.55],
    "India": [20.59, 78.96],
    "Italia": [41.87, 12.57],
    "España": [40.46, -3.75],
    "Japón": [36.20, 138.25],
    "Perú": [-9.19, -75.02],
    "Líbano": [33.85, 35.86],
    "Estados Unidos": [37.09, -95.71],
    "Turquía": [38.96, 35.24],
    "Venezuela": [6.42, -66.58],
    "Corea del Sur": [35.90, 127.76],
    "Vietnam": [14.05, 108.27],
    "Hungría": [47.16, 19.50],
    "Francia": [46.22, 2.21],
    "Turquía/Grecia": [39.00, 26.00],
    "México/Estados Unidos": [29.00, -100.00]
  };

  recetas.forEach((receta) => {
    if (!receta.pais || !coordenadas[receta.pais]) return;

    L.marker(coordenadas[receta.pais])
      .addTo(map)
      .bindPopup(`<strong>${receta.nombre}</strong><br>${receta.pais}`);
  });
}