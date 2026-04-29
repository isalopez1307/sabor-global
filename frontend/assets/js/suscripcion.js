document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("form-suscripcion");
  const inputEmail = document.getElementById("email-suscripcion");
  const mensaje = document.getElementById("mensaje-suscripcion");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = inputEmail.value.trim();

    if (email === "") {
      mensaje.textContent = "Por favor, introduce un correo electrónico.";
      mensaje.className = "mensaje-suscripcion error";
      return;
    }

    mensaje.textContent =
      "Gracias por suscribirte. Recibirás nuestras últimas novedades en tu correo.";
    mensaje.className = "mensaje-suscripcion exito";

    inputEmail.value = "";
  });
});