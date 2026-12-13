// Muestra el póster estático si el video del hero no se puede reproducir.
function setupVideoFallback(videoSelector, posterSelector) {
  const video = document.querySelector(videoSelector);

  const poster = document.querySelector(posterSelector);

  if (!video || !poster) return;

  const showPoster = () => {
    poster.style.display = "block";

    video.style.display = "none";
  };

  const showVideo = () => {
    poster.style.display = "none";
    video.style.display = "block";
  };

  const sources = Array.from(video.querySelectorAll("source"));
  const mobileSource = sources[0];
  const desktopSource = sources[1];
  const narrowViewport = window.matchMedia
    ? window.matchMedia("(max-width: 640px)")
    : { matches: true };

  if (mobileSource && desktopSource && !narrowViewport.matches) {
    mobileSource.remove();
    sources.shift();
    // El navegador ya pudo haber elegido el video móvil antes de este script.
    video.load();
  }
  const motionPreference = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

  const applyMotionPreference = () => {
    if (motionPreference.matches) {
      video.pause();
      video.removeAttribute("autoplay");
      showPoster();
    } else {
      video.muted = true;
      video.play().catch(showPoster);
    }
  };

  // Chromium bloquea algunos MP4 abiertos directamente desde file://.
  // En esa vista local, usa los mismos archivos publicados por el sitio.
  if (window.location.protocol === "file:") {
    sources.forEach((source) => {
      if (source.dataset.webSrc) source.src = source.dataset.webSrc;
    });
    video.load();
  }

  let failedSources = 0;
  sources.forEach((source) => {
    source.addEventListener("error", () => {
      failedSources += 1;
      if (failedSources === sources.length) showPoster();
    });
  });

  video.addEventListener("canplay", () => {
    if (motionPreference.matches) {
      showPoster();
    } else {
      showVideo();
    }
  });
  video.addEventListener("error", showPoster);

  if (typeof motionPreference.addEventListener === "function") {
    motionPreference.addEventListener("change", applyMotionPreference);
  } else if (typeof motionPreference.addListener === "function") {
    motionPreference.addListener(applyMotionPreference);
  }

  applyMotionPreference();
}

setupVideoFallback(".hero-video", ".hero-poster");
