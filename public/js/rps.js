(() => {
  const API = window.location.hostname === "localhost"
    ? "http://localhost:3000"
    : "https://www.cosmicpass.space";

  const parametros = new URLSearchParams(window.location.search);
  const slug = (parametros.get("productora") || "").trim();

  const lista = document.getElementById("lista-rps");
  const contador = document.getElementById("contador-rps");
  const nombreProductora = document.getElementById("nombre-productora");
  const volver = document.getElementById("volver-productora");

  function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[caracter]);
  }

  function mostrarMensaje(titulo, mensaje) {
    lista.innerHTML = `
      <div class="estado-pagina">
        <strong>${escaparHTML(titulo)}</strong>
        ${escaparHTML(mensaje)}
      </div>
    `;
  }

  function normalizarInstagram(valor) {
    const texto = String(valor || "").trim();

    if (!texto) return "";

    if (/^https?:\/\//i.test(texto)) {
      try {
        const url = new URL(texto);

        if (!["instagram.com", "www.instagram.com"].includes(
          url.hostname.toLowerCase()
        )) {
          return "";
        }

        return url.href;
      } catch {
        return "";
      }
    }

    const usuario = texto
      .replace(/^@/, "")
      .replace(/^instagram\.com\//i, "")
      .replace(/\/+$/, "");

    if (!/^[a-zA-Z0-9._]{1,30}$/.test(usuario)) {
      return "";
    }

    return `https://www.instagram.com/${usuario}/`;
  }

function normalizarURL(valor) {
  let texto = String(valor || "").trim();

  if (!texto) return "";

  // Agregar HTTPS cuando no tenga protocolo
  if (!/^https?:\/\//i.test(texto)) {
    texto = `https://${texto}`;
  }

  try {
    const url = new URL(texto);

    if (!["http:", "https:"].includes(url.protocol)) {
      return "";
    }

    return url.href;
  } catch {
    return "";
  }
}

  function normalizarTelefono(valor) {
    const texto = String(valor || "").trim();
    const digitos = texto.replace(/\D/g, "");

    if (digitos.length < 10 || digitos.length > 15) {
      return "";
    }

    return digitos;
  }

  function crearTarjeta(rp) {
    const nombre = String(rp.nombre || "").trim() || "Representante";
    const inicial = nombre.charAt(0).toUpperCase();
    const telefono = normalizarTelefono(rp.telefono);
    const instagram = normalizarInstagram(rp.instagram);
    const foto = String(rp.foto_url || "").trim();
    const url = normalizarURL(rp.url);
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta";

    const avatar = document.createElement("div");
    avatar.className = "avatar";

    if (foto) {
      const img = document.createElement("img");
      img.src = foto;
      img.alt = `Fotografía de ${nombre}`;
      img.loading = "lazy";

      img.onerror = () => {
        avatar.replaceChildren();
        avatar.textContent = inicial;
      };

      avatar.appendChild(img);
    } else {
      avatar.textContent = inicial;
    }

    const botones = [];

    if (telefono) {
      const productora = nombreProductora.textContent.trim() || slug.replace(/-/g, " ");

      const textoMensaje = `Hola, me gustaría recibir información sobre los eventos de ${productora}. ¿Me podrías compartir los próximos eventos y sus detalles?`;
      const mensaje = encodeURIComponent(textoMensaje);

      botones.push(`
        <a
          class="boton-contacto whatsapp"
          href="https://wa.me/${telefono}?text=${mensaje}"
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp ↗
        </a>
      `);
    }

    if (instagram) {
      botones.push(`
        <a
          class="boton-contacto instagram"
          href="${escaparHTML(instagram)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          Instagram ↗
        </a>
      `);
    }


    if (url) {
  botones.push(`
    <a
      class="boton-contacto enlace-externo"
      href="${escaparHTML(url)}"
      target="_blank"
      rel="noopener noreferrer"
    >
      Conocenos Mas ↗
    </a>
  `);
}

    tarjeta.innerHTML = `
      <div class="avatar-container"></div>

      <div class="estado">
        <span class="punto"></span>
        RP autorizado
      </div>

      <h3 class="nombre-rp">${escaparHTML(nombre)}</h3>

      <p class="subtitulo">
        Representante de la productora
      </p>

      <div class="contactos">
        ${
          botones.length
            ? botones.join("")
            : '<div class="sin-contacto">Sin datos de contacto disponibles</div>'
        }
      </div>
    `;

    tarjeta.querySelector(".avatar-container").replaceWith(avatar);

    return tarjeta;
  }

  async function cargarRPs() {
    if (!slug) {
      contador.textContent = "";
      mostrarMensaje(
        "Productora no especificada",
        "Regresa a la página de la productora y selecciona RPs autorizados."
      );
      return;
    }

    volver.href = `/productora/${encodeURIComponent(slug)}`;

    try {
      const respuesta = await fetch(
        `${API}/api/productora/${encodeURIComponent(slug)}/rps`
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok || !datos.success) {
        throw new Error(
          datos.error || "No fue posible consultar los representantes."
        );
      }

      nombreProductora.textContent =
        datos.productora || slug.replace(/-/g, " ");

      const rps = Array.isArray(datos.rps) ? datos.rps : [];

      lista.replaceChildren();
      contador.textContent =
        `${rps.length} ${rps.length === 1 ? "representante" : "representantes"}`;

      if (rps.length === 0) {
        mostrarMensaje(
          "Aún no hay representantes disponibles",
          "Esta productora todavía no tiene RPs activos para mostrar."
        );
        return;
      }

      rps.forEach(rp => {
        lista.appendChild(crearTarjeta(rp));
      });

    } catch (error) {
      console.error("Error cargando RPs públicos:", error);

      contador.textContent = "";
      mostrarMensaje(
        "No pudimos cargar los representantes",
        error.message || "Intenta nuevamente más tarde."
      );
    }
  }

  cargarRPs();
})();
