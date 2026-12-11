const API = window.location.hostname === "localhost"
  || window.location.hostname === "127.0.0.1"
  ? "http://localhost:3000"
  : "https://www.cosmicpass.space";

let selectedTicket = null;
let ticketQuantity = 1;
let generatingTicket = false;
let selectedEventId = null;
let pendingPaymentMethod = null;
const slug = window.location.pathname.split("/").pop();

if (!slug) {
  console.error("Slug no encontrado");
}

function scrollToEvents() {
  document.querySelector(".producer-events-section")
    ?.scrollIntoView({ behavior: "smooth" });
}

function formatDate(date) {
  if (!date) return "Fecha por confirmar";

  const safeDate = String(date).replace(" ", "T");
  const parsedDate = new Date(safeDate);

  if (isNaN(parsedDate.getTime())) {
    return "Fecha por confirmar";
  }

  return parsedDate.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function renderEvents(eventos) {
  const container = document.getElementById("producer-events");
  const pastContainer = document.querySelector(".past-cards");

  if (!container) return;

  container.innerHTML = "";
  if (pastContainer) pastContainer.innerHTML = "";

  if (!eventos || !eventos.length) {
    container.innerHTML = "<p>No hay eventos disponibles</p>";
    return;
  }

  const parseDate = (value) => {
    if (!value) return null;
    const [year, month, day] = String(value).substring(0, 10).split("-").map(Number);
    if (!year || !month || !day) return null;
    return new Date(year, month - 1, day);
  };

  const formatEventDate = (inicio, fin) => {
    const start = parseDate(inicio);
    const end = parseDate(fin) || start;

    if (!start) return "Fecha por confirmar";

    const options = { day: "numeric", month: "long", year: "numeric" };

    if (start.getTime() === end.getTime()) {
      return start.toLocaleDateString("es-MX", options);
    }

    if (start.getMonth() === end.getMonth() &&
        start.getFullYear() === end.getFullYear()) {
      return `${start.getDate()} – ${end.toLocaleDateString("es-MX", options)}`;
    }

    return `${start.toLocaleDateString("es-MX", options)} – ${end.toLocaleDateString("es-MX", options)}`;
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const activeEvents = [];
  const pastEvents = [];

  eventos.forEach(evento => {
    if (Number(evento.ind_activo) === 3) return;

    const inicio = parseDate(evento.event_date || evento.date || evento.fecha);
    const fin = parseDate(evento.event_end_date) || inicio;

    if (!inicio) {
      activeEvents.push(evento);
      return;
    }

    if (fin >= today) {
      activeEvents.push(evento);
    } else {
      pastEvents.push(evento);
    }
  });

  const createCard = (evento, isPast = false) => {
    const card = document.createElement("div");
    card.classList.add("event-card");

    if (isPast) card.classList.add("past-event-card");

    card.innerHTML = `
      <img
        src="${evento.image?.startsWith('http') ? evento.image : '/' + String(evento.image || '').replace(/^\/+/, '')}"
        alt="${evento.name}"
        loading="lazy"
        >
      <div class="info">
        <h3>${evento.name}</h3>
        <p>📍 ${evento.city || "México"}</p>
        <p>📅 ${formatEventDate(evento.event_date, evento.event_end_date)}</p>
        ${
          isPast
            ? `<span class="past-label">Evento finalizado</span>`
            : `
              <p class="price">$${evento.price}</p>
              <button onclick="openTicketModal('${evento.name}', ${evento.id})">
                ${Number(evento.price) === 0 ? "Free Access" : "Pagar Mi Ticket"}
              </button>
            `
        }
      </div>
    `;

    return card;
  };

  activeEvents.forEach(evento => {
    container.appendChild(createCard(evento));
  });

  pastEvents.forEach(evento => {
    if (pastContainer) {
      pastContainer.appendChild(createCard(evento, true));
    }
  });
}


function renderFeatures(features) {

  const tag = document.getElementById("producer-tag");

  if (tag) {
    tag.innerHTML = "";

const headers = features.filter(f => Number(f.level) === 1);


headers.forEach(header => {

  const div = document.createElement("div");
  div.classList.add("feature-header-card");

  div.innerHTML = `
    <span class="icon">${header.icon || ""}</span>
    <span class="text">${header.name}</span>
  `;

  const nombreFeature = String(header.name || "")
    .trim()
    .toLowerCase();

  // RPs autorizados: conserva la navegación actual
  if (
    Number(header.id_features) === 10 ||
    nombreFeature === "rps autorizados"
  ) {
    div.style.cursor = "pointer";

    div.addEventListener("click", () => {
      window.location.href =
        `/rps_publicos.html?productora=${encodeURIComponent(slug)}`;
    });
  }

  // Eventos Pasados: desplaza hasta la sección correspondiente
  if (nombreFeature.includes("eventos pasados")) {
    div.style.cursor = "pointer";

    div.addEventListener("click", () => {
  window.location.href =
    `/eventos-pasados.html?productora=${encodeURIComponent(slug)}`;
});
  }

  
  // Mercancía: abre la tienda de la productora
  if (nombreFeature.includes("mercancía") ||
      nombreFeature.includes("mercancia")) {
    div.style.cursor = "pointer";

    div.addEventListener("click", () => {
      window.location.href =
        `/mercancia.html?productora=${encodeURIComponent(slug)}`;
    });
  }

  // Talleres: abre los talleres de la productora
  if (nombreFeature.includes("talleres")) {
    div.style.cursor = "pointer";

    div.addEventListener("click", () => {
      window.location.href =
        `/talleres.html?productora=${encodeURIComponent(slug)}`;
    });
  }




  // Apoyando Patitas
  const idFeaturePatitas = Number(
    header.id_features ?? header.id_feature ?? header.id
  );

  const nombrePatitas = nombreFeature
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (
    idFeaturePatitas === 30 ||
    nombrePatitas.includes("apoyando patitas")
  ) {
    div.style.cursor = "pointer";
    div.style.pointerEvents = "auto";

    div.addEventListener("click", function () {
      window.location.assign(
        "/apoyando-patitas.html?productora=" +
        encodeURIComponent(slug || "")
      );
    });
  }



  tag.appendChild(div);
});

  }

  const badgesContainer = document.querySelector(".badges");

  if (badgesContainer) {
    badgesContainer.innerHTML = "";

const badges = features.filter(f => Number(f.level) === 2);

    badges.forEach(f => {
      const span = document.createElement("span");
      span.textContent = `${f.icon || ""} ${f.name}`;
      badgesContainer.appendChild(span);
    });
  }


  const trustContainer = document.querySelector(".trust-grid");

  if (trustContainer) {
    trustContainer.innerHTML = "";

const trust = features
  .filter(f => Number(f.level) === 3)
  .sort((a, b) =>
    Number(a.subnivel ?? 3) - Number(b.subnivel ?? 3) ||
    Number(a.id_features ?? 0) - Number(b.id_features ?? 0)
  );
    trust.forEach(f => {
      const div = document.createElement("div");
      div.classList.add("trust-item");

      const rutaImagen = String(f.icon || "").trim();

      if (rutaImagen) {
        const imagen = document.createElement("img");
        imagen.classList.add("trust-item-image");
        imagen.alt = f.name || "DJ";

        imagen.src = rutaImagen.startsWith("http")
          ? rutaImagen
          : `/${rutaImagen.replace(/^\/+/, "")}`;

        imagen.onerror = () => {
          imagen.style.display = "none";
        };

        div.appendChild(imagen);
      }

      const titulo = document.createElement("h3");
      titulo.textContent = f.name || "";
      div.appendChild(titulo);

      trustContainer.appendChild(div);
    });
  }
}


function renderProducer(data, eventos) {

  document.getElementById("producer-name").textContent = data.name;
    const productoraLogo = document.getElementById("productoraLogo");

if (productoraLogo) {
  productoraLogo.textContent = data.name;
}

  document.getElementById("historia").textContent =
    data.historia ||
    data.description ||
    "";

  document.title = `${data.name} | Cosmic Pass`;
  const cover    = document.getElementById("producer-cover");

  if (cover) {

cover.src =
  eventos?.[0]?.image
    ? `/${eventos[0].image}`
    : data.cover
      ? `/${data.cover}`
      : "";

    cover.onerror = () => {
      cover.style.display = "none";
    };

  }
  
const logo = document.getElementById("producer-logo");

if (logo) {
  const rutaLogo =
    data.logo ||
    eventos?.find(evento => evento.logo)?.logo ||
    "";

  logo.style.display = "";

  logo.src = rutaLogo
    ? (rutaLogo.startsWith("http")
        ? rutaLogo
        : `/${rutaLogo.replace(/^\/+/, "")}`)
    : "";

  logo.onerror = () => {
    logo.style.display = "none";
  };
}

  if (logo) {

const parseLocalDate = (value) => {
  if (!value) return null;
  const [year, month, day] = String(value).substring(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
};

const hoy = new Date();
hoy.setHours(0, 0, 0, 0);

const eventoActual = (eventos || [])
  .filter(evento => {
    const fechaFin = parseLocalDate(evento.event_end_date || evento.event_date);
    return fechaFin && fechaFin >= hoy;
  })
  .sort((a, b) =>
    String(a.event_date || "").substring(0, 10)
      .localeCompare(String(b.event_date || "").substring(0, 10))
  )[0];

const rutaCover = eventoActual?.image || data.cover || "";

cover.src = rutaCover
  ? (rutaCover.startsWith("http")
      ? rutaCover
      : `/${rutaCover.replace(/^\/+/, "")}`)
  : "";

    logo.onerror = () => {
      logo.style.display = "none";
    };

  }

  function setSocial(id, value) {

    const el =
      document.getElementById(id);

    if (!el) return;

    if (value) {

      el.href = value;

    } else {

      el.style.display = "none";

    }

  }

  setSocial("whatsapp", data.whatsapp);
  setSocial("fb", data.facebook);
  setSocial("insta", data.instagram);
  setSocial("tiktok", data.tiktok);
  setSocial("x", data.x);
  setSocial("fbevent", data.fbevent);

}

async function loadData() {

  try {

const res = await fetch(
  `${API}/api/productora/${slug}`
);

    if (!res.ok) {
      throw new Error( "Error cargando productora");
    }

const data = await res.json();

renderProducer(
  data.productora,
  data.eventos || []
);

    renderEvents( data.eventos || [] );
    renderFeatures( data.features || []);

  } catch (err) {

  }

}

loadData();

function irEvento(id) { window.location.href = `evento.html?id=${id}`;}
function irHome() { window.location.href = "index.html";}

async function openTicketModal(eventName, eventId) {
  const modal = document.getElementById("ticket-modal");
  const title = document.getElementById("modal-event-name");
  const container = document.getElementById("ticket-options");

  if (!modal || !title || !container) {
    return;
  }

  document.querySelector(".ticket-kicker").style.display = "";
  document.querySelector(".modal-step").style.display = "";
  document.querySelector(".ticket-sub").innerText ="Selecciona el método de pago que prefieras.";
  document.querySelector(".checkout-summary").style.display = "none";
  document.querySelector(".btn-buy-final").innerText ="Continuar compra";
  title.textContent ="Elige cómo pagar tu acceso";
  container.innerHTML = "<p>Cargando boletos...</p>";
  modal.classList.add("active");

pendingPaymentMethod = null;
selectedTicket = null;
ticketQuantity = 1;

const resumen = document.querySelector("#ticket-modal .checkout-summary");
const btnContinuar = document.querySelector("#ticket-modal .btn-buy-final");
if (resumen) resumen.style.display = "none";
if (btnContinuar) btnContinuar.disabled = true;

const globalQty = document.getElementById("global-ticket-qty");
const globalTotal = document.getElementById("global-ticket-total");

if (globalQty) {
  globalQty.disabled = false;
  globalQty.value = "1";
}

if (globalTotal) {
  globalTotal.innerHTML = "Total: $0";
}

  try {
    const res = await fetch(`${API}/eventos/${eventId}/tickets`);

    if (!res.ok) {
      throw new Error("Error cargando tickets");
    }

    const tickets = await res.json();

    if (!tickets.length) {
      container.innerHTML = `
        <p>No hay boletos disponibles</p>
      `;
      return;
    }

    container.innerHTML = "";
tickets.forEach(ticket => {

  const div = document.createElement("div");
  div.classList.add("ticket-option");

const agotado = Number(ticket.stock_disponible) <= 0;
if (agotado) {
  div.classList.add("sold-out");
  div.setAttribute("aria-disabled", "true");
}

/*
  div.innerHTML = `
 <div>
  <h3> ${ticket.tipo_ticket}</h3>
  <p> ${ticket.desc_ticket || ""} </p>

  ${
    agotado
  ? `<span class="ticket-mini-info ticket-sold-out">SOLD OUT</span>`
      : ` <span class="ticket-mini-info"> ${ticket.stock_disponible} disponibles </span>
        ${
          ticket.fecha_fin
            ? ` <span class="ticket-mini-info"> Hasta ${formatDate(ticket.fecha_fin)} </span> `
            : ""
        }
      `
  }

</div>
  <div class="ticket-price">
  ${
    Number(ticket.precio) === 0
      ? "Free Access"
      : `$${ticket.precio}`
  }
</div>
`;
*/

div.innerHTML = `
 <div>
  <h3>${ticket.tipo_ticket}</h3>
  <p>${ticket.desc_ticket || ""}</p>
  ${
    agotado
      ? `<span class="ticket-mini-info ticket-sold-out">SOLD OUT</span>`
      : `
        ${
          ticket.fecha_fin
            ? `<span class="ticket-mini-info">Hasta ${formatDate(ticket.fecha_fin)}</span>`
            : ""
        }
      `
  }
`;


div.addEventListener("click", () => {

    if (agotado) { alert("Este acceso está agotado.");
    return;
  }

  document
    .querySelectorAll(".ticket-option")
    .forEach(el => el.classList.remove("selected"));

  div.classList.add("selected");

  selectedTicket = ticket;
  selectedEventId = eventId;

const btnContinuar = document.querySelector("#ticket-modal .btn-buy-final");
if (btnContinuar) btnContinuar.disabled = false;

  const globalQty   = document.getElementById("global-ticket-qty");
  const globalTotal = document.getElementById("global-ticket-total");


  const updateGlobalTotal = () => {
  const esCortesia = Number(ticket.precio) === 0;

  if (esCortesia) {
    globalQty.value = "1";
    globalQty.disabled = true;
    ticketQuantity = 1;

    document.querySelector(".checkout-summary").style.display = "none";
    globalTotal.innerHTML = "Total: Cortesía";
    return;
  }

  document.querySelector(".checkout-summary").style.display = "";

  globalQty.disabled = false;

  const cantidad = Math.min(
    3,
    Math.max(1, Number(globalQty.value) || 1)
  );

  globalQty.value = String(cantidad);
  ticketQuantity = cantidad;

  globalTotal.innerHTML =
    `Total: $${Number(ticket.precio) * ticketQuantity}`;
};


  updateGlobalTotal();
  globalQty.onchange = updateGlobalTotal;

});

  container.appendChild(div);
});

  } catch (error) {
    container.innerHTML = `
      <p>Error cargando boletos</p>
    `;
  }
}

function closeTicketModal() {
  const modal = document.getElementById("ticket-modal");

  if (modal) {
    modal.classList.remove("active");
  }
}

function openUserDataModal() {
  const modal = document.getElementById("user-data-modal");

  if (modal) {
    modal.classList.add("active");
  }
}

function closeUserDataModal() {
  const modal = document.getElementById("user-data-modal");

  if (modal) {
    modal.classList.remove("active");
  }
}

async function generatepago() {

  if (generatingTicket) {return;}

  const nombre = document
    .getElementById("user-name")
    .value
    .trim();

  const email = document
    .getElementById("user-email")
    .value
    .trim();

  const telefono = document
    .getElementById("user-phone")
    .value
    .trim();

 if (!nombre || !email || !telefono) {
  alert("Todos los campos son obligatorios.");
  return;
}

const nombreLimpio = nombre.replace(/\s+/g, " ").trim();

if (nombreLimpio.length < 3) {
  alert("Ingresa un nombre válido.");
  return;
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!emailRegex.test(email)) {

  const input = document.getElementById("user-email");

  input.focus();
  input.classList.add("input-error");

  alert("Ingresa un correo electrónico válido.");

  return;
}

const dominiosBloqueados = [
  "mailinator.com",
  "yopmail.com",
  "guerrillamail.com",
  "temp-mail.org",
  "10minutemail.com"
];

const dominio =
  email.split("@")[1]?.toLowerCase();

if (dominiosBloqueados.includes(dominio)) {
  alert("No se permiten correos temporales.");
  return;
}


const phoneRegex =
  /^[0-9]{10}$/;

if (!phoneRegex.test(telefono)) {
  alert("El teléfono debe contener exactamente 10 dígitos.");
  return;
}

if (
  /^(\d)\1{9}$/.test(telefono) ||
  telefono === "1234567890"
) {
  alert("Ingresa un número telefónico válido.");
  return;
}

const generateButton =
  document.querySelector(
    "#user-data-modal .btn-buy-final"
  );

generatingTicket = true;

if (generateButton) {
  generateButton.disabled = true;
  generateButton.innerText =
    pendingPaymentMethod === "free_access"
      ? "Generando tu ticket..."
      : "Procesando...";
}

if (pendingPaymentMethod === "free_access") {

  try {

    const res = await fetch(`${API}/crear-ticket-gratis`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ticket_id: selectedTicket.id,
          cantidad: 1,
          nombre,
          correo: email,
          telefono
        })
      }
    );

    const data = await res.json();

    if (!res.ok || !data.success) {
      
    mostrarNotificacionCP(
      data.error ||
      data.message ||
      "No se pudo generar el acceso",
      "error"
    );
      generatingTicket = false;

      if (generateButton) {
        generateButton.disabled = false;
        generateButton.innerText =
          "Generar acceso gratuito";
      }

      return;
    }

    closeUserDataModal();
    closeTicketModal();

mostrarNotificacionCP( "Tu acceso fue generado correctamente y enviado al correo registrado 🚀","success");

    document.getElementById("user-name").value = "";
    document.getElementById("user-email").value = "";
    document.getElementById("user-phone").value = "";

  } catch (err) {

    generatingTicket = false;

    if (generateButton) {
      generateButton.disabled = false;
      generateButton.innerText =
        "Generar acceso gratuito";
    }

mostrarNotificacionCP("Ocurrió un error al generar el acceso gratuito. Inténtalo nuevamente.","error");
  }

  return;
}

  if (
  pendingPaymentMethod ===
  "mercado_pago"
) {

  try {

    const res = await fetch(`${API}/crear-pago-ticket`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ticket_id: selectedTicket.id,
          cantidad: ticketQuantity,
          nombre,
          correo: email,
          telefono
        })
      }
    );


