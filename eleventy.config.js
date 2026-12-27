// Configuración de Eleventy (11ty).
// El menú y el pie compartidos están en _includes/ (plantillas Liquid).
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
    "_includes/**",
  ].forEach((glob) => eleventyConfig.ignores.add(glob));

  // Mantener las mismas URLs: html/eventos.html -> /html/eventos.html
  // (por defecto Eleventy generaría /html/eventos/index.html).
  eleventyConfig.addGlobalData(
    "permalink",
    () => (data) => `${data.page.filePathStem}.${data.page.outputFileExtension}`
  );

  // Rutas relativas para los includes. Las carpetas html/ y html/transcripciones/
  // las cambian con su archivo *.11tydata.json.
  eleventyConfig.addGlobalData("base", ""); // hacia la raíz del sitio
  eleventyConfig.addGlobalData("pages", "html/"); // hacia la carpeta html/

  // Saca el id de un enlace de YouTube (youtu.be/ID, /live/ID o ?v=ID)
  // para armar la miniatura del sermón.
  eleventyConfig.addFilter("youtubeId", (url) => {
    const match = String(url).match(/(?:youtu\.be\/|\/live\/|[?&]v=)([\w-]{11})/);
    if (!match) throw new Error("Enlace de YouTube no válido: " + url);
    return match[1];
  });

  return {
    dir: { input: ".", output: "_site", includes: "_includes" },
    templateFormats: ["html"],
    htmlTemplateEngine: "liquid",
  };
};
