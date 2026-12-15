
const API_EQUIPO = "/api/equipo";

const teamGrid = document.getElementById("team-grid");
const teamTotal = document.getElementById("team-total");
const teamCount = document.getElementById("team-count");

document.getElementById("team-year").textContent = new Date().getFullYear();

function escapeTeamHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function safeTeamURL(value) {
  try {
    const url = new URL(value, window.location.origin);
    if (!["http:", "https:"].includes(url.protocol)) return "";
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
  const instagram = safeTeamURL(member.instagram_url);
  const linkedin = safeTeamURL(member.linkedin_url);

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

  const socials = `
    ${instagram ? `<a href="${escapeTeamHTML(instagram)}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">IG</a>` : ""}
    ${linkedin ? `<a href="${escapeTeamHTML(linkedin)}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">in</a>` : ""}
  `;

  return `
    <article class="team-card">
      <div class="team-card-top">
        ${avatar}
        <span class="team-member-tag">COSMIC TEAM</span>
      </div>
      <h3>${nombre}</h3>
      <div class="team-role">${puesto}</div>
      ${descripcion ? `<p class="team-description">${descripcion}</p>` : ""}
      ${socials.trim() ? `<div class="team-socials">${socials}</div>` : ""}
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

    teamTotal.textContent = equipo.length;
    teamCount.textContent = `${equipo.length} integrantes`;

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

    teamCount.textContent = "No disponible";
    teamTotal.textContent = "—";
  }
}

cargarEquipo();
