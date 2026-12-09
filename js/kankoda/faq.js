// FAQ: a question opens and closes with its height animated, so the questions below slide instead of jumping, and
// the answer fades in and out. A click mid-way turns the animation around from where it is. The duration is
// `--duration-accordion` (variables.scss); with reduced motion, questions open and close at once.
document.querySelectorAll('.faq-item').forEach(details => {
  const summary = details.querySelector('.faq-item-title');
  const body = details.querySelector('.faq-item-body');
  if (!summary || !body) return;

  let heightAnim = null;
  let fadeAnim = null;
  let opening = false;

  const duration = () => {
    const value = getComputedStyle(details).getPropertyValue('--duration-accordion').trim();
    const number = parseFloat(value);
    if (isNaN(number)) return 300;
    return value.endsWith('ms') ? number : number * 1000;
  };

  const stop = () => {
    if (heightAnim) { heightAnim.onfinish = null; heightAnim.cancel(); }
    if (fadeAnim) fadeAnim.cancel();
    heightAnim = null;
    fadeAnim = null;
    details.style.overflow = '';
  };

  summary.addEventListener('click', e => {
    e.preventDefault();

    const open = heightAnim ? !opening : !details.open;
    const from = details.offsetHeight;
    stop();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      details.open = open;
      return;
    }

    // Measure both ends as laid out: a closed item can be taller than its title (the item's flex gap still counts).
    details.open = false;
    const closedHeight = details.offsetHeight;
    details.open = true;
    const to = open ? details.offsetHeight : closedHeight;
    const ms = duration();
    opening = open;

    details.style.overflow = 'hidden';
    heightAnim = details.animate(
      [{ height: `${from}px` }, { height: `${to}px` }],
      { duration: ms, easing: 'ease' }
    );
    fadeAnim = body.animate(
      open
        ? [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'translateY(0)' }]
        : [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-6px)' }],
      { duration: ms, easing: 'ease', fill: 'forwards' }
    );
    heightAnim.onfinish = () => {
      details.open = open;
      stop();
    };
  });
});
