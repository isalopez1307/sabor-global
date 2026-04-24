const API_FAVORITOS = "http://127.0.0.1:8000/api/v1/favoritos";

document.addEventListener("DOMContentLoaded", () => {
  cargarFavoritos();
});

async function cargarFavoritos() {
  const token = localStorage.getItem("token");
  const estado = document.getElementById("favoritos-estado");
  const lista = document.getElementById("lista-favoritos");

  if (!token) {
    estado.textContent = "Inicia sesión para ver tus favoritos.";
    lista.innerHTML = "";
    return;
  }

  try {
    const response = await fetch(API_FAVORITOS, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error("No se pudieron cargar favoritos");
    }

    const favoritos = await response.json();
    mostrarFavoritos(favoritos);

  } catch (error) {
    console.error(error);
    estado.textContent = "No se pudieron cargar tus favoritos.";
  }
}

function mostrarFavoritos(favoritos) {
  const estado = document.getElementById("favoritos-estado");
  const lista = document.getElementById("lista-favoritos");

  lista.innerHTML = "";

  if (!favoritos.length) {
    estado.textContent = "Todavía no tienes recetas favoritas.";
    return;
  }

  estado.textContent = `Tienes ${favoritos.length} receta(s) favorita(s).`;

  favoritos.forEach((fav) => {
    const li = document.createElement("li");
    li.classList.add("receta-card");

    li.innerHTML = `
      <div class="receta-info">
        <h3>${fav.nombre}</h3>
        <p>${fav.descripcion || "Sin descripción disponible."}</p>
        <p><strong>Dificultad:</strong> ${fav.dificultad || "No indicada"}</p>

        <a href="receta.html?id=${fav.id_receta}" class="btn-receta">
          Ver receta
        </a>

        <button class="btn-secundario btn-eliminar-favorito" data-id="${fav.id_receta}">
          Eliminar de favoritos
        </button>
      </div>
    `;

    lista.appendChild(li);
  });

  activarEliminarFavoritos();
}

function activarEliminarFavoritos() {
  document.querySelectorAll(".btn-eliminar-favorito").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const idReceta = btn.dataset.id;
      await eliminarFavorito(idReceta);
    });
  });
}

async function eliminarFavorito(idReceta) {
  const token = localStorage.getItem("token");

  try {
    const response = await fetch(`${API_FAVORITOS}/${idReceta}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error("No se pudo eliminar favorito");
    }

    cargarFavoritos();

  } catch (error) {
    console.error(error);
    alert("No se pudo eliminar el favorito.");
  }
}