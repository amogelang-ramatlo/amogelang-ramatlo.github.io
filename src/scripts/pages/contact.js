/**
 * Contact page — serverless Web3Forms submission with accessible live status feedback.
 */

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('submit-btn');
  const btnText = document.getElementById('btn-text');

  const showStatus = (message, variant) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = `form-status form-status--${variant}`;
    statusEl.hidden = false;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    submitBtn.disabled = true;
    btnText.textContent = 'Sending…';
    if (statusEl) statusEl.hidden = true;

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: new FormData(form),
      });
      const result = await response.json();

      if (response.ok) {
        showStatus("Message sent! I'll get back to you soon.", 'success');
        form.reset();
      } else {
        showStatus(result.message || 'Something went wrong. Please try again.', 'error');
      }
    } catch {
      showStatus('Network error. Please check your connection and try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      btnText.textContent = 'Send Message';
    }
  });
}

document.addEventListener('DOMContentLoaded', initContactForm);
