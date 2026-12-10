"use strict";

const { Plugin, Command, SettingsPage, Style } = require("@opencode/plugin/gui");
const { batch, createSignal, onCleanup, createComponent, mergeProps } = require("solid-js");
const { Dynamic, render } = require("solid-js/web");

const messages = {
  en: {
    settings: "Project Images", heading: "Project image and color", open: "Edit project image and color",
    project: "Project", chooseProject: "Choose a project", color: "Project color", image: "Project image",
    chooseImage: "Choose image file…", previewImage: "Project image preview", preview: "Preview",
    draft: "Unsaved draft", library: "Symbol library", close: "Close", removeImage: "Remove custom image",
    save: "Save", saved: "Saved.", reading: "Reading image…", invalidImage: "Choose an image file.",
    imageReadFailed: "Could not read the image file.", resetColor: "{{color}} – reset selection",
    projectMissing: "Could not identify this project on the selected server.",
    noProjects: "There are no editable projects on this server.", listFailed: "Could not load projects.",
    saveFailed: "Could not save: {{error}}", unconfirmed: "OpenCode did not confirm the change.",
    orange: "Orange", yellow: "Yellow", cyan: "Cyan", green: "Green", red: "Red",
    pink: "Pink", blue: "Blue", purple: "Purple", gray: "Gray",
    folder: "Project", ai: "AI", code: "Code", automation: "Automation", docs: "Knowledge & writing",
    film: "Film & editing", audio: "Audio & speech", design: "Design & graphics",
    storage: "Data & archive", test: "Tests & lab", web: "Web & network",
    photo: "Photo & image",
  },
  de: {
    settings: "Projektbilder", heading: "Projektbild und Projektfarbe", open: "Projektbild und Projektfarbe bearbeiten",
    project: "Projekt", chooseProject: "Projekt wählen", color: "Projektfarbe", image: "Projektbild",
    chooseImage: "Bilddatei auswählen …", previewImage: "Projektbild-Vorschau", preview: "Vorschau",
    draft: "Entwurf · ungespeichert", library: "Symbolbibliothek", close: "Schließen",
    removeImage: "Eigenes Bild entfernen", save: "Speichern", saved: "Gespeichert.",
    reading: "Bild wird gelesen …", invalidImage: "Bitte eine Bilddatei auswählen.",
    imageReadFailed: "Bilddatei konnte nicht gelesen werden.", resetColor: "{{color}} – Auswahl zurücksetzen",
    projectMissing: "Dieses Projekt konnte auf dem ausgewählten Server nicht eindeutig gefunden werden.",
    noProjects: "Auf diesem Server gibt es keine bearbeitbaren Projekte.",
    listFailed: "Projektliste konnte nicht geladen werden.", saveFailed: "Speichern fehlgeschlagen: {{error}}",
    unconfirmed: "OpenCode hat die Änderung nicht bestätigt.",
    orange: "Orange", yellow: "Gelb", cyan: "Cyan", green: "Grün", red: "Rot",
    pink: "Pink", blue: "Blau", purple: "Violett", gray: "Grau",
    folder: "Projekt", ai: "KI", code: "Code", automation: "Automatisierung", docs: "Wissen & Texte",
    film: "Film & Schnitt", audio: "Audio & Sprache", design: "Design & Grafik",
    storage: "Daten & Archiv", test: "Tests & Labor", web: "Web & Netzwerk",
    photo: "Foto & Bild",
  },
};

function el(component, props = {}) {
  return createComponent(Dynamic, mergeProps({ component }, props));
}

const NEUTRAL_GLYPH = "#a1a1aa";
const PROJECT_COLORS = [
  ["orange", "#f97316"], ["yellow", "#eab308"],
  ["cyan", "#06b6d4"], ["green", "#22c55e"],
  ["red", "#ef4444"], ["pink", "#ec4899"],
  ["blue", "#3b82f6"], ["purple", "#a855f7"],
  ["gray", NEUTRAL_GLYPH],
];
// Keep the marker so symbols saved by the original editor still render correctly.
const SYMBOL_HEADER = '<svg xmlns="http://www.w3.org/2000/svg" data-sm-symbol="1" viewBox="0 0 48 48">';
const SYMBOL_URI = "data:image/svg+xml;base64,";

const STYLE_PRESETS = [
  "folder", "ai", "code", "automation", "docs", "film", "audio",
  "image", "design", "storage", "test", "web",
];

