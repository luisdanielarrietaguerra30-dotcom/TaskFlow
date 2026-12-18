
(() => {
  "use strict";

  const STORAGE = "taskflow_customization_v1";

  const themes = [
    { id: "elegant", name: "Elegante", primary: "#b89552", background: "#f5f3ef", card: "#ffffff", dark: false },
    { id: "ocean", name: "Océano", primary: "#278caa", background: "#edf6f8", card: "#ffffff", dark: false },
    { id: "lavender", name: "Lavanda", primary: "#9274c9", background: "#f3effa", card: "#ffffff", dark: false },
    { id: "nature", name: "Naturaleza", primary: "#648c62", background: "#f0f5ed", card: "#ffffff", dark: false },
    { id: "rose", name: "Rosa", primary: "#d47e9c", background: "#fbf0f4", card: "#ffffff", dark: false },
    { id: "midnight", name: "Medianoche", primary: "#a18bdb", background: "#171923", card: "#242735", dark: true },
    { id: "sunset", name: "Atardecer", primary: "#e58a55", background: "#fff3eb", card: "#ffffff", dark: false },
    { id: "mint", name: "Menta", primary: "#45a994", background: "#eaf7f3", card: "#ffffff", dark: false },
    { id: "mono", name: "Monocromo", primary: "#555b68", background: "#eeeeef", card: "#ffffff", dark: false },
    { id: "cyber", name: "Cyber", primary: "#00bfa6", background: "#111820", card: "#1c2833", dark: true }
  ];

  const defaults = {
    theme: "elegant",
    primary: "#b89552",
    background: "#f5f3ef",
    card: "#ffffff",
    dark: false,
    font: "Arial",
    fontSize: 14,
    cardStyle: "rounded",
    backgroundStyle: "solid",
    animations: true,
    compact: false,
    showStats: true,
    showNotifications: true,
    showCalendar: true,
    showTasks: true
  };

  const $ = id => document.getElementById(id);

  let settings = loadSettings();
  let originalSettings = null;

  /* =================================
     ALMACENAMIENTO
  ================================= */

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE));

      if (saved && typeof saved === "object") {
        return { ...defaults, ...saved };
      }
    } catch (error) {
      console.warn("Error al cargar personalización:", error);
    }

    return { ...defaults };
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(settings));
    } catch (error) {
      console.error("Error al guardar:", error);
    }
  }

  /* =================================
     COLORES Y CONTRASTE
  ================================= */

  function readableText(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) {
      return "#252525";
    }

    const value = hex.substring(1);

    const r = parseInt(value.substring(0, 2), 16);
    const g = parseInt(value.substring(2, 4), 16);
    const b = parseInt(value.substring(4, 6), 16);

    const brightness =
      (r * 299 + g * 587 + b * 114) / 1000;

    return brightness > 145 ? "#252525" : "#ffffff";
  }

  function mutedText() {
    return settings.dark ? "#c2c5ce" : "#666666";
  }

  /* =================================
     APLICAR TEMA
  ================================= */

  function applyTheme() {
    const body = document.body;

    body.classList.toggle("dark-theme", settings.dark);
    body.classList.toggle("tf-no-motion", !settings.animations);
    body.classList.toggle("tf-compact", settings.compact);
    body.classList.toggle("tf-soft", settings.cardStyle === "rounded");
    body.classList.toggle("tf-square", settings.cardStyle === "square");

    body.style.setProperty("--tf-primary", settings.primary);
    body.style.setProperty("--tf-primary-text", readableText(settings.primary));
    body.style.setProperty("--tf-card-text", readableText(settings.card));
    body.style.setProperty("--tf-muted-text", mutedText());
    body.style.setProperty("--tf-background-text", readableText(settings.background));
    body.style.setProperty("--tf-background", settings.background);
    body.style.setProperty("--tf-card", settings.card);

    body.style.fontFamily = settings.font;
    body.style.fontSize = settings.fontSize + "px";

    if (settings.backgroundStyle === "gradient") {
      body.style.background =
        `linear-gradient(135deg, ${settings.background}, ${settings.card})`;
    } else if (settings.backgroundStyle === "soft") {
      body.style.background =
        `radial-gradient(circle at top left, ${settings.card}, ${settings.background})`;
    } else {
      body.style.background = settings.background;
    }

    localStorage.setItem(
      "taskflow_theme",
      settings.dark ? "dark" : "light"
    );

    const darkToggle = $("darkModeToggle");

    if (darkToggle) {
      darkToggle.checked = settings.dark;
    }

    updateVisibility();
    applyModalColors();
    updatePreview();
  }

  /* =================================
     VISIBILIDAD
  ================================= */

  function updateVisibility() {
    const sections = [
      {
        selectors: [".stats-grid", ".statistics-section"],
        property: "showStats"
      },
      {
        selectors: [".notifications-section", "#notificationsSection"],
        property: "showNotifications"
      },
      {
        selectors: [".calendar-section", "#calendarSection"],
        property: "showCalendar"
      },
      {
        selectors: [".tasks-section", "#tasksSection"],
        property: "showTasks"
      }
    ];

    sections.forEach(section => {
      section.selectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(element => {
          element.style.display = settings[section.property] ? "" : "none";
        });
      });
    });
  }

  /* =================================
     COLORES DE LA VENTANA
  ================================= */

  function applyModalColors() {
    const modal = $("customizerModal");

    if (!modal) return;

    const text = readableText(settings.card);
    const muted = mutedText();

    modal.style.setProperty("--custom-text", text);
    modal.style.setProperty("--custom-muted", muted);

    modal.querySelectorAll(
      ".customizer-header h2, .customizer-panel h3, .customizer-control, .customizer-switch, .customizer-switch span, .theme-option strong"
    ).forEach(element => {
      element.style.color = text;
    });

    modal.querySelectorAll(
      ".customizer-header p, .customizer-panel p, .theme-option small"
    ).forEach(element => {
      element.style.color = muted;
    });

    modal.querySelectorAll(".theme-option").forEach(element => {
      element.style.backgroundColor = settings.card;
    });
  }

  /* =================================
     CREAR VENTANA
  ================================= */

  function createCustomizer() {
    if ($("customizerModal")) return;

    const modal = document.createElement("div");

    modal.id = "customizerModal";
    modal.className = "modal-overlay customizer-modal";

    modal.innerHTML = `
      <div class="modal customizer-window">

        <div class="customizer-header">
          <div>
            <h2>Personaliza TaskFlow</h2>
            <p>Diseña un espacio de estudio a tu estilo.</p>
          </div>

          <button type="button" id="closeCustomizer">✕</button>
        </div>

        <div class="customizer-tabs">
          <button type="button" class="customizer-tab active" data-tab="themes">🎨 Temas</button>
          <button type="button" class="customizer-tab" data-tab="colors">🌈 Colores</button>
          <button type="button" class="customizer-tab" data-tab="typography">🔤 Texto</button>
          <button type="button" class="customizer-tab" data-tab="layout">🧩 Diseño</button>
          <button type="button" class="customizer-tab" data-tab="sections">⚙️ Panel</button>
        </div>

        <div class="customizer-content">

          <section class="customizer-panel active" data-panel="themes">
            <h3>Elige tu estilo favorito</h3>
            <p>Selecciona uno de nuestros temas prediseñados.</p>
            <div class="theme-grid" id="themeGrid"></div>
          </section>

          <section class="customizer-panel" data-panel="colors">
            <h3>Tu propia combinación</h3>
            <p>Modifica los colores principales de tu espacio.</p>

            <div class="custom-color-grid">
              <label class="customizer-control">
                Color principal
                <input type="color" id="primaryColor">
              </label>

              <label class="customizer-control">
                Color de fondo
                <input type="color" id="backgroundColor">
              </label>

              <label class="customizer-control">
                Color de tarjetas
                <input type="color" id="cardColor">
              </label>
            </div>

            <label class="customizer-control">
              Apariencia
              <select id="darkModeSelect">
                <option value="light">Modo claro</option>
                <option value="dark">Modo oscuro</option>
              </select>
            </label>

            <label class="customizer-control">
              Estilo del fondo
              <select id="backgroundStyle">
                <option value="solid">Color sólido</option>
                <option value="gradient">Degradado</option>
                <option value="soft">Fondo suave</option>
              </select>
            </label>
          </section>

          <section class="customizer-panel" data-panel="typography">
            <h3>Personaliza la lectura</h3>

            <label class="customizer-control">
              Tipo de letra
              <select id="fontSelect">
                <option value="Arial">Arial</option>
                <option value="DM Sans">DM Sans</option>
                <option value="Georgia">Georgia</option>
                <option value="Trebuchet MS">Trebuchet MS</option>
                <option value="Verdana">Verdana</option>
              </select>
            </label>

            <label class="customizer-control">
              Tamaño del texto
              <select id="fontSizeSelect">
                <option value="12">Pequeño</option>
                <option value="14">Normal</option>
                <option value="16">Grande</option>
                <option value="18">Muy grande</option>
              </select>
            </label>
          </section>

          <section class="customizer-panel" data-panel="layout">
            <h3>Organiza la apariencia</h3>

            <label class="customizer-control">
              Estilo de tarjetas
              <select id="cardStyleSelect">
                <option value="rounded">Redondeadas</option>
                <option value="classic">Clásicas</option>
                <option value="square">Cuadradas</option>
              </select>
            </label>

            <label class="customizer-switch">
              <input type="checkbox" id="animationsToggle">
              <span>Activar animaciones</span>
            </label>

            <label class="customizer-switch">
              <input type="checkbox" id="compactToggle">
              <span>Vista compacta</span>
            </label>
          </section>

          <section class="customizer-panel" data-panel="sections">
            <h3>Tu panel, tus reglas</h3>
            <p>Elige qué elementos quieres visualizar.</p>

            <label class="customizer-switch">
              <input type="checkbox" id="showStats">
              <span>Mostrar estadísticas</span>
            </label>

            <label class="customizer-switch">
              <input type="checkbox" id="showNotifications">
              <span>Mostrar notificaciones</span>
            </label>

            <label class="customizer-switch">
              <input type="checkbox" id="showCalendar">
              <span>Mostrar calendario</span>
            </label>

            <label class="customizer-switch">
              <input type="checkbox" id="showTasks">
              <span>Mostrar tareas</span>
            </label>
          </section>

        </div>

        <div class="customizer-preview">
          <h3>Vista previa</h3>

          <div class="preview-card" id="previewCard">
            <span>✦ TASKFLOW</span>
            <h3>Tu espacio de estudio</h3>
            <p>Organiza tus ideas, alcanza tus metas.</p>
            <button type="button" id="previewButton">Mi diseño</button>
          </div>
        </div>

        <div class="customizer-footer">
          <button type="button" id="resetCustomizer" class="secondary-btn">Restaurar</button>

          <div>
            <button type="button" id="cancelCustomizer" class="secondary-btn">Cancelar</button>
            <button type="button" id="saveCustomizer" class="primary-btn">Guardar cambios</button>
          </div>
        </div>

      </div>
    `;

    document.body.appendChild(modal);

    renderThemes();
    fillControls();
    connectEvents();
  }

  /* =================================
     TEMAS
  ================================= */

  function renderThemes() {
    const grid = $("themeGrid");
    if (!grid) return;

    grid.innerHTML = themes.map(theme => `
      <button type="button"
        class="theme-option ${settings.theme === theme.id ? "selected" : ""}"
        data-theme="${theme.id}">

        <div class="theme-colors">
          <span style="background:${theme.primary}"></span>
          <span style="background:${theme.background}"></span>
          <span style="background:${theme.card}"></span>
        </div>

        <strong>${theme.name}</strong>
        <small>${theme.dark ? "Modo oscuro" : "Modo claro"}</small>
      </button>
    `).join("");
  }

  /* =================================
     CARGAR CONTROLES
  ================================= */

  function fillControls() {
    if (!$("primaryColor")) return;

    $("primaryColor").value = settings.primary;
    $("backgroundColor").value = settings.background;
    $("cardColor").value = settings.card;

    $("darkModeSelect").value = settings.dark ? "dark" : "light";
    $("backgroundStyle").value = settings.backgroundStyle;

    $("fontSelect").value = settings.font;
    $("fontSizeSelect").value = String(settings.fontSize);
    $("cardStyleSelect").value = settings.cardStyle;

    $("animationsToggle").checked = settings.animations;
    $("compactToggle").checked = settings.compact;

    $("showStats").checked = settings.showStats;
    $("showNotifications").checked = settings.showNotifications;
    $("showCalendar").checked = settings.showCalendar;
    $("showTasks").checked = settings.showTasks;
  }

  /* =================================
     VISTA PREVIA
  ================================= */

  function updatePreview() {
    const preview = $("previewCard");
    if (!preview) return;

    const text = readableText(settings.card);

    preview.style.backgroundColor = settings.card;
    preview.style.color = text;
    preview.style.borderRadius =
      settings.cardStyle === "square" ? "0" :
      settings.cardStyle === "rounded" ? "18px" : "8px";

    preview.querySelectorAll("h3, p, span").forEach(element => {
      element.style.color = text;
    });

    const button = $("previewButton");

    if (button) {
      button.style.backgroundColor = settings.primary;
      button.style.color = readableText(settings.primary);
    }

    applyModalColors();
  }

  /* =================================
     EVENTOS
  ================================= */

  function connectEvents() {

    document.querySelectorAll(".customizer-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".customizer-tab").forEach(item => {
          item.classList.remove("active");
        });

        document.querySelectorAll(".customizer-panel").forEach(panel => {
          panel.classList.remove("active");
        });

        tab.classList.add("active");

        const panel = document.querySelector(
          '[data-panel="' + tab.dataset.tab + '"]'
        );

        if (panel) panel.classList.add("active");
      });
    });

    $("themeGrid").addEventListener("click", event => {
      const button = event.target.closest("[data-theme]");
      if (!button) return;

      const theme = themes.find(item => item.id === button.dataset.theme);
      if (!theme) return;

      settings.theme = theme.id;
      settings.primary = theme.primary;
      settings.background = theme.background;
      settings.card = theme.card;
      settings.dark = theme.dark;

      fillControls();
      renderThemes();
      applyTheme();
    });

    [
      ["primaryColor", "primary"],
      ["backgroundColor", "background"],
      ["cardColor", "card"]
    ].forEach(([id, property]) => {
      $(id).addEventListener("input", event => {
        settings[property] = event.target.value;
        settings.theme = "custom";

        renderThemes();
        applyTheme();
      });
    });

    $("darkModeSelect").addEventListener("change", event => {
      settings.dark = event.target.value === "dark";
      settings.theme = "custom";

      if (settings.dark) {
        settings.background = "#171923";
        settings.card = "#242735";
      } else {
        settings.background = "#f5f3ef";
        settings.card = "#ffffff";
      }

      fillControls();
      renderThemes();
      applyTheme();
    });

    $("backgroundStyle").addEventListener("change", event => {
      settings.backgroundStyle = event.target.value;
      applyTheme();
    });

    $("fontSelect").addEventListener("change", event => {
      settings.font = event.target.value;
      applyTheme();
    });

    $("fontSizeSelect").addEventListener("change", event => {
      settings.fontSize = Number(event.target.value);
      applyTheme();
    });

    $("cardStyleSelect").addEventListener("change", event => {
      settings.cardStyle = event.target.value;
      applyTheme();
    });

    $("animationsToggle").addEventListener("change", event => {
      settings.animations = event.target.checked;
      applyTheme();
    });

    $("compactToggle").addEventListener("change", event => {
      settings.compact = event.target.checked;
      applyTheme();
    });

    [
      ["showStats", "showStats"],
      ["showNotifications", "showNotifications"],
      ["showCalendar", "showCalendar"],
      ["showTasks", "showTasks"]
    ].forEach(([id, property]) => {
      $(id).addEventListener("change", event => {
        settings[property] = event.target.checked;
        applyTheme();
      });
    });

    $("closeCustomizer").addEventListener("click", cancelCustomizer);
    $("cancelCustomizer").addEventListener("click", cancelCustomizer);

    $("saveCustomizer").addEventListener("click", () => {
      saveSettings();
      originalSettings = null;
      $("customizerModal").classList.remove("active");
    });

    $("resetCustomizer").addEventListener("click", () => {
      if (!confirm("¿Quieres restaurar la personalización original de TaskFlow?")) {
        return;
      }

      settings = { ...defaults };

      fillControls();
      renderThemes();
      applyTheme();
    });

    $("customizerModal").addEventListener("click", event => {
      if (event.target.id === "customizerModal") {
        cancelCustomizer();
      }
    });
  }

  /* =================================
     ABRIR Y CERRAR
  ================================= */

  function openCustomizer() {
    originalSettings = { ...settings };

    fillControls();
    renderThemes();
    applyTheme();

    $("customizerModal").classList.add("active");
  }

  function cancelCustomizer() {
    if (originalSettings) {
      settings = { ...originalSettings };

      fillControls();
      renderThemes();
      applyTheme();
    }

    $("customizerModal").classList.remove("active");
    originalSettings = null;
  }

  /* =================================
     BOTÓN PERSONALIZAR
     CORREGIDO: CONECTA EL BOTÓN EXISTENTE
  ================================= */

  function addCustomizerButton() {
    const button = $("openCustomizerButton");

    if (!button) {
      console.error("TaskFlow: no se encontró #openCustomizerButton");
      return;
    }

    // Evita conectar el evento más de una vez.
    if (button.dataset.customizerConnected === "true") {
      return;
    }

    button.addEventListener("click", openCustomizer);

    button.dataset.customizerConnected = "true";
  }

  /* =================================
     INICIALIZACIÓN
  ================================= */

  function initialize() {
    createCustomizer();
    addCustomizerButton();
    applyTheme();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }

})();
