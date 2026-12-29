const frame = document.querySelector('iframe'), out = document.querySelector('output');
const widths = [320,360,390,430,768,1024,1440];
for (const size of widths) {
  const b = document.createElement('button');
  b.textContent = size+' px';
  b.onclick = () => run(size);
  document.querySelector('#widths').append(b);
}
for(const b of document.querySelectorAll('[data-id]')) b.onclick = () => {
  frame.contentDocument.getElementById(b.dataset.id).scrollIntoView({behavior:'instant'});
};
function run(size) {
  out.textContent = 'Loading…';
  frame.width = size;
  frame.height = size < 390 ? 740 : 844;
  frame.src = '../index.html?layout-check='+Date.now();
}
frame.onload = async () => {
  const doc = frame.contentDocument;
  if (!doc.querySelector('#desk')) return;
  await doc.fonts.ready;
  await new Promise(resolve => setTimeout(resolve, 1200));
  if (doc !== frame.contentDocument) return;
  const issues = [], w = doc.documentElement.clientWidth;
  if (doc.documentElement.scrollWidth > w) issues.push('Horizontal overflow');
  if (doc.querySelectorAll('#projects .project').length !== 12) issues.push('Project count');
  if (doc.querySelector('#desk').hidden) issues.push('Desk initialization');
  const desk = doc.querySelector(".bench-stage").getBoundingClientRect();
  for (const item of doc.querySelectorAll(".desk-item")) {
    const r = item.getBoundingClientRect();
    if (r.left < desk.left || r.right > desk.right || r.bottom > desk.bottom || r.top < desk.top) issues.push(item.getAttribute("aria-label")+" extends past desk");
  }
  for (const el of doc.querySelectorAll('h1,h2,.numbers,.hero-actions,.bench-options,.bench-controls,.reach')) {
    const r = el.getBoundingClientRect();
    if (r.width && (r.left < -1 || r.right > w+1 || el.scrollWidth > el.clientWidth+2)) issues.push('Overflow in '+(el.className||el.tagName));
  }
  for (const img of doc.querySelectorAll('img[src]')) if(img.complete && !img.naturalWidth) issues.push('Image: '+img.getAttribute('src'));
  const p = frame.contentWindow.performance;
  const nav = p.getEntriesByType('navigation')[0];
  const resources = p.getEntriesByType('resource');
  const bytes = resources.reduce((a,b)=>a+b.encodedBodySize,nav.encodedBodySize);
  const paint = p.getEntriesByName('first-contentful-paint')[0];
  out.textContent = [w+'px', issues.join(', ')||'Layout checks passed',resources.length+' resources',Math.round(bytes/1000)+' KB encoded', 'Load '+Math.round(nav.loadEventEnd)+' ms',paint?'First paint '+Math.round(paint.startTime)+' ms':''].filter(Boolean).join(' · ');
};
run(390);
