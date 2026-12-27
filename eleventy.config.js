// Configuración de Eleventy (11ty).
// Paso 1 de la migración: genera el sitio en _site/ exactamente igual que hoy.
// Los .html se copian sin procesar plantillas (htmlTemplateEngine: false) hasta
// que pasemos el menú y el pie a archivos compartidos en _includes/.
module.exports = function (eleventyConfig) {
  // Archivos que se copian tal cual.
  [
    "css",
    "js",
    "jpg",
    "mp4",
    "CNAME",
    "robots.txt",
    "sitemap.xml",
  ].forEach((path) => eleventyConfig.addPassthroughCopy(path));

  // Lo que no es parte del sitio publicado.
  [
    "python/**",
    "prompts/**",
    "docs/**",
    "google-apps-script/**",
    ".github/**",
    ".venv/**",
    "*.md",
  ].forEach((glob) => eleventyConfig.ignores.add(glob));

  // Mantener las mismas URLs: html/eventos.html -> /html/eventos.html
  // (por defecto Eleventy generaría /html/eventos/index.html).
  eleventyConfig.addGlobalData(
    "permalink",
    () => (data) => `${data.page.filePathStem}.${data.page.outputFileExtension}`
  );

  return {
    dir: { input: ".", output: "_site", includes: "_includes" },
    templateFormats: ["html"],
    htmlTemplateEngine: false,
  };
};
