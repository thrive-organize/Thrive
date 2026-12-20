
(() => {
  "use strict";

  const css = document.createElement("style");
  css.textContent = `
    .plan-open {
      width:100%;padding:17px;margin:12px 0 20px;
      border:1px solid #ffffff55;border-radius:24px;
      background:linear-gradient(125deg,#739d83,#426f60);
      color:white;font-size:17px;font-weight:700;
      box-shadow:0 8px 25px #0002;cursor:pointer;
    }
    #day-planner {
      width:min(94vw,490px);max-height:88dvh;
      padding:0;border:1px solid #ffffff66;
      border-radius:30px;color:#f6fff8;
      background:linear-gradient(145deg,#284d40,#152c25);
      box-shadow:0 20px 65px #0008;
      overflow:auto;
    }
    #day-planner::backdrop {
      background:#07120dbb;backdrop-filter:blur(8px);
    }
    .plan-wrap {padding:25px}
    .plan-top {
      display:flex;align-items:center;
      justify-content:space-between;gap:12px;
    }
    .plan-top h2 {font-size:25px;margin:0}
    .plan-sub {opacity:.8;line-height:1.5}
    .plan-close {
      border:0;background:#ffffff22;color:white;
      border-radius:50%;width:37px;height:37px;
      font-size:24px;
    }
    .plan-label {
      display:block;margin:19px 0 8px;
      font-weight:600;font-size:14px;
    }
    .plan-input {
      display:block;width:100%;box-sizing:border-box;
      padding:14px;border-radius:17px;
      border:1px solid #ffffff55;
      background:#ffffff17;color:white;
      font:inherit;
    }
    .plan-input::placeholder {color:#ffffff99}
    .plan-input option {color:#182e26}
    textarea.plan-input {
      min-height:125px;resize:vertical;
    }
    .plan-grid {
      display:grid;grid-template-columns:1fr 1fr;gap:12px;
    }
    .plan-btn {
      display:block;width:100%;padding:15px;
      margin-top:18px;border:0;border-radius:18px;
      background:#c4e5b9;color:#173c2b;
      font-size:16px;font-weight:750;cursor:pointer;
    }
    .plan-btn:disabled {opacity:.45}
    .plan-card {
      display:flex;gap:13px;align-items:flex-start;
      padding:15px;margin-top:10px;
      border:1px solid #ffffff33;
      border-radius:18px;background:#ffffff13;
    }
    .plan-time {
      min-width:55px;color:#c5e8bd;font-weight:750;
    }
    .plan-card strong {display:block}
    .plan-card small {
      display:block;opacity:.72;margin-top:5px;
    }
    .plan-note {font-size:13px;opacity:.8}
    #plan-message {margin-top:12px;line-height:1.4}
  `;
  document.head.appendChild(css);

  const dialog = document.createElement("dialog");
  dialog.id = "day-planner";
  dialog.innerHTML = `
    <div class="plan-wrap">
      <div class="plan-top">
        <h2>✨ Organizá mi día</h2>
        <button class="plan-close" type="button"
          aria-label="Cerrar">×</button>
      </div>
      <p class="plan-sub">
        Contame qué tenés pendiente. Thrive te ayuda
        a convertirlo en un plan claro y posible.
      </p>

      <label class="plan-label" for="plan-tasks">
        ¿Qué necesitás hacer?
      </label>
      <textarea id="plan-tasks" class="plan-input"
        placeholder="Estudiar matemática, hacer ejercicio, terminar trabajo urgente..."></textarea>

      <div class="plan-grid">
        <div>
          <label class="plan-label" for="plan-start">
            Empezar a las
          </label>
          <input class="plan-input" type="time"
            id="plan-start" value="09:00">
        </div>
        <div>
          <label class="plan-label" for="plan-duration">
            Minutos por tarea
          </label>
          <select class="plan-input" id="plan-duration">
            <option value="25">25 minutos</option>
            <option value="45" selected>45 minutos</option>
            <option value="60">60 minutos</option>
            <option value="90">90 minutos</option>
          </select>
        </div>
      </div>

      <button class="plan-btn" id="plan-generate"
        type="button">✨ Crear mi plan</button>

      <div id="plan-results" aria-live="polite"></div>
      <div id="plan-message" role="status"></div>

      <button class="plan-btn" id="plan-save"
        type="button" hidden>
        ✓ Guardar tareas en Thrive
      </button>
      <p class="plan-note">
        Se priorizan las tareas marcadas como urgentes.
        Se agregan descansos de 10 minutos.
      </p>
    </div>
  `;
  document.body.appendChild(dialog);

  const $ = id => document.getElementById(id);
  let currentPlan = [];

  const clock = minutes => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return String(h).padStart(2, "0") + ":" +
      String(m).padStart(2, "0");
  };

  const open = () => dialog.showModal();

  dialog.querySelector(".plan-close").onclick =
    () => dialog.close();

  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });

  $("plan-generate").onclick = () => {
    const raw = $("plan-tasks").value;
    const tasks = raw.replaceAll(String.fromCharCode(10), ",").split(",")
      .map(t => t.trim()).filter(Boolean);

    if (!tasks.length) {
      $("plan-message").textContent =
        "Escribí al menos una tarea.";
      return;
    }

    tasks.sort((a, b) =>
      Number(/urgente|prioridad|importante/i.test(b)) -
      Number(/urgente|prioridad|importante/i.test(a))
    );

    const start = $("plan-start").value || "09:00";
    const parts = start.split(":").map(Number);
    let minute = parts[0] * 60 + parts[1];
    const duration = Number($("plan-duration").value);

    currentPlan = [];
    const results = $("plan-results");
    results.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "Tu agenda de hoy";
    heading.style.marginTop = "24px";
    results.appendChild(heading);

    for (const title of tasks) {
      if (minute + duration > 1440) {
        $("plan-message").textContent =
          "Algunas tareas no entran en el día. Probá empezar antes o reducir su duración.";
        break;
      }

      const startTime = clock(minute);
      const endTime = clock(minute + duration);
      const urgent =
        /urgente|prioridad|importante/i.test(title);

      currentPlan.push({
        title, time:startTime, end:endTime,
        priority:urgent ? "alta" : "normal"
      });

      const card = document.createElement("div");
      card.className = "plan-card";

      const time = document.createElement("span");
      time.className = "plan-time";
      time.textContent = startTime;

      const detail = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = title;
      const meta = document.createElement("small");
      meta.textContent =
        `${duration} min · ${urgent ? "Prioridad alta" : "Normal"} · Descanso 10 min`;

      detail.append(name, meta);
      card.append(time, detail);
      results.appendChild(card);

      minute += duration + 10;
    }

    $("plan-save").hidden = !currentPlan.length;
    if (currentPlan.length === tasks.length) {
      $("plan-message").textContent =
        `Listo: ${currentPlan.length} tareas organizadas.`;
    }
  };

  $("plan-save").onclick = () => {
    if (!currentPlan.length) return;

    if (!canAdd("tasks", currentPlan.length)) {
      $("plan-message").textContent =
        "No hay espacio suficiente en tu plan para guardar todas las tareas.";
      return;
    }

    const date = today();
    for (const item of currentPlan) {
      data.tasks.push({
        id:uid(),
        title:item.title,
        date,
        time:item.time,
        category:"Personal",
        priority:item.priority,
        done:false
      });
    }

    save();
    currentPlan = [];
    $("plan-save").hidden = true;
    $("plan-message").textContent =
      "✓ Tus tareas se guardaron en Thrive.";
    dialog.close();
    go("tasks");
    notify("¡Tu día quedó organizado!");
  };

  function insertButton() {
    const main = document.getElementById("main");
    if (!main || document.getElementById("plan-launch")) {
      return;
    }

    const button = document.createElement("button");
    button.id = "plan-launch";
    button.className = "plan-open";
    button.textContent = "✨ Organizá mi día";
    button.onclick = open;
    main.prepend(button);
  }

  const main = document.getElementById("main");
  if (main) {
    new MutationObserver(insertButton).observe(
      main, {childList:true}
    );
    insertButton();
  }
})();

