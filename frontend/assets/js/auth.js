const API_AUTH = "http://127.0.0.1:8000/api/v1/auth";

$(function () {
  const $navToggle = $(".nav-toggle");
  const $nav = $(".nav");

  $navToggle.on("click", function () {
    $nav.toggleClass("nav--open");
  });

  const usuarioGuardado = JSON.parse(localStorage.getItem("usuarioSaborGlobal"));
  actualizarHeader(usuarioGuardado);

  $("#login-form").on("submit", async function (e) {
    e.preventDefault();

    const email = $("#correo-usuario").val().trim();
    const password = $("#password-usuario").val().trim();

    if (!email || !password) {
      $("#auth-estado").text("Completa email y contraseña.");
      return;
    }

    try {
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const response = await fetch(`${API_AUTH}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error("Login incorrecto");
      }

      const data = await response.json();

      localStorage.setItem("token", data.access_token);

      const meResponse = await fetch(`${API_AUTH}/me`, {
        headers: {
          "Authorization": `Bearer ${data.access_token}`
        }
      });

      const usuario = await meResponse.json();

      localStorage.setItem("usuarioSaborGlobal", JSON.stringify({
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        id_rol: usuario.id_rol
      }));

      $("#auth-estado").text("Sesión iniciada correctamente. Redirigiendo...");

      setTimeout(() => {
        window.location.href = "perfil.html";
      }, 800);

    } catch (error) {
      console.error(error);
      $("#auth-estado").text("Email o contraseña incorrectos.");
    }
  });

  if ($("#perfil-nombre").length) {
    if (usuarioGuardado) {
      $("#perfil-nombre").text(usuarioGuardado.nombre);
      $("#perfil-email").text(usuarioGuardado.email);
      $("#perfil-avatar").text(usuarioGuardado.nombre.charAt(0).toUpperCase());
    } else {
      $("#perfil-nombre").text("Invitado");
      $("#perfil-email").text("No has iniciado sesión todavía");
      $("#perfil-avatar").text("?");
    }
  }

  $("#cerrar-sesion-btn").on("click", function () {
    localStorage.removeItem("usuarioSaborGlobal");
    localStorage.removeItem("token");
    window.location.href = "login.html";
  });

  function actualizarHeader(usuario) {
    const $loginLink = $("#header-login-link");

    if (!$loginLink.length) return;

    if (usuario && usuario.nombre) {
      $loginLink.text(usuario.nombre);
      $loginLink.attr("href", "perfil.html");
    } else {
      $loginLink.text("Iniciar sesión");
      $loginLink.attr("href", "login.html");
    }
  }
});