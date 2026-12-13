(() => {
  if (!window.HTMLDialogElement) return;
  const viewer = document.createElement('dialog');
  viewer.className = 'diagram-viewer';
  viewer.setAttribute('aria-label', 'Enlarged diagram');
  viewer.innerHTML = `
    <form method="dialog">
      <button type="button">Fit to screen</button>
      <button autofocus>Close ×</button>
    </form>
    <div tabindex="0" role="region" aria-label="Scrollable diagram"><img alt=""></div>`;
  document.body.append(viewer);

  const viewport = viewer.querySelector('div');
  const preview = viewer.querySelector('img');
  const toggle = viewer.querySelector('button');
  function fit(active) {
    viewport.classList.toggle('fit', active);
    viewport.scrollTo(0, 0);
    toggle.textContent = active ? 'Enlarge' : 'Fit to screen';
  }
  toggle.onclick = () => fit(!viewport.classList.contains('fit'));
  viewer.onclick = event => {
    if (event.target === viewer) viewer.close();
  };

  for (const figure of document.querySelectorAll('.article-diagram')) {
    const image = figure.querySelector('img');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Enlarge +';
    button.setAttribute('aria-haspopup', 'dialog');
    figure.querySelector('figcaption').prepend(button);
    image.onclick = button.onclick = () => {
      preview.src = image.currentSrc || image.src;
      preview.alt = image.alt;
      viewer.showModal();
      fit(false);
    };
  }
})();
