
(function () {
  const btn = document.createElement("button");
  btn.textContent = "✨ Organizá mi día";
  btn.style.cssText = "padding:15px;border-radius:20px;background:#416b55;color:white;border:0;font-weight:bold;width:100%;margin:12px 0";

  btn.onclick = function () {
    const texto = prompt("Escribí tus tareas separadas por comas:");
    if (!texto) return;

    const tareas = texto.split(",").map(t => t.trim()).filter(Boolean);
    tareas.sort((a, b) => Number(/urgente|mañana|importante/i.test(b)) - Number(/urgente|mañana|importante/i.test(a)));

    let hora = 9 * 60;
    let plan = "✨ TU DÍA ORGANIZADO\n\n";

    tareas.forEach(tarea => {
      const inicio = `${String(Math.floor(hora / 60)).padStart(2, "0")}:${String(hora % 60).padStart(2, "0")}`;
      hora += 45;
      plan += `${inicio} — ${tarea}\n`;
      hora += 10;
    });

    alert(plan);
  };

  function mostrar() {
    if (document.getElementById("organizador-thrive")) return;
    const contenedor = document.querySelector("main");
    if (!contenedor) return;
    btn.id = "organizador-thrive";
    contenedor.prepend(btn);
  }

  mostrar();
  new MutationObserver(mostrar).observe(document.body, { childList: true, subtree: true });
})();