const GLYPH_PATHS = {
  folder: (c) => `<path d="M8 16a3 3 0 0 1 3-3h9l4 4h13a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3Z" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>`,
  ai: (c) => `<path d="M21 10c1.5 8.5 4.5 11.5 13 13-8.5 1.5-11.5 4.5-13 13-1.5-8.5-4.5-11.5-13-13 8.5-1.5 11.5-4.5 13-13ZM34 8c.6 3.8 2.2 5.4 6 6-3.8.6-5.4 2.2-6 6-.6-3.8-2.2-5.4-6-6 3.8-.6 5.4-2.2 6-6ZM35 28c.6 3.8 2.2 5.4 6 6-3.8.6-5.4 2.2-6 6-.6-3.8-2.2-5.4-6-6 3.8-.6 5.4-2.2 6-6Z" fill="${c}"/>`,
  film: (c) => `<rect x="7" y="11" width="34" height="26" rx="3" fill="none" stroke="${c}" stroke-width="2"/><path d="M7 19h34M14 11l-2 8M22 11l-2 8M30 11l-2 8M38 11l-2 8" stroke="${c}" stroke-width="2"/><polygon points="21,24 29,29 21,34" fill="${c}"/>`,
  audio: (c) => `<rect x="19" y="10" width="10" height="16" rx="5" fill="none" stroke="${c}" stroke-width="2"/><path d="M12 21a12 12 0 0024 0M24 33v7M17 40h14" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
  code: (c) => `<path d="M16 16l-8 8 8 8M32 16l8 8-8 8M27 12l-6 24" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  test: (c) => `<path d="M18 9h12M21 9v8l-9 16a2 2 0 002 2h20a2 2 0 002-2l-9-16V9" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="21" cy="27" r="1.5" fill="${c}"/><circle cx="27" cy="25" r="2" fill="${c}"/>`,
  storage: (c) => `<ellipse cx="24" cy="13" rx="14" ry="4.5" fill="none" stroke="${c}" stroke-width="2"/><path d="M10 13v10c0 2.5 6.3 4.5 14 4.5s14-2 14-4.5V13M10 23v10c0 2.5 6.3 4.5 14 4.5s14-2 14-4.5V23" fill="none" stroke="${c}" stroke-width="2"/>`,
  automation: (c) => `<path d="M24 17v6m-12 8v-5a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v5" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/><rect x="20" y="9" width="8" height="8" rx="2" fill="${c}"/><rect x="8" y="31" width="8" height="8" rx="2" fill="${c}"/><rect x="32" y="31" width="8" height="8" rx="2" fill="${c}"/>`,
  docs: (c) => `<path d="M13 9h14l8 8v22H13z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M27 9v8h8M19 23h10M19 28h10M19 33h7" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
  image: (c) => `<rect x="8" y="10" width="32" height="28" rx="4" fill="none" stroke="${c}" stroke-width="2.5"/><circle cx="18" cy="19" r="3" fill="${c}"/><path d="m9 33 9-8 6 5 7-9 8 9" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>`,
  design: (c) => `<path d="M24 9C15 9 8 15 8 23c0 7 6 12 13 12 2 0 3-1 3-3 0-1-.5-2 0-3 1-1 3-1 4 0 2 2 3 2 5 2 4 0 7-3 7-8 0-8-7-14-16-14z" fill="none" stroke="${c}" stroke-width="2"/><circle cx="15" cy="18" r="2" fill="${c}"/><circle cx="23" cy="15" r="2" fill="${c}"/><circle cx="31" cy="19" r="2" fill="${c}"/>`,
  web: (c) => `<circle cx="24" cy="24" r="14" fill="none" stroke="${c}" stroke-width="2"/><path d="M10 24h28M24 10c4 5 6 9 6 14s-2 9-6 14c-4-5-6-9-6-14s2-9 6-14z" fill="none" stroke="${c}" stroke-width="2"/>`,
};

function generateSvgBase64Uri(styleKey) {
  return SYMBOL_URI + btoa(`${SYMBOL_HEADER}${GLYPH_PATHS[styleKey](NEUTRAL_GLYPH)}</svg>`);
}

function projectColor(color) {
  if (color === "mint") return "cyan";
  if (color === "lime") return "green";
  return PROJECT_COLORS.some(([key]) => key === color) ? color : "gray";
}

// Pure scheduling policy; document binding and timer lifetime stay in setup.
function createVisibleScan(readHidden, scan) {
  let active = true;
  let hidden = Boolean(readHidden());
  return {
    tick() {
      if (active && !readHidden()) scan();
    },
    visibilityChanged() {
      if (!active) return;
      const nextHidden = Boolean(readHidden());
      const becameVisible = hidden && !nextHidden;
      hidden = nextHidden;
      if (becameVisible) scan();
    },
    dispose() { active = false; },
  };
}

function setup(ctx) {
  const t = (key, params) => ctx.t(key, params);
  const [projects, setProjects] = createSignal([]);
  const [selectedProjectID, setSelectedProjectID] = createSignal();
  const [selectedStyle, setSelectedStyle] = createSignal();
  const [imageDraft, setImageDraft] = createSignal();
  const [colorDraft, setColorDraft] = createSignal();
  const [statusMessage, setStatusMessage] = createSignal("");
  const [isBusy, setIsBusy] = createSignal(false);
  const [isReading, setIsReading] = createSignal(false);
  const [showIconModal, setShowIconModal] = createSignal(false);
  const [projectEditor, setProjectEditor] = createSignal();
  const selectedProject = () => projects().find(project => project.id === selectedProjectID());
  const projectName = project => project?.name || project?.canonical?.split(/[\\/]/).filter(Boolean).pop() || project?.id || t("project");
  const displayedColor = project =>
    (project?.id === selectedProjectID() ? colorDraft() : undefined) ?? project?.icon?.color;
  const displayedOverride = project =>
    (project?.id === selectedProjectID() ? imageDraft() : undefined) ?? project?.icon?.override;
  const displayedImage = project => displayedOverride(project) || (!displayedColor(project) ? project?.icon?.url : undefined);
  const changedIcon = () => {
    const saved = selectedProject()?.icon;
    const changes = {};
    if (imageDraft() !== undefined && imageDraft() !== (saved?.override ?? "")) changes.override = imageDraft();
    if (colorDraft() !== undefined && colorDraft() !== (saved?.color ?? "")) changes.color = colorDraft();
    return changes;
  };
  const hasDraft = () => Object.keys(changedIcon()).length > 0;
  let projectLoad = 0;
  let imageRead = 0;
  let imageSource;
  let modalHost;
  let headingHost;

  async function loadProjects(editor) {
    const request = ++projectLoad;
    try {
      const list = (await (editor ? editor.server.client : ctx.client).project.list()).filter(
        project => project.id !== "global" && (!editor || project.canonical === editor.directory)
      );
      if (request !== projectLoad) return;
      const available = editor && list.length !== 1 ? [] : list;
      setProjects(available);
      if (!selectedProject()) selectProject(available[0]?.id);
      if (!available.length) setStatusMessage(editor
        ? "projectMissing"
        : "noProjects");
    } catch {
      if (request === projectLoad) setStatusMessage("listFailed");
    }
  }

  function openIconModal() {
    if (showIconModal()) return;
    setStatusMessage("");
    setShowIconModal(true);
    void loadProjects();
  }

  function resetImageDraft() {
    imageRead++;
    setImageDraft(undefined);
    setIsReading(false);
  }

  function closeIconModal() {
    if (isBusy()) return;
    const editor = projectEditor();
    projectLoad++;
    resetImageDraft();
    setColorDraft(undefined);
    setSelectedStyle(undefined);
    setShowIconModal(false);
    if (editor) {
      setProjects([]);
      setSelectedProjectID(undefined);
      setProjectEditor(undefined);
      document.body.append(modalHost);
      headingHost?.remove();
    }
  }

  function selectProject(projectID) {
    if (isBusy()) return;
    resetImageDraft();
    setColorDraft(undefined);
    setStatusMessage("");
    setSelectedProjectID(projectID);
    setSelectedStyle(undefined);
  }

  function previewSymbol(style) {
    if (!style || isBusy()) return;
    resetImageDraft();
    setStatusMessage("");
    setSelectedStyle(style);
    setImageDraft(generateSvgBase64Uri(style));
  }

  function chooseImage(input) {
    const file = input.files?.[0];
    input.value = "";
    chooseImageFile(file);
  }

  function chooseImageFile(file) {
    if (!file || !selectedProject() || isBusy()) return;
    setStatusMessage("");
    if (!file.type.startsWith("image/")) {
      setStatusMessage("invalidImage");
      return;
    }
    const request = ++imageRead;
    const reader = new FileReader();
    setIsReading(true);
    reader.onload = () => {
      if (request !== imageRead) return;
      setSelectedStyle(undefined);
      setImageDraft(reader.result);
      setIsReading(false);
    };
    reader.onerror = () => {
      if (request !== imageRead) return;
      setStatusMessage("imageReadFailed");
      setIsReading(false);
    };
    reader.readAsDataURL(file);
  }

  function previewProjectColor(key) {
    if (isBusy() || !selectedProject()) return;
    setStatusMessage("");
    const color = displayedColor(selectedProject());
    setColorDraft(color && projectColor(color) === key ? "" : key);
  }

  function previewImageRemoval() {
    if (isBusy()) return;
    resetImageDraft();
    setSelectedStyle(undefined);
    setStatusMessage("");
    setImageDraft("");
  }

  async function saveProjectAppearance() {
    const project = selectedProject();
    const icon = changedIcon();
    if (!project || isBusy() || isReading() || !Object.keys(icon).length) return;
    const editor = projectEditor();
    if (editor && ctx.router.path() !== editor.route) {
      closeIconModal();
      return;
    }
    setIsBusy(true);
    setStatusMessage("");
    try {
      const updated = await (editor ? editor.server.client : ctx.client).project.update({
        projectID: project.id,
        icon,
      });
      if (updated.id !== project.id || !Object.entries(icon).every(([field, value]) => (updated.icon?.[field] ?? "") === value)) {
        setStatusMessage("unconfirmed");
        return;
      }
      projectLoad++;
      batch(() => {
        setProjects(previous => previous.map(item => item.id === project.id ? updated : item));
        resetImageDraft();
        setColorDraft(undefined);
        setStatusMessage("saved");
      });
    } catch (e) {
      setStatusMessage(() => () => t("saveFailed", { error: e.message || String(e) }));
    } finally {
      setIsBusy(false);
    }
  }

  function syncProjectEditor() {
    if (!modalHost || isBusy()) return;
    const route = ctx.router?.path();
    const row = route?.startsWith("/settings?")
      ? document.querySelector('[data-testid="settings-screen"] .project-settings-general button[data-action="settings-project-icon"]')
        ?.closest('[data-component="settings-row"]')
      : undefined;
    const editor = projectEditor();
    if (editor?.route === route && editor?.row === row) return;
    if (editor) closeIconModal();
    if (!row || showIconModal()) return;
    const query = new URLSearchParams(route.split("?")[1]);
    const directory = query.get("project");
    const serverID = query.get("server");
    if (!directory || !serverID || (query.has("tab") && query.get("tab") !== "general")) return;
    const server = ctx.servers.get(serverID);
    if (!server?.connected) return;
    const next = { route, row, directory, server };
    batch(() => {
      setProjects([]);
      selectProject(undefined);
      setProjectEditor(next);
      row.before(modalHost);
      row.closest(".settings-panel")?.querySelector(".settings-tab-header [data-component='project-avatar-v2']")
        ?.before(headingHost);
      setShowIconModal(true);
    });
    void loadProjects(next);
  }

  if (typeof document !== "undefined") {
    const scan = createVisibleScan(() => document.hidden, syncProjectEditor);
    scan.tick();
    const timer = setInterval(scan.tick, 600);
    document.addEventListener("visibilitychange", scan.visibilityChanged);
    onCleanup(() => {
      scan.dispose();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", scan.visibilityChanged);
    });
  }

  function ProjectImage(props) {
    return el("div", {
      class: props.class,
      "data-component": "project-avatar-v2",
      onDragOver: props.onDragOver,
      onDrop: props.onDrop,
      children: el("div", {
        "data-slot": "project-avatar-surface",
        get ["data-variant"]() { return projectColor(displayedColor(props.project)); },
        get ["data-has-image"]() { return displayedImage(props.project) ? "" : undefined; },
        children: [
          el("span", {
            "data-slot": "project-avatar-media",
            get hidden() { return !displayedImage(props.project); },
            children: el("img", {
              class: props.imageClass,
              "data-slot": "project-avatar-image",
              draggable: false,
              get alt() { return props.alt; },
              get hidden() { return !displayedImage(props.project); },
              get src() { return displayedImage(props.project); },
            }),
          }),
          el("span", {
            "data-slot": "project-avatar-initial",
            "aria-hidden": props.alt === "" ? "true" : undefined,
            get hidden() { return !!displayedImage(props.project); },
            get children() { return props.project ? projectName(props.project)[0]?.toUpperCase() || "P" : "–"; },
          }),
        ],
      }),
    });
  }

  function IconModalView() {
    return el("div", {
      get class() {
        return `pi-modal-overlay ${showIconModal() ? "is-visible" : ""} ${projectEditor() ? "is-inline" : ""} ${selectedProject() ? "is-ready" : ""}`;
      },
      get role() { return projectEditor() ? "region" : "dialog"; },
      get ["aria-modal"]() { return projectEditor() ? undefined : "true"; },
      "aria-labelledby": "pi-appearance-title",
      onClick: (e) => {
        if (!projectEditor() && e.target === e.currentTarget) closeIconModal();
      },
      onKeyDown: e => {
        if (e.key === "Escape" && showIconModal() && !projectEditor()) {
          e.stopPropagation();
          closeIconModal();
        }
      },
      children: [
        el("div", {
          class: "pi-modal-box",
          children: [
            el("div", {
              class: "pi-modal-header",
              children: [
                el("div", {
                  children: [
                    el("h3", { id: "pi-appearance-title", get children() { return t("heading"); } }),
                  ],
                }),
                el("button", {
                  type: "button",
                  class: "pi-modal-close-btn",
                  onClick: closeIconModal,
                  get hidden() { return !!projectEditor(); },
                  get disabled() { return isBusy(); },
                  get ["aria-label"]() { return t("close"); },
                  children: "✕",
                }),
              ],
            }),

            // Projekt-Auswahl
            el("div", {
              class: "pi-modal-section",
              get hidden() { return !!projectEditor(); },
              children: [
                  el("div", { class: "pi-field-label", get children() { return t("chooseProject"); } }),
                el("div", {
                  class: "pi-project-grid-compact",
                  get children() {
                    return projects().map((p) => {
                      const isCur = selectedProject()?.id === p.id;
                      const name = projectName(p);
                      return el("button", {
                        type: "button",
                        class: `pi-project-card-mini ${isCur ? "is-active" : ""}`,
                        get disabled() { return isBusy(); },
                        title: p.canonical,
                        "aria-pressed": isCur,
                        onClick: () => selectProject(p.id),
                        children: [
                          ProjectImage({
                            project: p,
                            class: "pi-project-icon-box-mini",
                            imageClass: "pi-project-thumb",
                            alt: "",
                          }),
                          el("span", { class: "pi-project-name-mini", children: name }),
                        ],
                      });
                    });
                  },
                }),
              ],
            }),

            el("div", {
              class: "pi-modal-section pi-appearance-fields",
              children: [
                el("div", {
                  class: "pi-field-label",
                  children: [
                    el("span", { get children() { return t("color"); } }),
                    el("div", {
                      class: "pi-color-presets",
                      role: "group",
                      get ["aria-label"]() { return t("color"); },
                      children: PROJECT_COLORS.map(([key, hex]) => el("button", {
                        type: "button",
                        class: "pi-color-dot",
                        style: { background: hex },
                        get title() {
                          return displayedColor(selectedProject()) && projectColor(displayedColor(selectedProject())) === key
                            ? t("resetColor", { color: t(key) })
                            : t(key);
                        },
                        get ["aria-label"]() { return t(key); },
                        get ["aria-pressed"]() {
                          const color = displayedColor(selectedProject());
                          return Boolean(color) && projectColor(color) === key;
                        },
                        get disabled() { return isBusy() || !selectedProject(); },
                        onClick: () => previewProjectColor(key),
                      })),
                    }),
                  ],
                }),
                el("div", {
                  class: "pi-field-label",
                  children: [
                    el("span", { get children() { return t("image"); } }),
                    el("button", {
                      type: "button",
                      class: "pi-btn",
                      get disabled() { return isBusy() || !selectedProject(); },
                      onClick: () => imageSource?.click(),
                      get children() { return t("chooseImage"); },
                    }),
                    el("input", {
                      type: "file",
                      accept: "image/*",
                      hidden: true,
                      ref: input => { imageSource = input; },
                      get disabled() { return isBusy() || !selectedProject(); },
                      onChange: e => chooseImage(e.currentTarget),
                    }),
                  ],
                }),
              ],
            }),

            // Live-Vorschau & Farb-Auswahl
            el("div", {
              class: "pi-modal-editor-row",
              children: [
                el("div", {
                  class: "pi-preview-col-mini",
                  children: [
                    el("div", {
                      class: "pi-preview-box-mini",
                      children: [
                        ProjectImage({
                          get project() { return selectedProject(); },
                           class: "pi-icon-preview-wrap-mini",
                           imageClass: "pi-preview-img",
                           get alt() { return t("previewImage"); },
                          onDragOver: event => event.preventDefault(),
                          onDrop: event => {
                            event.preventDefault();
                            chooseImageFile(event.dataTransfer?.files[0]);
                          },
                        }),
                        el("strong", {
                          class: "pi-preview-title-mini",
                          get children() { return projectName(selectedProject()); },
                        }),
                        el("small", {
                          class: "pi-preview-caption",
                          get children() { return t(hasDraft() ? "draft" : "preview"); },
                        }),
                      ],
                    }),
                  ],
                }),

                el("div", {
                  class: "pi-controls-col-mini",
                  children: [
                    el("div", { class: "pi-field-label", get children() { return t("library"); } }),
                    el("div", {
                      class: "pi-style-grid-mini",
                      children: STYLE_PRESETS.map((key) =>
                        el("button", {
                          type: "button",
                          get class() { return `pi-style-btn-mini ${selectedStyle() === key ? "is-active" : ""}`; },
                          get disabled() { return isBusy() || !selectedProject(); },
                          get ["aria-pressed"]() { return selectedStyle() === key; },
                          onClick: () => previewSymbol(key),
                          children: [
                            el("img", { src: generateSvgBase64Uri(key), alt: "" }),
                            el("span", { get children() { return t(key === "image" ? "photo" : key); } }),
                          ],
                        })
                      ),
                    }),
                  ],
                }),
              ],
            }),

            el("p", {
              role: "status",
              class: "pi-appearance-status",
              get children() {
                if (isReading()) return t("reading");
                const status = statusMessage();
                return typeof status === "function" ? status() : status ? t(status) : "";
              },
            }),

            // Footer
            el("div", {
              class: "pi-modal-footer",
              children: [
                el("button", {
                  type: "button",
                  class: "pi-btn pi-btn-ghost",
                  onClick: closeIconModal,
                  get hidden() { return !!projectEditor(); },
                  get disabled() { return isBusy(); },
                  get children() { return t("close"); },
                }),
                el("button", {
                  type: "button",
                  class: "pi-btn pi-btn-ghost",
                  get disabled() { return isBusy() || !displayedOverride(selectedProject()); },
                  onClick: previewImageRemoval,
                  get children() { return t("removeImage"); },
                }),
                el("button", {
                  type: "button",
                  class: "pi-btn pi-btn-success pi-btn-large",
                  get disabled() { return isBusy() || isReading() || !selectedProject() || !hasDraft(); },
                  onClick: saveProjectAppearance,
                  get children() { return t("save"); },
                }),
              ],
            }),
          ],
        }),
      ],
    });
  }

  const projectEditorButton = () => el("button", {
    type: "button",
    class: "pi-btn pi-btn-primary",
    onClick: openIconModal,
    get children() { return t("open"); },
  });

  if (typeof document !== "undefined") {
    modalHost = document.getElementById("pi-modal-host");
    if (!modalHost) {
      modalHost = document.createElement("div");
      modalHost.id = "pi-modal-host";
      document.body.appendChild(modalHost);
    }
    // createComponent alone does not attach the modal to the document.
    const disposeModal = render(() => el(IconModalView), modalHost);
    headingHost = document.createElement("div");
    headingHost.className = "pi-project-heading";
    const disposeHeading = render(() => el("div", {
      get hidden() { return !selectedProject(); },
      children: ProjectImage({
        get project() { return selectedProject(); },
        class: "pi-project-heading-preview",
        alt: "",
      }),
    }), headingHost);
    const filters = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    filters.setAttribute("width", "0");
    filters.setAttribute("height", "0");
    filters.setAttribute("aria-hidden", "true");
    filters.style.position = "absolute";
    filters.innerHTML = `<defs>${PROJECT_COLORS.map(([key, hex]) =>
      `<filter id="pi-project-tint-${key}" color-interpolation-filters="sRGB"><feFlood flood-color="${hex}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`
    ).join("")}</defs>`;
    modalHost.before(filters);
    syncProjectEditor();
    onCleanup(() => {
      projectLoad++;
      imageRead++;
      disposeModal();
      disposeHeading();
      modalHost.remove();
      headingHost.remove();
      filters.remove();
    });
  }

  ctx.add(SettingsPage, {
    id: "project-images-settings",
    get title() { return t("settings"); },
    icon: "photo",
    render: projectEditorButton,
  });

  ctx.add(Command, () => ({
    id: "project-images-open",
    title: t("open"),
    run: openIconModal,
  }));

  // Match just our transparent library symbols, never tint uploaded images.
  const symbolPrefix = SYMBOL_URI + btoa(SYMBOL_HEADER.slice(0, SYMBOL_HEADER.length - SYMBOL_HEADER.length % 3));
  ctx.add(
    Style,
    `
    ${PROJECT_COLORS.map(([key]) => `
    [data-slot="project-avatar-surface"][data-variant="${key}"] [data-slot="project-avatar-image"][src^="${symbolPrefix}"] {
      filter: url(#pi-project-tint-${key});
    }`).join("")}
    /* OpenCode adds its theme background and inset frame with these two pseudo-elements. */
    [data-slot="project-avatar-media"]:has(> [data-slot="project-avatar-image"][src^="${symbolPrefix}"])::before {
      background: #181922;
    }
    [data-slot="project-avatar-media"]:has(> [data-slot="project-avatar-image"][src^="${symbolPrefix}"])::after {
      box-shadow: none;
    }
    [data-slot="project-avatar-surface"]:has(> [data-slot="project-avatar-media"] > [data-slot="project-avatar-image"][src^="${symbolPrefix}"]) {
      border-radius: 12.5% !important;
    }
    .pi-appearance-fields {
      display: flex;
      flex-wrap: wrap;
      gap: 12px 20px;
    }
    .pi-appearance-fields .pi-field-label {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
    }
    .pi-appearance-status {
      color: #cbd5e1;
      min-height: 1.5em;
      margin: 0 0 8px;
    }

    .pi-modal-overlay {
      position: fixed !important;
      inset: 0 !important;
      background: rgba(0, 0, 0, 0.65) !important;
      backdrop-filter: blur(8px) !important;
      display: none !important;
      align-items: center !important;
      justify-content: center !important;
      z-index: 2147483647 !important;
      padding: 20px !important;
      box-sizing: border-box !important;
    }
    .pi-modal-overlay.is-visible {
      display: flex !important;
    }
    .pi-modal-box {
      width: 660px !important;
      max-width: 100% !important;
      max-height: 100%;
      overflow: auto;
      box-sizing: border-box;
      background: #181922 !important;
      border: 1px solid rgba(255, 255, 255, 0.16) !important;
      border-radius: 10px !important;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.7) !important;
      padding: 18px 20px !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 14px !important;
      color: #e4e4e7 !important;
      font-family: inherit !important;
    }
    .pi-modal-overlay.is-inline {
      position: static !important;
      background: none !important;
      backdrop-filter: none !important;
      padding: 0 0 12px !important;
    }
    .pi-modal-overlay.is-inline .pi-modal-box {
      width: 100% !important;
      max-height: none;
      box-shadow: none !important;
    }
    .pi-modal-overlay [hidden], .pi-project-heading [hidden] {
      display: none !important;
    }
    .pi-project-heading:has(> [hidden]) {
      display: none;
    }
    .pi-project-heading:has(> :not([hidden])) + [data-component="project-avatar-v2"] {
      display: none;
    }
    .pi-project-heading-preview {
      width: 32px !important;
      height: 32px !important;
    }
    .pi-modal-overlay.is-inline:not(.is-ready) .pi-modal-box > :not(.pi-appearance-status) {
      display: none !important;
    }
    .project-settings-general:has(.pi-modal-overlay.is-inline.is-ready)
      [data-component="settings-row"]:has(:is([data-action="settings-project-icon"], [data-action="settings-project-color"])) {
      display: none;
    }
    .pi-modal-header {
      display: flex !important;
      justify-content: space-between !important;
      align-items: flex-start !important;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
      padding-bottom: 10px !important;
    }
    .pi-modal-header h3 {
      margin: 0 0 4px 0 !important;
      font-size: 15px !important;
      font-weight: 700 !important;
      color: #f1f5f9 !important;
    }
    .pi-modal-header p {
      margin: 0 !important;
      font-size: 11.5px !important;
      color: #94a3b8 !important;
    }
    .pi-modal-close-btn {
      background: none !important;
      border: none !important;
      color: #94a3b8 !important;
      font-size: 16px !important;
      cursor: pointer !important;
      padding: 2px 6px !important;
    }
    .pi-modal-close-btn:hover { color: #fff !important; }
    .pi-field-label {
      font-size: 11px !important;
      font-weight: 600 !important;
      color: #cbd5e1 !important;
      margin-bottom: 4px !important;
      display: block !important;
    }
    .pi-project-grid-compact {
      display: grid !important;
      grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)) !important;
      gap: 6px !important;
      max-height: 144px;
      overflow: auto;
    }
    .pi-project-card-mini {
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
      padding: 5px 8px !important;
      background: rgba(255, 255, 255, 0.04) !important;
      border: 1px solid rgba(255, 255, 255, 0.1) !important;
      border-radius: 6px !important;
      cursor: pointer !important;
      transition: all 0.1s ease !important;
    }
    .pi-project-card-mini:hover { background: rgba(255, 255, 255, 0.08) !important; }
    .pi-project-card-mini.is-active {
      background: rgba(6, 182, 212, 0.12) !important;
      border-color: #38bdf8 !important;
    }
    .pi-project-icon-box-mini {
      width: 24px !important;
      height: 24px !important;
      border-radius: 4px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      flex-shrink: 0 !important;
      overflow: hidden !important;
    }
    .pi-project-name-mini {
      font-size: 11px !important;
      color: #f1f5f9 !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }
    .pi-modal-editor-row {
      display: flex !important;
      flex-wrap: wrap;
      gap: 16px !important;
      background: rgba(255, 255, 255, 0.03) !important;
      border: 1px solid rgba(255, 255, 255, 0.08) !important;
      border-radius: 8px !important;
      padding: 12px !important;
      align-items: flex-start !important;
    }
    .pi-preview-col-mini {
      width: 120px !important;
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      gap: 8px !important;
      flex-shrink: 0 !important;
    }
    .pi-preview-box-mini {
      display: flex !important;
      flex-direction: column !important;
      align-items: center !important;
      gap: 6px !important;
      padding: 10px !important;
      background: #181922 !important;
      border: 1px solid rgba(255, 255, 255, 0.12) !important;
      border-radius: 8px !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }
    .pi-icon-preview-wrap-mini {
      width: 52px !important;
      height: 52px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    .pi-preview-caption {
      color: #a1a1aa;
      font-size: 10px;
      text-align: center;
    }
    .pi-preview-title-mini {
      font-size: 11px !important;
      color: #f1f5f9 !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      max-width: 100px !important;
    }
    .pi-controls-col-mini {
      flex: 1 1 245px !important;
      display: flex !important;
      flex-direction: column !important;
      gap: 6px !important;
    }
    .pi-color-presets {
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
      flex-wrap: wrap !important;
    }
    .pi-color-dot[aria-pressed="true"] {
      outline: 2px solid #e4e4e7;
      outline-offset: 2px;
    }
    .pi-color-dot {
      width: 22px !important;
      height: 22px !important;
      border-radius: 50% !important;
      border: 1px solid rgba(255, 255, 255, 0.2) !important;
      cursor: pointer !important;
      transition: transform 0.1s ease !important;
    }
    .pi-color-dot:hover { transform: scale(1.15) !important; }
    .pi-style-grid-mini {
      display: grid !important;
      grid-template-columns: repeat(auto-fit, minmax(124px, 1fr)) !important;
      gap: 4px !important;
    }
    .pi-style-btn-mini {
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 36px;
      padding: 4px 6px !important;
      border-radius: 5px !important;
      background: rgba(255, 255, 255, 0.04) !important;
      border: 1px solid rgba(255, 255, 255, 0.1) !important;
      color: #cbd5e1 !important;
      font-size: 10.5px !important;
      font-weight: 500 !important;
      cursor: pointer !important;
      text-align: left !important;
      transition: all 0.1s ease !important;
    }
    .pi-style-btn-mini img {
      width: 25px;
      height: 25px;
      flex: 0 0 25px;
    }
    .pi-style-btn-mini span {
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .pi-style-btn-mini:hover {
      background: rgba(255, 255, 255, 0.08) !important;
      color: #fff !important;
    }
    .pi-style-btn-mini.is-active {
      background: rgba(6, 182, 212, 0.15) !important;
      border-color: #06b6d4 !important;
      color: #38bdf8 !important;
      font-weight: 600 !important;
    }
    .pi-modal-footer {
      display: flex !important;
      flex-wrap: wrap;
      justify-content: flex-end !important;
      align-items: center !important;
      gap: 8px !important;
      border-top: 1px solid rgba(255, 255, 255, 0.08) !important;
      padding-top: 10px !important;
    }
    .pi-btn {
      padding: 6px 12px !important;
      border-radius: 6px !important;
      font-size: 11.5px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      border: 1px solid rgba(255, 255, 255, 0.14) !important;
      background: rgba(255, 255, 255, 0.06) !important;
      color: #f1f5f9 !important;
      transition: all 0.12s ease !important;
      white-space: nowrap !important;
    }
    .pi-btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.14) !important; }
    .pi-btn-primary { background: rgba(6, 182, 212, 0.2) !important; border-color: #06b6d4 !important; color: #38bdf8 !important; }
    .pi-btn-success { background: rgba(34, 197, 94, 0.22) !important; border-color: #22c55e !important; color: #86efac !important; }
    .pi-btn-ghost { background: transparent !important; border-color: transparent !important; color: #94a3b8 !important; }
    .pi-btn-ghost:hover { color: #ffffff !important; }
    .pi-btn-large { padding: 8px 16px !important; font-size: 12.5px !important; }
    `
  );
}

const pluginDefinition = Plugin.define({ i18n: messages, setup });
module.exports = pluginDefinition;
module.exports.default = pluginDefinition;
