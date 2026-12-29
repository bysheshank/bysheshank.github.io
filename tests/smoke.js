// Only added to a local copy served to a fresh, ephemeral browser in CI.
(() => {
  const issues = [];
  const record = issue => issues.push(issue);
  window.addEventListener('error', e => record(e.message || 'Script error'));
  window.addEventListener('unhandledrejection', () => record('Unhandled promise rejection'));
  document.addEventListener('securitypolicyviolation', e => record('Unexpected CSP block: ' + e.effectiveDirective));
  const find = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  function check(ok, name) { if (!ok) throw new Error(name); }
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  async function ready(fn, name) {
    for (let i=0; i<160; i++) {
      if (fn()) return;
      await pause(20);
    }
    throw new Error(name);
  }
  window.addEventListener('load', async () => {
    try {
      check(document.documentElement.scrollWidth <= innerWidth + 1, 'Horizontal overflow');
      check(!find('script[src*="googletagmanager.com"]'), 'Google loaded without consent');
      check(find('.hero-portrait').naturalWidth, 'Portrait failed');
      check(getComputedStyle(find('.certificate-link')).display === 'block', 'Certificate layout');
      for (const [i, sel] of ['#fact-title','.map-points','.milestone'].entries()) {
        find('.numbers [data-fact="'+i+'"]').click();
        check(find('#facts').open && find(sel), 'Fact dialog '+i);
        find('#facts .dismiss').click();
      }
      const cards = all('#projects .project');
      check(cards.length >= 12, 'Missing project cards');
      for (const card of cards) {
        card.click();
        check(find('#viewer').open, 'Project failed');
        await ready(() => find('#page').naturalWidth > 0, 'Artwork unavailable');
        find('#live').click();
        await ready(() => find('#dial') && !find('#dial').disabled, 'Live view ' + card.hash);
        check(find('.showpiece').children.length && find('.playbar label').textContent, 'Empty live view');
        find('#live').click();
        find('#exit').click();
        await ready(() => !find('#viewer').open, 'Project close');
      }
      find('.world-link').click();
      const walls = all('#room-progress button');
      check(find('#world').open && walls.length >= 11, 'Missing gallery pieces');
      find('#room-next').click();
      check(walls[1].getAttribute('aria-current') === 'true', 'Gallery navigation');
      find('#world .dismiss').click();
      for (const button of all('.bench-options button')) {
        button.click();
        check(button.getAttribute('aria-pressed') === 'true' && !document.getElementById(button.getAttribute('aria-controls')).hidden, 'Desk controls');
      }
      check(find('a[href^="https://wa.me/"]') && find('a[href^="https://www.linkedin.com/in/"]'), 'Contact links');
      await pause(220);
    } catch (e) { record(String(e.message).slice(0,160)); }
    const result = document.createElement('output');
    result.id = 'portfolio-test-result';
    result.textContent = issues.length ? issues.slice(0,4).join(' | ') : 'PASS';
    document.body.append(result);
  }, {once:true});
})();
