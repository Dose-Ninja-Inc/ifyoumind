// Keep static public-page footers current without changing their accessible text or layout.
for (const year of document.querySelectorAll('[data-copyright-year]')) {
  year.textContent = String(new Date().getFullYear());
}
