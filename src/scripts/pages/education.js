/**
 * Education page — interactive native <dialog> controller for redacted certificate previews.
 * (Degrees, certifications, and affiliations markup is pre-rendered at build time from education.json.)
 */

function initCertificateDialog() {
  const dialog = document.getElementById('cert-modal');
  const titleEl = document.getElementById('cert-modal-title');
  const imgEl = document.getElementById('cert-modal-image');
  if (!dialog || !titleEl || !imgEl) return;

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-cert-trigger]');
    if (!trigger) return;

    titleEl.textContent = trigger.dataset.certTitle || 'Certificate Preview';
    imgEl.src = trigger.dataset.certImg || '';
    imgEl.alt = `${titleEl.textContent} (redacted)`;
    dialog.showModal();
  });

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });

  // Progressive enhancement fallback for light-dismiss when `closedby="any"` is unsupported (Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

document.addEventListener('DOMContentLoaded', initCertificateDialog);
