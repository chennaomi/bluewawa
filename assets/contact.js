// Contact form — open user's email client with a prefilled message + webmail fallback
(function() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const TO = 'hello@bluewawa.media';
  const WA_BASE = 'https://wa.me/8618611314374';
  const topic = document.getElementById('contact-topic');
  const topicHelp = document.getElementById('contact-topic-help');
  const fallback = document.getElementById('contact-fallback');
  const fallbackDraft = document.getElementById('contact-fallback-draft');
  const fallbackWa = document.getElementById('contact-fallback-wa');
  const fallbackStatus = document.getElementById('contact-fallback-status');
  const copyBtn = fallback?.querySelector('[data-copy-draft]');

  const requestedTopic = new URLSearchParams(window.location.search).get('topic');
  // Match a built-in option; never display arbitrary query-string text.
  if ([...topic.options].some(option => option.value && option.value === requestedTopic)) {
    topic.value = requestedTopic;
  }
  const updateHint = () => {
    topicHelp.textContent = topic.selectedOptions[0]?.dataset.prompt || 'Choose a topic, or describe your plans below.';
  };
  topic.addEventListener('change', updateHint);
  form.addEventListener('reset', () => {
    if (fallback) fallback.hidden = true;
    queueMicrotask(updateHint);
  });
  updateHint();

  if (copyBtn && fallbackDraft && fallbackStatus) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(fallbackDraft.value);
        fallbackStatus.textContent = `Copied recipient (${TO}), subject and message. Paste into your email app or webmail to send.`;
      } catch {
        fallbackDraft.focus();
        fallbackDraft.select();
        fallbackStatus.textContent = 'Automatic copying is unavailable here. The full draft is selected below so you can copy it manually.';
      }
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const get = (k) => (data.get(k) || '').toString().trim();
    const name = get('name');
    const company = get('company');
    const email = get('email');
    const country = get('country');
    const message = get('message');
    const selectedTopic = [...topic.options].find(option => option.value && option.value === get('topic'));
    const topicLabel = selectedTopic?.textContent.trim() || '';
    const relatedPath = selectedTopic ? (selectedTopic.dataset?.path || `/insights/${encodeURIComponent(selectedTopic.value)}/`) : '';
    const relatedUrl = relatedPath ? `https://www.bluewawa.media${relatedPath}` : '';
    const relatedHeading = relatedPath.startsWith('/insights/') ? 'Related guide' : 'Related page';

    const subject = `New China-readiness inquiry${topicLabel ? ' — ' + topicLabel : ''} — ${name}${company ? ' / ' + company : ''}`;
    const body =
`Hi Bluewawa team,

I'd like to book a free China-readiness call.

— Name: ${name}
— Company: ${company || '—'}
— Work email: ${email}
— Country / region: ${country || '—'}
— Topic: ${topicLabel || 'General enquiry'}${relatedUrl ? `\n— ${relatedHeading}: ${relatedUrl}` : ''}

What I'm trying to do in China:
${message || '(not specified)'}

Thanks!`;

    if (fallback && fallbackDraft) {
      fallbackDraft.value = `To: ${TO}\nSubject: ${subject}\n\n${body}`;
      if (fallbackWa) {
        fallbackWa.href = `${WA_BASE}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`;
      }
      if (fallbackStatus) fallbackStatus.textContent = '';
      fallback.hidden = false;
    }

    if (typeof window.umami?.track === 'function') {
      window.umami.track('contact-form-submit', { topic: selectedTopic?.value || 'general' });
    }

    const href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
  });
})();
