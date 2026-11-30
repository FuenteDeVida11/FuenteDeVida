// Filtra los sermones por texto y muestra el estado vacío cuando corresponde.
document.getElementById("search").addEventListener("input", function () {
  const query = this.value.toLowerCase();

  const sermonItems = document.querySelectorAll(".sermon-list li");

  let visibleCount = 0;

  sermonItems.forEach((item) => {
    const isMatch = item.textContent.toLowerCase().includes(query);

    item.style.display = isMatch ? "" : "none";

    if (isMatch) visibleCount++;
  });

  const noResultsMessage = document.getElementById("no-results");

  noResultsMessage.style.display =
    visibleCount === 0 && query.length > 0 ? "block" : "none";
});

// Carga las miniaturas al acercarse al área visible para evitar decenas de peticiones iniciales.
function setupLazySermonThumbnails() {
  const thumbnails = Array.from(
    document.querySelectorAll(".sermon-thumbnail[data-background]"),
  );

  function loadThumbnail(thumbnail) {
    const source = thumbnail.dataset.background;
    if (!source) return;
    thumbnail.style.backgroundImage = `url("${source}")`;
    delete thumbnail.dataset.background;
  }

  if (!("IntersectionObserver" in window)) {
    thumbnails.forEach(loadThumbnail);
    return;
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        loadThumbnail(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "300px 0px" },
  );

  thumbnails.forEach(function (thumbnail) {
    observer.observe(thumbnail);
  });
}

setupLazySermonThumbnails();

// Etiquetas de idioma de cada sermón (Español / Bilingüe): se traducen; los títulos no.
(function () {
  var LANG_KEYS = { español: "sermones.langEs", bilingüe: "sermones.langBi" };

  // Traduce etiquetas de idioma sin modificar títulos ni descripciones.
  function translateLangLabels() {
    document.querySelectorAll(".sermon-info span").forEach(function (span) {
      if (!span.hasAttribute("data-lang-key")) {
        var key = LANG_KEYS[span.textContent.trim().toLowerCase()];
        if (!key) return;
        span.setAttribute("data-lang-key", key);
        span.setAttribute("data-lang-es", span.textContent.trim());
      }
      var fallback = span.getAttribute("data-lang-es");
      span.textContent =
        typeof window.t === "function"
          ? window.t(span.getAttribute("data-lang-key"), fallback)
          : fallback;
    });
  }

  translateLangLabels();
  // Al cambiar de idioma se actualizan las etiquetas y se vuelve a filtrar con el texto actual
  document.addEventListener("fdv:languagechange", function () {
    translateLangLabels();
    var input = document.getElementById("search");
    if (input && input.value) input.dispatchEvent(new Event("input"));
  });
})();
