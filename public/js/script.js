 const API = window.location.hostname === "localhost"
  || window.location.hostname === "127.0.0.1"
  ? "http://localhost:3000"
  : "https://www.cosmicpass.space";

document.addEventListener("DOMContentLoaded", async () => {
  window.scrollTo(0, 0);
  initNavbar();
  initBotones();
  initMisBoletos();

  if (document.querySelector(".cards")) {
    await cargarEventos();
    initBuscador();
  }

  const items = document.querySelectorAll(".legal-item");

  items.forEach(item => {
    const header = item.querySelector("h3");
    if (!header) return;

    header.addEventListener("click", () => {
      items.forEach(i => {
        if (i !== item) i.classList.remove("active");
      });
      item.classList.toggle("active");
    });
  });
});

function initNavbar() {
  const toggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const loginBtn = document.querySelector(".login");

  if (loginBtn && localStorage.getItem("auth") === "true") {
    loginBtn.textContent = "Admin";
    loginBtn.href = "admin.html";
  }

  if (toggle && navLinks) {
    toggle.addEventListener("click", () => {
      navLinks.classList.toggle("active");
    });

    const links = document.querySelectorAll(".nav-links a");

    links.forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
      });
    });
  }
}
(() => {
  const dashboard = document.querySelector('.access-dashboard');
  if (!dashboard) return;

  const counters = dashboard.querySelectorAll('.access-counter');
  let started = false;

  function animateCounters() {
    if (started) return;
    started = true;

    counters.forEach(counter => {
      const target = Number(counter.dataset.target);
      const pad = Number(counter.dataset.pad || 0);
      const duration = 1800;
      const start = performance.now();

      function update(now) {
        const progress = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 4);
        const value = Math.round(target * ease);

        counter.textContent = value.toLocaleString('es-MX').padStart(pad, '0');

        if (progress < 1) requestAnimationFrame(update);
      }

      requestAnimationFrame(update);
    });
  }

  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      animateCounters();
      observer.disconnect();
    }
  }, { threshold: 0.3 });

  observer.observe(dashboard);
})();

function initBotones() {
  const btnHome = document.getElementById("btnHome");
  if (btnHome) {
    btnHome.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }

  const btnExplorar = document.getElementById("btnExplorar");
  if (btnExplorar) {
    btnExplorar.addEventListener("click", () => {
      const eventos = document.getElementById("eventos");
      if (eventos) {
        eventos.scrollIntoView({ behavior: "smooth" });
      }
    });
  }
}

function initMisBoletos() {
  const form = document.getElementById("ticket-search-form");
  const container = document.getElementById("tickets-container");

  if (!form) {
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    container.innerHTML = `
      <div class="ticket-item">
        <p>Estamos validando tu información...</p>
      </div>
    `;

    try {
      const res = await fetch(`${API}/mis-boletos`, {
        method: "POST",
        headers: { "Content-Type": "application/json"},
           body: JSON.stringify({
          email,
          telefono
        })
      });
      const result = await res.json();

      if (!result.success || !result.tickets?.length) {
        container.innerHTML = `
          <div class="ticket-item">
            <p>No encontramos boletos con esos datos</p>
          </div>
        `;
        return;
      }

      container.innerHTML = "";

      result.tickets.forEach(ticket => {
        container.innerHTML += `
          <div class="ticket-item">
            <h3>${ticket.tipo_ticket || "Ticket"}</h3>

            <p>
              <strong>Nombre:</strong>
              ${ticket.nombre_cliente || ""}
            </p>

            <p>
              <strong>Estatus:</strong>
              ${ticket.estatus || ""}
            </p>

            <img
              src="${ticket.qr_code}"
              alt="QR Ticket"
              style="max-width: 220px; margin-top: 15px;"
            />
          </div>
        `;
      });

    } catch (error) {
      container.innerHTML = `
        <div class="ticket-item">
          <p>Ocurrió un error al consultar tus boletos</p>
        </div>
      `;
    }
  });
}

