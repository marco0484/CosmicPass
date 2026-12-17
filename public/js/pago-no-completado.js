// Google Analytics
window.dataLayer = window.dataLayer || [];

function gtag() {
  dataLayer.push(arguments);
}

gtag("js", new Date());
gtag("config", "G-Q3PHJK2BYG");

// Año dinámico del footer
const teamYear = document.getElementById("team-year");

if (teamYear) {
  teamYear.textContent = new Date().getFullYear();
}
