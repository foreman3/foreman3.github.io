(() => {
  const isDesktop = window.matchMedia('(pointer: fine)').matches;
  if (!isDesktop) return;

  const flyout = document.getElementById('flyout-nav');
  const panel = document.getElementById('flyout-panel');
  const toggle = flyout?.querySelector('.flyout-toggle');

  if (!flyout || !panel || !toggle) return;

  // Hover previews the menu. A click keeps it open until explicitly closed.
  let pinned = false;
  const setOpen = (open, pin = false) => {
    pinned = pin;
    flyout.classList.toggle('is-open', open);
    panel.inert = !open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.setAttribute('aria-controls', panel.id);
  setOpen(false);
  flyout.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !pinned) setOpen(true);
  });
  flyout.addEventListener('pointerleave', () => {
    if (!pinned && !panel.contains(document.activeElement)) setOpen(false);
  });
  toggle.addEventListener('click', event => {
    event.stopPropagation();
    setOpen(!pinned, !pinned);
  });
  flyout.addEventListener('focusout', event => {
    if (event.relatedTarget && !flyout.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('click', event => {
    if (!flyout.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && flyout.classList.contains('is-open')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (panel.contains(document.activeElement)) toggle.focus();
      setOpen(false);
    }
  }, true);

  fetch('../sidebar.html')
    .then(response => {
      if (!response.ok) throw Error('Arcade menu unavailable');
      return response.text();
    })
    .then((html) => {
      panel.innerHTML = html;
      flyout.classList.add('is-ready');
      flyout.setAttribute('aria-hidden', 'false');
    })
    .catch(() => {
      flyout.classList.remove('is-ready');
    });
})();

// Mobile browsers only allow fullscreen entry during a user gesture. Loading the
// shared helper here gives every flyout-enabled game the same first-tap behavior.
  import('./mobile-fullscreen.js?v=15').catch(() => {});