async function cargarEventos() {
  try {
    const res = await fetch(`${API}/events`);
    const eventos = await res.json();
    eventosGlobal = eventos;
    eventosCache = eventos;
    renderEventos(eventos);
  } 
  catch (error) { console.error(error);}
}


function formatearRangoEvento(evento) {
  const inicio = obtenerFechaEvento(evento.event_date);
  const fin = obtenerFechaEvento(
    evento.event_end_date || evento.end_date || evento.event_date
  );

  if (!inicio) return "Fecha por confirmar";

  const opciones = {
    day: "numeric",
    month: "long",
    year: "numeric"
  };

  if (!fin || inicio.getTime() === fin.getTime()) {
    return inicio.toLocaleDateString("es-MX", opciones).toUpperCase();
  }

  const mismoMes =
    inicio.getMonth() === fin.getMonth() &&
    inicio.getFullYear() === fin.getFullYear();

  const mismoAnio =
    inicio.getFullYear() === fin.getFullYear();

  if (mismoMes) {
    return `${inicio.getDate()} – ${fin.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric"
    })}`.toUpperCase();
  }

  if (mismoAnio) {
    const fechaInicio = inicio.toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long"
    });

    const fechaFin = fin.toLocaleDateString("es-MX", opciones);

    return `${fechaInicio} – ${fechaFin}`.toUpperCase();
  }

  return `${inicio.toLocaleDateString("es-MX", opciones)} – ${fin.toLocaleDateString("es-MX", opciones)}`.toUpperCase();
}



function obtenerFechaEvento(fecha) {
    if (!fecha) return null;

    const valor = String(fecha).substring(0, 10);
    const [year, month, day] = valor.split("-").map(Number);

    if (!year || !month || !day) return null;

    return new Date(year, month - 1, day);
}

function formatearRangoEvento(evento) {
    const inicio = obtenerFechaEvento(
        evento.event_date || evento.date || evento.fecha
    );

    const fin = obtenerFechaEvento(
        evento.event_end_date || evento.end_date || evento.event_date || evento.date || evento.fecha
    );

    if (!inicio) return "Fecha por confirmar";

    const opciones = {
        day: "2-digit",
        month: "long",
        year: "numeric"
    };

    if (!fin || inicio.getTime() === fin.getTime()) {
        return inicio.toLocaleDateString("es-MX", opciones).toUpperCase();
    }

    const mismoMes =
        inicio.getMonth() === fin.getMonth() &&
        inicio.getFullYear() === fin.getFullYear();

    const mismoAnio = inicio.getFullYear() === fin.getFullYear();

    if (mismoMes) {
        return `${inicio.getDate()} – ${fin.toLocaleDateString("es-MX", opciones)}`.toUpperCase();
    }

    if (mismoAnio) {
        const fechaInicio = inicio.toLocaleDateString("es-MX", {
            day: "2-digit",
            month: "long"
        });

        const fechaFin = fin.toLocaleDateString("es-MX", opciones);

        return `${fechaInicio} – ${fechaFin}`.toUpperCase();
    }

    return `${inicio.toLocaleDateString("es-MX", opciones)} – ${fin.toLocaleDateString("es-MX", opciones)}`.toUpperCase();
}


function formatearRangoEvento(evento) {
  const inicio = obtenerFechaEvento(
    evento.event_date || evento.date || evento.fecha
  );

  const fin = obtenerFechaEvento(
    evento.event_end_date || evento.end_date || evento.event_date || evento.date || evento.fecha
  );

  if (!inicio) return "Fecha por confirmar";

  if (!fin || inicio.getTime() === fin.getTime()) {
    return inicio.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    }).toUpperCase();
  }

  const mismoMes =
    inicio.getMonth() === fin.getMonth() &&
    inicio.getFullYear() === fin.getFullYear();

  if (mismoMes) {
    return `${inicio.getDate()} – ${fin.toLocaleDateString("es-MX", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    })}`.toUpperCase();
  }

  return `${inicio.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  })} – ${fin.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  })}`.toUpperCase();
}

