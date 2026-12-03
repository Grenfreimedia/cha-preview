const menuToggle = document.querySelector('#menu-toggle');
const mainNav = document.querySelector('#hauptnavigation');

if (menuToggle && mainNav) {
  const masthead = menuToggle.closest('.masthead');
  const compact = matchMedia('(max-width: 1080px)');

  function setMenuOpen(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    mainNav.hidden = compact.matches && !open;
  }

  function syncMenu() {
    menuToggle.hidden = !compact.matches;
    setMenuOpen(compact.matches && mainNav.contains(document.activeElement));
  }

  masthead.dataset.menuReady = '';
  syncMenu();
  compact.addEventListener('change', syncMenu);
  menuToggle.addEventListener('click', () => setMenuOpen(mainNav.hidden));
  mainNav.addEventListener('click', event => {
    if (compact.matches && event.target.closest('a')) setMenuOpen(false);
  });
  document.addEventListener('click', event => {
    if (compact.matches && !mainNav.hidden && !masthead.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && compact.matches && !mainNav.hidden) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
}

const form = document.querySelector('#preview-form');
const formStatus = document.querySelector('#form-status');

if (form) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    formStatus.textContent = 'Die Vormerkung ist in dieser Vorschau noch nicht möglich. Ihre Angaben wurden nicht gesendet.';
  });

  // Keep submission unavailable until the local preview handler is installed.
  form.querySelector('button').disabled = false;
}

const filmDialog = document.querySelector('#film-dialog');
if (typeof filmDialog?.showModal === 'function') {
  const filmPlayer = document.querySelector('#film-player');
  const filmTitle = document.querySelector('#film-title');
  const filmStatus = document.querySelector('#film-status');
  const filmDirect = document.querySelector('#film-direct');
  let activeLink;
  let playbackRequest = 0;

  document.querySelectorAll('a[data-film]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      activeLink = link;
      const request = ++playbackRequest;
      filmTitle.textContent = link.dataset.filmTitle;
      filmDirect.href = link.href;
      filmPlayer.poster = link.dataset.filmPoster;
      filmPlayer.src = link.href;
      filmStatus.textContent = 'Der Film wird geladen …';
      filmDialog.showModal();

      filmPlayer.play()?.catch(error => {
        if (request !== playbackRequest || error.name === 'AbortError') return;
        filmStatus.textContent = error.name === 'NotAllowedError'
          ? 'Starten Sie den Film über die Wiedergabetaste im Player.'
          : 'Der Film konnte hier nicht gestartet werden. Sie können ihn direkt öffnen.';
      });
    });
  });

  filmPlayer.addEventListener('playing', () => {
    filmStatus.textContent = '';
  });
  filmPlayer.addEventListener('stalled', () => {
    if (filmDialog.open) {
      filmStatus.textContent = 'Das Laden dauert etwas länger. Sie können den Film auch direkt öffnen.';
    }
  });
  filmPlayer.addEventListener('error', () => {
    if (filmDialog.open) {
      filmStatus.textContent = 'Der Film konnte hier nicht geladen werden. Sie können ihn direkt öffnen.';
    }
  });

  document.querySelector('#film-close').addEventListener('click', () => filmDialog.close());
  filmDialog.addEventListener('click', event => {
    if (event.target !== filmDialog) return;
    const rect = filmDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
      filmDialog.close();
    }
  });
  filmDialog.addEventListener('close', () => {
    playbackRequest += 1;
    filmPlayer.pause();
    filmPlayer.removeAttribute('src');
    filmPlayer.load();
    activeLink?.focus({ preventScroll: true });
    activeLink = undefined;
  });
}
