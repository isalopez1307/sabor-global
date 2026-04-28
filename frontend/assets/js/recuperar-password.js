$(function () {
  $("#recuperar-form").on("submit", async function (event) {
    event.preventDefault();

    const email = $("#correo-recuperar").val().trim();

    $("#recuperar-estado").text("Procesando solicitud...");

    try {
      const response = await fetch("http://127.0.0.1:8000/api/v1/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email
        })
      });

      if (!response.ok) {
        throw new Error("No se pudo procesar la solicitud");
      }

      $("#recuperar-estado").text("Si el correo existe, recibirás instrucciones para recuperar tu contraseña.");

    } catch (error) {
      $("#recuperar-estado").text(error.message);
    }
  });
});