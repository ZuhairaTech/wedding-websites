const carousel = document.querySelector('.carousel');
const controls = document.querySelector('.carousel-controls');
const slides = Array.from(carousel.children);
const previous = controls.querySelector('[data-step="-1"]');
const next = controls.querySelector('[data-step="1"]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (slides.length > 1) {
  let selected = 0;
  controls.hidden = false;

  function positionOf(slide) {
    return slide.offsetLeft - slides[0].offsetLeft;
  }

  function updateControls() {
    selected = slides.reduce((nearest, slide, index) =>
      Math.abs(positionOf(slide) - carousel.scrollLeft) <
      Math.abs(positionOf(slides[nearest]) - carousel.scrollLeft) ? index : nearest, 0);
    slides.forEach((slide, index) => {
      slide.classList.toggle('is-active', index === selected);
    });
      previous.disabled = carousel.scrollLeft < 2;
    next.disabled = carousel.scrollLeft >= carousel.scrollWidth - carousel.clientWidth - 2;
  }

  function goTo(index) {
    const target = Math.max(0, Math.min(slides.length - 1, index));
    carousel.scrollTo({ left: positionOf(slides[target]), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  previous.addEventListener('click', () => goTo(selected - 1));
  next.addEventListener('click', () => goTo(selected + 1));
  carousel.addEventListener('scroll', updateControls, { passive: true });
  window.addEventListener('resize', updateControls);
  carousel.addEventListener('keydown', event => {
    const targets = { ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: slides.length - 1 };
    if (event.target !== carousel || !Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    goTo(targets[event.key]);
  });
  updateControls();
}
