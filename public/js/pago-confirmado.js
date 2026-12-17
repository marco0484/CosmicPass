// Google Analytics
window.dataLayer = window.dataLayer || [];

function gtag() {
  dataLayer.push(arguments);
}

gtag("js", new Date());
gtag("config", "G-Q3PHJK2BYG");

// Redirección automática después de 15 segundos
let seconds = 15;
const counter = document.getElementById("seconds");

const countdown = setInterval(() => {
  seconds--;

  if (counter) {
    counter.textContent = seconds;
  }

  if (seconds <= 0) {
    clearInterval(countdown);
    window.location.href = "https://www.cosmicpass.space";
  }
}, 1000);
