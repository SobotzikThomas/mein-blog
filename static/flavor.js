// Catppuccin-Flavor-Umschalter (Latte, Frappé, Macchiato, Mocha).
// Wird per <script> im <head> jeder Seite geladen (siehe scripts/flavor-einbinden.sh),
// läuft also vor dem ersten Zeichnen und verhindert ein Aufflackern.
// Die Auswahl wird nur im localStorage des Browsers gespeichert, nicht in einem Cookie.
;(function () {
  var FLAVORS = [
    { id: "latte", name: "Latte", mode: "light", swatch: "#eff1f5" },
    { id: "frappe", name: "Frappé", mode: "dark", swatch: "#303446" },
    { id: "macchiato", name: "Macchiato", mode: "dark", swatch: "#24273a" },
    { id: "mocha", name: "Mocha", mode: "dark", swatch: "#1e1e2e" },
  ]
  var KEY = "catppuccin-flavor"
  var root = document.documentElement

  function byId(id) {
    for (var i = 0; i < FLAVORS.length; i++) if (FLAVORS[i].id === id) return FLAVORS[i]
    return null
  }

  function stored() {
    try {
      return byId(localStorage.getItem(KEY))
    } catch (e) {
      return null
    }
  }

  function systemDefault() {
    var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
    return byId(dark ? "mocha" : "latte")
  }

  function apply(flavor) {
    root.setAttribute("data-flavor", flavor.id)
    // Quartz nutzt saved-theme für hell/dunkel (z. B. Syntax-Highlighting)
    root.setAttribute("saved-theme", flavor.mode)
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: flavor.mode } }))
    var buttons = document.querySelectorAll(".flavor-switcher button")
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", String(buttons[i].dataset.flavor === flavor.id))
    }
  }

  function choose(id) {
    var flavor = byId(id)
    if (!flavor) return
    try {
      localStorage.setItem(KEY, flavor.id)
    } catch (e) {}
    apply(flavor)
  }

  function current() {
    return stored() || systemDefault()
  }

  function render() {
    if (document.querySelector(".flavor-switcher")) {
      apply(current())
      return
    }
    var anchor =
      document.querySelector(".left.sidebar .page-title") ||
      document.querySelector(".left.sidebar") ||
      document.querySelector("header")
    if (!anchor) return

    var box = document.createElement("fieldset")
    box.className = "flavor-switcher"
    var legend = document.createElement("legend")
    legend.textContent = "Farbschema"
    box.appendChild(legend)

    FLAVORS.forEach(function (f) {
      var b = document.createElement("button")
      b.type = "button"
      b.dataset.flavor = f.id
      b.setAttribute("aria-label", "Farbschema " + f.name)
      var dot = document.createElement("span")
      dot.className = "swatch"
      dot.style.background = f.swatch
      dot.setAttribute("aria-hidden", "true")
      b.appendChild(dot)
      var label = document.createElement("span")
      label.className = "label"
      label.textContent = f.name
      b.appendChild(label)
      b.addEventListener("click", function () {
        choose(f.id)
      })
      box.appendChild(b)
    })

    if (anchor.classList && anchor.classList.contains("page-title")) {
      anchor.insertAdjacentElement("afterend", box)
    } else {
      anchor.insertBefore(box, anchor.firstChild)
    }
    apply(current())
  }

  // Sofort anwenden (vor dem Zeichnen)
  apply(current())

  // Systemwechsel übernehmen, solange niemand selbst gewählt hat
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)")
    var onChange = function () {
      if (!stored()) apply(systemDefault())
    }
    if (mq.addEventListener) mq.addEventListener("change", onChange)
  }

  document.addEventListener("DOMContentLoaded", render)
  // Quartz lädt Seiten per SPA-Navigation nach; danach Umschalter erneut einsetzen
  document.addEventListener("nav", render)
})()
