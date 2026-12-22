try {
  var theme = localStorage.getItem('theme') === 'light' ? 'light' : 'dark'
  var lang = localStorage.getItem('lang') === 'so' ? 'so' : 'en'
  document.documentElement.dataset.theme = theme
  document.documentElement.lang = lang
  document.documentElement.style.colorScheme = theme
} catch (error) {}
