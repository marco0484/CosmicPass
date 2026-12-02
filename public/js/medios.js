
const API_MEDIOS = window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
  ? "http://localhost:3000"
  : "https://www.cosmicpass.space";

document.addEventListener("DOMContentLoaded", () => {
  const formulario = document.getElementById("formMedio");
  if (!formulario) return;

  const boton = document.getElementById("btnEnviar");
  const mensaje = document.getElementById("mensaje");
  const modalRegistro = document.getElementById("modalRegistro");
  const cerrarModalRegistro = document.getElementById("cerrarModalRegistro");

  if (!modalRegistro || !cerrarModalRegistro) {
    console.error("No se encontró el HTML del modal de registro.");
    return;
  }

  cerrarModalRegistro.addEventListener("click", () => {
    modalRegistro.classList.remove("activo");
  });

  formulario.addEventListener("submit", async e => {
    e.preventDefault();

    if (!formulario.reportValidity()) return;

    const datos = {
                    nombre:        document.getElementById("nombre").value.trim(),
                    responsable:   document.getElementById("responsable").value.trim(),
                    email:         document.getElementById("email").value.trim(),
                    telefono:      document.getElementById("telefono").value.trim(),
                    redes_sociales: {
                    instagram:     document.getElementById("instagram").value.trim(),
                    facebook:      document.getElementById("facebook").value.trim(),
                    tiktok:        document.getElementById("tiktok").value.trim(),
                    web:           document.getElementById("web").value.trim()
                   }
                   };

    boton.disabled = true;
    boton.textContent = "ENVIANDO REGISTRO...";

    try {
      const respuesta = await fetch(`${API_MEDIOS}/api/medios/solicitudes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
      });

      const resultado = await respuesta.json();

      if (!respuesta.ok || !resultado.success) {
        throw new Error(resultado.error || "No fue posible enviar el registro.");
      }

      formulario.reset();
      mensaje.className = "message";
      modalRegistro.classList.add("activo");
      boton.textContent = "REGISTRO ENVIADO";

    } catch (error) {
      console.error("Error registrando medio:", error);
      mensaje.textContent = error.message;
      mensaje.className = "message error";
      boton.disabled = false;
      boton.textContent = "ENVIAR REGISTRO";
    }
  });
});