const data = await res.json();

    if (data.init_point) {

      window.location.href =
        data.init_point;

    }

  } catch (err) {

  }

  return;
}
}

document.addEventListener("DOMContentLoaded", () => {

  const phoneInput =
  document.getElementById("user-phone");

if (phoneInput) {

  phoneInput.addEventListener("input", () => {

    phoneInput.value =
      phoneInput.value
        .replace(/\D/g, "")
        .slice(0, 10);

  });

}

const emailInput =
  document.getElementById("user-email");

if (emailInput) {

  emailInput.addEventListener("input", () => {

    emailInput.classList.remove("input-error");

  });

}

  const btnFinal = document.querySelector(".btn-buy-final");

  if (!btnFinal) return;

btnFinal.addEventListener("click", async () => {

  if (!selectedTicket) {
    alert("Selecciona un tipo de boleto primero");
    return;
  }

const metodo = (selectedTicket.tipo_ticket || "") .toLowerCase();

if (Number(selectedTicket.precio) === 0 || metodo === "free access") {

  pendingPaymentMethod = "free_access";
  ticketQuantity = 1;

  const globalQty =
    document.getElementById("global-ticket-qty");

  const globalTotal =
    document.getElementById("global-ticket-total");

  if(globalQty){
    globalQty.value = "1";
    globalQty.disabled = true;
  }

  if(globalTotal){
    globalTotal.innerHTML = "Total: Cortesía";
  }

  openUserDataModal();

  const userModalTitle =
    document.querySelector("#user-data-modal h2");

  const userModalSub =
    document.querySelector("#user-data-modal .ticket-sub");

  const userModalBtn =
    document.querySelector("#user-data-modal .btn-buy-final");

  if(userModalTitle)
    userModalTitle.innerText = "Completa tus datos";

  if(userModalSub)
    userModalSub.innerText =
      "Necesitamos estos datos para generar tu acceso gratuito.";

  if(userModalBtn)
    userModalBtn.innerText =
      "Generar acceso gratuito";

  return;
}

if (metodo === "mercado pago") {
  pendingPaymentMethod =
    "mercado_pago";
  openUserDataModal();
  return;
}

if (metodo === "stripe") {
  try {
    const res = await fetch(
      `${API}/crear-pago-stripe`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ticket_id: selectedTicket.id,
          cantidad: ticketQuantity
        })
      }
    );

    const data = await res.json();

   if (data.checkout_url) {
  window.location.href =
    data.checkout_url;
}
  } catch (err) {

    alert("Error Stripe");

  }

  return;
}

if (metodo === "transferencia") {

  document.getElementById(
    "modal-event-name"
  ).innerText =
    "Datos para transferencia";

  document.querySelector(
    ".ticket-kicker"
  ).style.display =
    "none";

  document.querySelector(
    ".modal-step"
  ).style.display =
    "none";

  document.querySelector(
    ".ticket-sub"
  ).innerText =
    "Realiza la transferencia y envía tu comprobante para validar tu acceso.";

  document.getElementById(
    "ticket-options"
  ).innerHTML =
    selectedTicket.detalle_pago || "";

document.querySelector(".checkout-summary").style.display = "none";
const btnContinuar = document.querySelector(".btn-buy-final");
if (btnContinuar) btnContinuar.disabled = true;

  document.querySelector(
    ".btn-buy-final"
  ).innerText =
    "Ya realicé mi transferencia";

  return;
}


});

