$(function () {
  $("#registro-form").on("submit", async function (event) {
    event.preventDefault();

    const nombre = $("#nombre-registro").val().trim();
    const email = $("#correo-registro").val().trim();
    const password = $("#password-registro").val();

    $("#registro-estado").text("Creando cuenta...");

   const datos = {
        tipo: "usuario",
        nombre: nombre,
        apellidos: "Sin apellidos",
        email: email,
        password: password
    };

    console.log("Enviando:", datos);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/v1/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
      });

      const data = await response.json();

      console.log("Respuesta backend:", data);

      if (!response.ok) {
        let mensaje = "No se pudo crear la cuenta.";

        if (Array.isArray(data.detail)) {
          mensaje = data.detail
            .map(error => {
              const campo = error.loc ? error.loc.join(" > ") : "campo";
              return `${campo}: ${error.msg}`;
            })
            .join(" | ");
        } else if (typeof data.detail === "string") {
          mensaje = data.detail;
        }

        throw new Error(mensaje);
      }

      $("#registro-estado").text("Cuenta creada correctamente. Redirigiendo...");

      setTimeout(function () {
        window.location.href = "login.html";
      }, 1200);

    } catch (error) {
      $("#registro-estado").text(error.message);
    }
  });
});