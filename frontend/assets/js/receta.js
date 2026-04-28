const API_RECETAS = "http://127.0.0.1:8000/api/v1/recetas";

$(function () {
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get("id"));

  if (!id) {
    $("#receta-detalle").html("<p>No se ha encontrado la receta.</p>");
    return;
  }

  cargarDetalleReceta(id);
});

async function cargarDetalleReceta(id) {
  try {
    const response = await fetch(`${API_RECETAS}/${id}`);

    if (!response.ok) {
      throw new Error("Receta no encontrada");
    }

    const receta = await response.json();
    mostrarReceta(receta);

  } catch (error) {
    console.error(error);
    $("#receta-detalle").html("<p>Error al cargar la receta.</p>");
  }
}

function obtenerImagenDetalle(receta) {
  if (receta.imagen) {
    return receta.imagen.replace("imagenes/", "../assets/img/");
  }

  return "../assets/img/hero-mundo.jpg";
}

function separarIngredientes(ingredientes) {
  if (!ingredientes) return [];

  if (Array.isArray(ingredientes)) return ingredientes;

  return ingredientes
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function separarPasos(pasos) {
  if (!pasos) return [];

  return pasos
    .split(/\n|\./)
    .map((paso) => paso.trim())
    .filter((paso) => paso.length > 0);
}

function mostrarReceta(receta) {
  const imagen = obtenerImagenDetalle(receta);
  const ingredientes = separarIngredientes(receta.ingredientes);
  const pasos = separarPasos(receta.pasos);

  const html = `
    <section class="receta-hero-pro">
      <div class="receta-hero-texto">
        <span class="receta-icono">🍽️</span>
        <h1>${receta.nombre}</h1>
        <p>${receta.descripcion || "Receta internacional de Sabor Global."}</p>

        <div class="receta-stats">
          <div class="receta-stat-card">
            <span>🌍</span>
            <strong>País</strong>
            <p>${receta.pais || "Internacional"}</p>
          </div>

          <div class="receta-stat-card">
            <span>🏷️</span>
            <strong>Categoría</strong>
            <p>${receta.categoria || "Sin categoría"}</p>
          </div>

          <div class="receta-stat-card">
            <span>⏱️</span>
            <strong>Tiempo</strong>
            <p>${receta.tiempo_preparacion || "?"} min</p>
          </div>

          <div class="receta-stat-card">
            <span>🔥</span>
            <strong>Dificultad</strong>
            <p>${receta.dificultad || "No indicada"}</p>
          </div>
        </div>
      </div>

      <img src="${imagen}" class="receta-detalle-imagen-pro" alt="${receta.nombre}">
    </section>

    <section class="receta-grid-pro">
      <article class="receta-bloque receta-descripcion">
        <h2>📖 Descripción</h2>
        <p>${receta.descripcion || "Sin descripción disponible."}</p>
      </article>

      <article class="receta-bloque receta-ingredientes-pro">
        <h2>🥬 Ingredientes</h2>
        <ul>
          ${ingredientes.map((item) => `<li>${item}</li>`).join("")}
        </ul>
      </article>

      <article class="receta-bloque receta-pasos-pro">
        <h2>👨‍🍳 Preparación paso a paso</h2>
        <ol>
          ${pasos.map((paso) => `<li>${paso}</li>`).join("")}
        </ol>
      </article>

      <article class="receta-bloque receta-consejo">
        <h2>⭐ Consejo</h2>
        <p>Lee todos los pasos antes de empezar y prepara los ingredientes para cocinar más rápido.</p>
      </article>
    </section>

    <button id="btn-favorito" data-id="${receta.id || receta.id_receta}" class="btn-primario btn-favorito-pro">
    ❤️ Añadir a favoritos
    </button>
  `;

  $("#receta-detalle").html(html);
}

$(document).on("click", "#btn-favorito", async function () {
  const idReceta = $(this).attr("data-id");

  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("tokenSaborGlobal") ||
    localStorage.getItem("access_token");

  console.log("ID receta:", idReceta);
  console.log("Token:", token);

  if (!token) {
    alert("Debes iniciar sesión para guardar favoritos.");
    window.location.href = "login.html";
    return;
  }

  try {
    const response = await fetch(`http://127.0.0.1:8000/api/v1/favoritos/${idReceta}`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    const data = await response.json().catch(() => null);

    console.log("Status favoritos:", response.status);
    console.log("Respuesta favoritos:", data);

    if (!response.ok) {
      if (response.status === 400 || response.status === 409) {
        alert("Esta receta ya está en tus favoritos ❤️");
        return;
      }

      alert(data?.detail || "No se pudo añadir a favoritos.");
      return;
    }

    alert("Receta añadida a favoritos ❤️");

  } catch (error) {
    console.error("Error real favoritos:", error);
    alert("Error al añadir a favoritos.");
  }
});