window.mostrarNotificacionCP = function(mensaje, tipo = "success") {  const modal = document.getElementById("cp-notification");
  const titulo = document.getElementById("cp-notification-title");
  const texto = document.getElementById("cp-notification-message");
  const icono = document.getElementById("cp-notification-icon");

  if (!modal || !titulo || !texto || !icono) {
    console.error("No se encontró el modal de notificaciones Cosmic Pass.");
    return;
  }

  const esExito = tipo === "success";

  titulo.textContent = esExito ? "¡Acceso generado!" : "No se pudo completar";
  texto.textContent = mensaje;
  icono.textContent = esExito ? "✓" : "!";
  icono.style.color = esExito ? "#42e8a2" : "#ff8b8b";
  icono.style.borderColor = esExito
    ? "rgba(66,232,162,.4)"
    : "rgba(255,139,139,.4)";
  icono.style.background = esExito
    ? "rgba(66,232,162,.12)"
    : "rgba(255,139,139,.12)";

  modal.hidden = false;
  document.body.style.overflow = "hidden";

  modal.querySelector(".cp-notification__button").focus();
}

window.cerrarNotificacionCP = function() {
  const modal = document.getElementById("cp-notification");

  if (modal) {
    modal.hidden = true;
    document.body.style.overflow = "";
  }
};

});
