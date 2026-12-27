// Runs before the first paint, so a theme chosen here never flashes the system's. A file and not an inline script:
// the content-security policy allows only our own files. hooks.ts writes the key.
try {
  var theme = localStorage.getItem("atlas-theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch (e) {
  /* storage refused: follow the system */
}
