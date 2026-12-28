(() => {
  const intro = document.getElementById('axis-web-intro');
  if (!intro) return;
  const standalone = navigator.standalone || ['standalone','fullscreen','minimal-ui'].some(mode => matchMedia('(display-mode: '+mode+')').matches);
  if (standalone || window.AxisAndroid || window.AxisDesktop || window.__TAURI_INTERNALS__ || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    intro.remove();
    return;
  }
  try {
    const theme = JSON.parse(localStorage.getItem('axis.theme') || 'null');
    const colors = theme?.mode === 'dark' ? { bg:'#10151f', text:'#e7edf7', blue:'#82aaff' } : theme?.mode === 'custom' ? theme.palette : null;
    for (const [key, property] of [['bg','--intro-bg'],['text','--intro-text'],['blue','--intro-accent']]) {
      const value = colors?.[key];
      if (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)) intro.style.setProperty(property,value);
    }
  } catch {}
  const remove = () => intro.remove();
  intro.addEventListener('animationend', event => {
    if (event.target === intro) remove();
  });
  setTimeout(remove,2050);
})();
