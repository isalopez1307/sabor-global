const API_FAVORITOS = "http://127.0.0.1:8000/api/v1/favoritos";

$(function () {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("tokenSaborGlobal");

  const usuario =
    JSON.parse(localStorage.getItem("usuarioSaborGlobal")) ||
    JSON.parse(localStorage.getItem("usuario")) ||
    JSON.parse(localStorage.getItem("user"));

  if (!token || !usuario) {
    window.location.href = "login.html";
    return;
  }

  const nombre = usuario.nombre || "Usuario";
  const email = usuario.email || usuario.correo || "Sin email";
  const inicial = nombre.charAt(0).toUpperCase();

  $("#perfil-avatar").text(inicial);
  $("#perfil-nombre").text(nombre);
  $("#perfil-email").text(email);

  $("#cerrar-sesion-btn").on("click", function () {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenSaborGlobal");
    localStorage.removeItem("usuario");
    localStorage.removeItem("usuarioSaborGlobal");
    localStorage.removeItem("user");

    window.location.href = "login.html";
  });

  cargarFavoritos();
});

async function cargarFavoritos() {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("tokenSaborGlobal");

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
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error("No se pudieron cargar favoritos");
    }

    const favoritos = await response.json();
    mostrarFavoritos(favoritos);

  } catch (error) {
    console.error(error);
    estado.textContent = "Todavía no tienes recetas favoritas.";
  }
}

function mostrarFavoritos(favoritos) {
  const estado = document.getElementById("favoritos-estado");
  const lista = document.getElementById("lista-favoritos");

  lista.innerHTML = "";

  if (!favoritos || favoritos.length === 0) {
    estado.textContent = "Todavía no tienes recetas favoritas.";
    return;
  }

  estado.textContent = `Tienes ${favoritos.length} receta(s) favorita(s).`;

  favoritos.forEach((fav) => {
    const li = document.createElement("li");
    li.classList.add("tarjeta-receta");

    li.innerHTML = `
      <div class="contenido-receta">
        <h3>${fav.nombre}</h3>
        <p>${fav.descripcion || "Sin descripción disponible."}</p>
        <p><strong>Dificultad:</strong> ${fav.dificultad || "No indicada"}</p>

        <a href="receta.html?id=${fav.id_receta}" class="btn-secundario">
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
      await eliminarFavorito(btn.dataset.id);
    });
  });
}

async function eliminarFavorito(idReceta) {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("tokenSaborGlobal");

  try {
    const response = await fetch(`${API_FAVORITOS}/${idReceta}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`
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