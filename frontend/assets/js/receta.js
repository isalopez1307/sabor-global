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

function mostrarReceta(receta) {
  const imagen = obtenerImagenDetalle(receta);

  const html = `
    <h1>${receta.nombre}</h1>

    <p><strong>País:</strong> ${receta.pais || "Internacional"}</p>
    <p><strong>Categoría:</strong> ${receta.categoria || "Sin categoría"}</p>
    <p><strong>Tiempo:</strong> ${receta.tiempo_preparacion} min</p>
    <p><strong>Dificultad:</strong> ${receta.dificultad}</p>

    <img src="${imagen}" class="receta-detalle-imagen" alt="${receta.nombre}">

    <h3>Descripción</h3>
    <p>${receta.descripcion}</p>

    <h3>Ingredientes</h3>
    <p>${receta.ingredientes}</p>

    <h3>Pasos</h3>
    <p>${receta.pasos}</p>

    <button id="btn-favorito" data-id="${receta.id}" class="btn-primario">
      Añadir a favoritos
    </button>
  `;

  $("#receta-detalle").html(html);
}

$(document).on("click", "#btn-favorito", async function () {
  const idReceta = $(this).data("id");
  const token = localStorage.getItem("token");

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

    if (!response.ok) {
      throw new Error("No se pudo guardar favorito");
    }

    alert("Receta añadida a favoritos");

  } catch (error) {
    console.error(error);
    alert("Error al añadir a favoritos.");
  }
});