function renderEventos(lista) {
  const container = document.querySelector(".cards");
  const pastContainer = document.querySelector(".past-cards");

  if (!container) return;

  container.innerHTML = "";

  if (pastContainer) {
    pastContainer.innerHTML = "";
  }

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const activeEvents = lista.filter(evento => {
    const fechaFin = obtenerFechaEvento(
      evento.event_end_date ||
      evento.end_date ||
      evento.event_date ||
      evento.date ||
      evento.fecha
    );

    return fechaFin && fechaFin >= now;
  });

  const pastEvents = lista.filter(evento => {
    const fechaFin = obtenerFechaEvento(
      evento.event_end_date ||
      evento.end_date ||
      evento.event_date ||
      evento.date ||
      evento.fecha
    );

    return fechaFin && fechaFin < now;
  });

  // EVENTOS PRÓXIMOS
  activeEvents.forEach(evento => {
    const card = document.createElement("div");
    card.classList.add("card");

    const fechaFormateada = formatearRangoEvento(evento);

    card.innerHTML = `
      <div class="card-content">
        <div class="card-text">
          <h3>
            ${evento.name}
            <span class="by">
              by: ${evento.productora_name}
            </span>
          </h3>

          <p>
            ${evento.city} - ${fechaFormateada}
          </p>

          <p>
            ${
              Number(evento.price) === 0
                ? "Free Access"
                : `$${evento.price}`
            }
          </p>

          <button class="btn-card">
            ${
              Number(evento.price) === 0
                ? "Obtener Ticket"
                : "Comprar Ticket"
            }
          </button>
        </div>

        <div class="card-img-container">
          <img
            src="${evento.image}"
            alt="${evento.name}"
            class="card-img"
            loading="lazy"
          >
        </div>
      </div>
    `;

    card.addEventListener("click", () => {
      window.location.href = `/productora/${evento.desc_slug}`;
    });

    container.appendChild(card);
  });

  // EVENTOS PASADOS
  if (pastContainer) {
    pastEvents.forEach(evento => {
      const card = document.createElement("div");
      card.classList.add("card", "past-event-card");

      const fechaFormateada = formatearRangoEvento(evento);

      card.innerHTML = `
        <div class="card-content">
          <div class="card-text">
            <h3>
              ${evento.name}
              <span class="by">
                by: ${evento.productora_name}
              </span>
            </h3>

            <p>
              ${evento.city} - ${fechaFormateada}
            </p>

            <span class="past-label">
              Evento finalizado
            </span>
          </div>

          <div class="card-img-container">
            <img
              src="${evento.image}"
              alt="${evento.name}"
              class="card-img"
              loading="lazy"
            >
          </div>
        </div>
      `;

      pastContainer.appendChild(card);
    });
  }
}

function initBuscador(){
  const input = document.querySelector(".search");
  if (!input) return;
  input.addEventListener("input", (e) => {
    const texto = e.target.value.toLowerCase();

    if (texto === "") {
      renderEventos(eventosGlobal);
      return;
    }

    const filtrados = eventosGlobal.filter(ev =>
      ev.name?.toLowerCase().includes(texto) ||
      ev.city?.toLowerCase().includes(texto) ||
      ev.description?.toLowerCase().includes(texto)
    );

    renderEventos(filtrados);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      input.blur();

      document.querySelector(".events")?.scrollIntoView({
        behavior: "smooth"
      });
    }
  });
}

const developerModal = document.getElementById("developerModal");
const openDeveloper = document.getElementById("openDeveloper");
const closeDeveloper = document.getElementById("closeDeveloper");

openDeveloper.addEventListener("click", () => {
  developerModal.classList.add("active");
});

closeDeveloper.addEventListener("click", () => {
  developerModal.classList.remove("active");
});

developerModal.addEventListener("click", (e) => {
  if (e.target === developerModal) {
    developerModal.classList.remove("active");
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    developerModal.classList.remove("active");
  }
});


