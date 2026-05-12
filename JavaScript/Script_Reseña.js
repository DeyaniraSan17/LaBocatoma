function actualizarResumen() {
  const resenas = JSON.parse(localStorage.getItem("resenas") || "[]");
  const total   = resenas.length;
  const promedio = total > 0
    ? (resenas.reduce((s, r) => s + r.calificacion, 0) / total).toFixed(1)
    : "0.0";

  document.getElementById("totalResenas").innerHTML = total;
  document.getElementById("promedioEstrellas").innerHTML = `${promedio} <span style="color:#f5a623;">★</span>`;
}

function cargarResenas() {
  const resenas = JSON.parse(localStorage.getItem("resenas") || "[]");
  const grid = document.getElementById("gridResenas");
  grid.innerHTML = "";
  resenas.forEach(r => grid.prepend(crearTarjeta(r)));
  actualizarResumen();
}

function crearTarjeta(r) {
  const estrellas = "★".repeat(r.calificacion) + "☆".repeat(5 - r.calificacion);
  const div = document.createElement("div");
  div.className = "tarjeta-resena";
  div.innerHTML = `
    <div class="resena-cabecera">
      <span class="resena-origen">👤 ${r.nombre} · 📍 ${r.origen}</span>
      <span class="resena-estrellas">${estrellas}</span>
    </div>
    <p class="resena-mensaje">${r.mensaje}</p>
    <div class="resena-pie">
      <span>Probabilidad de regresar: <strong>${r.probabilidad}/10</strong></span>
      <span class="resena-fecha">${r.fecha}</span>
    </div>
  `;
  return div;
}

document.getElementById("formResena").addEventListener("submit", function(e) {
  e.preventDefault();

  const nombre       = document.getElementById("nombre").value.trim();
  const origen       = document.getElementById("origen").value.trim();
  const calificacion = parseInt(document.querySelector('input[name="calificacion"]:checked')?.value || 0);
  const probabilidad = parseInt(document.querySelector('input[name="probabilidad"]:checked')?.value || 0);
  const mensaje      = document.getElementById("mensaje").value.trim();

  if (!calificacion) { alert("Por favor selecciona una calificación de estrellas."); return; }
  if (!probabilidad) { alert("Por favor selecciona tu probabilidad de regresar.");   return; }

  const fecha = new Date().toLocaleDateString("es-MX", { year:"numeric", month:"long", day:"numeric" });
  const nueva = { nombre, origen, calificacion, probabilidad, mensaje, fecha };

  const resenas = JSON.parse(localStorage.getItem("resenas") || "[]");
  resenas.push(nueva);
  localStorage.setItem("resenas", JSON.stringify(resenas));

  document.getElementById("gridResenas").prepend(crearTarjeta(nueva));
  actualizarResumen();

  this.reset();
  alert("¡Gracias por tu reseña! 🌿");

  document.querySelector(".seccion-resenas").scrollIntoView({ behavior: "smooth" });

  fetch("https://formspree.io/f/xlgzbjbk", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ nombre, origen, calificacion, probabilidad, mensaje,
                           _subject: "Nueva reseña del parque 🌿" })
  }).catch(err => console.warn("Error Formspree:", err));
});

cargarResenas();
