
const API_EQUIPO = "/api/equipo";

const teamGrid = document.getElementById("team-grid");
const teamCount = document.getElementById("team-count");
const teamYear = document.getElementById("team-year");

if (teamYear) {
  teamYear.textContent = new Date().getFullYear();
}

function escapeTeamHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

/* Valida URLs externas sin convertir campos vacíos en URLs locales. */

function safeTeamURL(value, allowedDomains = null) {
  const text = String(value || "").trim();

  if (!text) return "";

  try {
    const url = new URL(
      /^https?:\/\//i.test(text) ? text : `https://${text}`
    );

    if (!["http:", "https:"].includes(url.protocol)) return "";

    if (allowedDomains) {
      const hostname = url.hostname.toLowerCase();

      const validDomain = allowedDomains.some(domain =>
        hostname === domain || hostname.endsWith(`.${domain}`)
      );

      if (!validDomain) return "";
    }

    return url.href;
  } catch {
    return "";
  }
}

function renderTeamMember(member) {
  const nombre = escapeTeamHTML(member.nombre);
  const puesto = escapeTeamHTML(member.puesto);
  const descripcion = escapeTeamHTML(member.descripcion || "");

  const foto = safeTeamURL(member.foto_url);

  const instagram = safeTeamURL(member.instagram_url,["instagram.com"]);
  const linkedin = safeTeamURL(member.linkedin_url,["linkedin.com"]);

  const iniciales = escapeTeamHTML(
    String(member.nombre || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0))
      .join("")
      .toUpperCase()
  );

  const avatar = foto
    ? `<img class="team-avatar" src="${escapeTeamHTML(foto)}" alt="${nombre}" loading="lazy" onerror="this.outerHTML='<div class=&quot;team-avatar-placeholder&quot;>${iniciales}</div>'">`
    : `<div class="team-avatar-placeholder">${iniciales}</div>`;

  // Solo se generan los enlaces que tienen una URL válida.
  const socialLinks = [];

  if (instagram) {
    socialLinks.push(`
      <a
        href="${escapeTeamHTML(instagram)}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram de ${nombre}"
      >IG</a>
    `);
  }

  if (linkedin) {
    socialLinks.push(`
      <a
        href="${escapeTeamHTML(linkedin)}"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="LinkedIn de ${nombre}"
      >in</a>
    `);
  }

  const socials = socialLinks.length
    ? `<div class="team-socials">${socialLinks.join("")}</div>`
    : "";

  return `
    <article class="team-card">
      <div class="team-card-top">
        ${avatar}
      </div>

      <h3>${nombre}</h3>

      <div class="team-role">${puesto}</div>

      ${descripcion
        ? `<p class="team-description">${descripcion}</p>`
        : ""
      }

      ${socials}
    </article>
  `;
}

async function cargarEquipo() {
  try {
    const response = await fetch(API_EQUIPO, {
      method: "GET",
      headers: { "Accept": "application/json" },
      cache: "no-cache"
    });

    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }

    const equipo = await response.json();

    if (!Array.isArray(equipo)) {
      throw new Error("La respuesta de equipo no es válida.");
    }

    if (teamCount) {
      teamCount.textContent =
        `${equipo.length} ${equipo.length === 1 ? "integrante" : "integrantes"}`;
    }

    if (!equipo.length) {
      teamGrid.innerHTML = `
        <div class="team-empty">
          <h3>Estamos preparando algo.</h3>
          <p>Pronto conocerás a nuestro equipo.</p>
        </div>
      `;
      return;
    }

    teamGrid.innerHTML = equipo.map(renderTeamMember).join("");

  } catch (error) {
    console.error("Error cargando equipo:", error);

    teamGrid.innerHTML = `
      <div class="team-error">
        <h3>No pudimos cargar al equipo.</h3>
        <p>Intenta actualizar la página en unos momentos.</p>
      </div>
    `;

    if (teamCount) {
      teamCount.textContent = "No disponible";
    }
  }
}

cargarEquipo();
