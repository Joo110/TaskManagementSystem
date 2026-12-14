(function () {
  var root = document.documentElement;
  var theme = 'system';
  var language = 'ar';
  try {
    theme = localStorage.getItem('cms.theme') || 'system';
    language = localStorage.getItem('cms.language') || 'ar';
  } catch (error) {
    theme = 'system';
  }
  var dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  if (language !== 'ar' && language !== 'en') language = 'ar';
  root.lang = language;
  root.dir = language === 'ar' ? 'rtl' : 'ltr';
})();
