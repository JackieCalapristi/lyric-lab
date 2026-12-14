// Hover and focus tooltips for any element with a data-tip attribute holding
// prebuilt HTML (made at build time from our own data). One tooltip per page.
export function attachTips(root: ParentNode = document) {
  let tip = document.querySelector<HTMLDivElement>('body > .tooltip[data-shared]');
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'tooltip';
    tip.dataset.shared = '';
    tip.hidden = true;
    document.body.appendChild(tip);
  }
  const t = tip;
  const show = (el: Element) => {
    t.innerHTML = (el as HTMLElement).dataset.tip ?? '';
    t.hidden = false;
    const r = el.getBoundingClientRect();
    const tw = t.offsetWidth;
    const th = t.offsetHeight;
    let left = r.right + 10;
    if (left + tw > window.innerWidth - 8) left = r.left - tw - 10;
    if (left < 8) left = Math.min(window.innerWidth - tw - 8, Math.max(8, r.left));
    let top = r.top + r.height / 2 - th / 2;
    if (left === r.left || (left > r.left && left < r.right)) top = r.bottom + 8; // no room beside: go below
    top = Math.max(8, Math.min(top, window.innerHeight - th - 8));
    t.style.left = `${left + window.scrollX}px`;
    t.style.top = `${top + window.scrollY}px`;
  };
  root.querySelectorAll('[data-tip]').forEach((el) => {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    el.addEventListener('mouseenter', () => show(el));
    el.addEventListener('focus', () => show(el));
    el.addEventListener('mouseleave', () => (t.hidden = true));
    el.addEventListener('blur', () => (t.hidden = true));
  });
}

export const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
