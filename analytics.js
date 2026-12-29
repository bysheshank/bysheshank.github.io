// Set data-measurement-id on this script in index.html when a property is ready.
// No measurement ID = no tracking, storage, consent UI or Google connection.
(() => {
  const id = document.currentScript.dataset.measurementId;
  if (window.self !== window.top || !/^G-[A-Z0-9]{6,20}$/.test(id) || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const panel = document.querySelector('#metrics');
  const status = panel.querySelector('p');
  const key = 'bysheshank.metrics';
  let enabled = false, installed = false;
  function tag() { window.dataLayer.push(arguments); }
  function apply(value) {
    enabled = value === 'allow';
    panel.hidden = false;
    if (value) status.textContent = 'Google Analytics for visits, project views and link clicks is ' + (enabled ? 'on.' : 'off.');
    panel.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.opt === value)));
    window['ga-disable-' + id] = !enabled;
    if (!enabled || installed) return;
    installed = true;
    window.dataLayer = window.dataLayer || [];
    tag('js', new Date());
    // Only send the clean page path and referring origin in our configuration.
    let source = '';
    try { source = new URL(document.referrer).origin; } catch { /* Direct visit. */ }
    tag('config', id, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname, page_referrer: source,
      cookie_flags: 'SameSite=Lax;Secure'
    });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
    document.addEventListener('click', event => {
      if (!enabled) return;
      const project = event.target.closest('a[href^="#project/"]');
      if (project) tag('event', 'view_project', {project_id:project.hash.split('/')[1]});
      const link = event.target.closest("a[href]");
      if (!link) return;
      if (link.hostname === "wa.me") tag("event", "whatsapp_click");
      if (link.hostname === "www.linkedin.com") tag("event", "linkedin_click");
      if (link.pathname.endsWith("/Sheshank-Gourshetty-Resume.pdf")) tag("event", "resume_click");
    });
  }
  panel.addEventListener('click', event => {
    const value = event.target.dataset.opt;
    if (value !== 'allow' && value !== 'decline') return;
    try { localStorage.setItem(key, value); } catch {}
    apply(value);
  });
  let initial;
  try { initial = localStorage.getItem(key); } catch {}
  apply(initial);
})();
