const API_RECETAS = "http://127.0.0.1:8000/api/v1/recetas";
const API_CATEGORIAS = "http://127.0.0.1:8000/api/v1/categorias";

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("form-anadir-receta");
  const mensaje = document.getElementById("mensaje-receta");
  const avisoLogin = document.getElementById("aviso-login");
  const token = localStorage.getItem("token");

  cargarCategorias();

  if (!token) {
    avisoLogin.textContent = "Debes iniciar sesión para añadir recetas.";
    avisoLogin.style.color = "#b00020";
    form.querySelector("button[type='submit']").disabled = true;
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const imagenInput = document.getElementById("imagen");
    const formData = new FormData();

    formData.append("nombre", obtenerValor("nombre"));
    formData.append("descripcion", obtenerValor("descripcion"));
    formData.append("pais", obtenerValor("pais"));
    formData.append("tiempo_preparacion", obtenerValor("tiempo_preparacion"));
    formData.append("dificultad", obtenerValor("dificultad"));
    formData.append("id_categoria", obtenerValor("id_categoria"));
    formData.append("ingredientes", obtenerValor("ingredientes"));
    formData.append("pasos", obtenerValor("pasos"));

    if (imagenInput.files.length > 0) {
      formData.append("imagen", imagenInput.files[0]);
    }

    try {
      mensaje.textContent = "Guardando receta...";
      mensaje.style.color = "#555";

      const response = await fetch(API_RECETAS, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || "No se pudo guardar la receta");
      }

      const recetaCreada = await response.json();

      mensaje.textContent = "Receta añadida correctamente.";
      mensaje.style.color = "green";

      form.reset();

      setTimeout(() => {
        window.location.href = `receta.html?id=${recetaCreada.id}`;
      }, 900);

    } catch (error) {
      console.error(error);
      mensaje.textContent = `Error: ${error.message}`;
      mensaje.style.color = "#b00020";
    }
  });
});

function obtenerValor(id) {
  return document.getElementById(id).value.trim();
}

async function cargarCategorias() {
  const select = document.getElementById("id_categoria");

  try {
    const response = await fetch(API_CATEGORIAS);

    if (!response.ok) {
      throw new Error("No se pudieron cargar las categorías");
    }

    const categorias = await response.json();

    select.innerHTML = '<option value="">Selecciona una categoría</option>';

    categorias.forEach((categoria) => {
      const option = document.createElement("option");
      option.value = categoria.id;
      option.textContent = categoria.nombre;
      select.appendChild(option);
    });

  } catch (error) {
    console.error(error);
    select.innerHTML = '<option value="">Error al cargar categorías</option>';
  }
}