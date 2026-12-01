const API_MEDIOS = window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
  ? "http://localhost:3000"
  : "https://www.cosmicpass.space";

document.addEventListener("DOMContentLoaded", () => {

  const formulario = document.getElementById("formMedio");
  const inputLogo = document.getElementById("logo");
  const preview = document.getElementById("logoPreview");
  const boton = document.getElementById("btnEnviar");
  const mensaje = document.getElementById("mensaje");

  if (!formulario) return;

  inputLogo.addEventListener("change", () => {

    const archivo = inputLogo.files[0];

    preview.style.display = "none";

    if (!archivo) return;

    const tiposPermitidos = [
      "image/png",
      "image/jpeg",
      "image/webp"
    ];

    if (!tiposPermitidos.includes(archivo.type)) {
      mostrarMensaje("Selecciona un archivo PNG, JPG o WEBP.", "error");
      inputLogo.value = "";
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      mostrarMensaje("El logo no puede superar los 5 MB.", "error");
      inputLogo.value = "";
      return;
    }

    const lector = new FileReader();

    lector.onload = e => {
      preview.src = e.target.result;
      preview.style.display = "block";
    };

    lector.readAsDataURL(archivo);

  });

  formulario.addEventListener("submit", async e => {

    e.preventDefault();

    mensaje.className = "message";
    mensaje.textContent = "";

    if (!formulario.reportValidity()) return;

    const archivo = inputLogo.files[0];

    if (!archivo) {
      mostrarMensaje("Debes seleccionar el logotipo de tu medio.", "error");
      return;
    }

    const datos = new FormData();

    datos.append("nombre", document.getElementById("nombre").value.trim());
    datos.append("responsable", document.getElementById("responsable").value.trim());
    datos.append("email", document.getElementById("email").value.trim());
    datos.append("telefono", document.getElementById("telefono").value.trim());
    datos.append("logo", archivo);

    datos.append("redes_sociales", JSON.stringify({
      instagram: document.getElementById("instagram").value.trim(),
      facebook: document.getElementById("facebook").value.trim(),
      tiktok: document.getElementById("tiktok").value.trim(),
      web: document.getElementById("web").value.trim()
    }));

    boton.disabled = true;
    boton.textContent = "ENVIANDO REGISTRO...";

    try {

      const respuesta = await fetch(
        `${API_MEDIOS}/api/medios/solicitudes`,
        {
          method: "POST",
          body: datos
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado.success) {
        throw new Error(
          resultado.error || "No fue posible enviar tu registro."
        );
      }

      formulario.reset();
      preview.src = "";
      preview.style.display = "none";

      mostrarMensaje(
        "¡Registro recibido! Tu solicitud para The Beginning fue enviada correctamente. El equipo de Cosmic Pass revisará tu información.",
        "success"
      );

      boton.textContent = "REGISTRO ENVIADO";

    } catch (error) {

      console.error("Error enviando registro de medio:", error);

      mostrarMensaje(error.message, "error");

      boton.disabled = false;
      boton.textContent = "ENVIAR REGISTRO";

    }

  });

  function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = `message ${tipo}`;
    mensaje.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  }

});
