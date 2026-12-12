(() => {
  const carousel = document.querySelector("#categoryGrid");
  if (!carousel) return;

  const mobile = window.matchMedia("(max-width: 760px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let timer;
  let resumeTimer;

  function stop() {
    window.clearTimeout(timer);
    timer = undefined;
  }

  function advance() {
    const cards = [...carousel.querySelectorAll(":scope > .category-card")];
    if (cards.length < 2) return;

    const carouselLeft = carousel.getBoundingClientRect().left;
    const currentLeft = carousel.scrollLeft;
    const maxScroll = carousel.scrollWidth - carousel.clientWidth;
    if (maxScroll - currentLeft <= 12) {
      carousel.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }

    const positionOf = card =>
      currentLeft + card.getBoundingClientRect().left - carouselLeft;
    const nextCard = cards.find(card => positionOf(card) > currentLeft + 12);

    carousel.scrollTo({
      left: nextCard ? positionOf(nextCard) : 0,
      behavior: "smooth"
    });
  }

  function schedule() {
    stop();
    if (!mobile.matches || reducedMotion.matches || document.hidden) return;
    if (carousel.querySelectorAll(":scope > .category-card").length < 2) return;

    timer = window.setTimeout(() => {
      advance();
      schedule();
    }, 4200);
  }

  function pauseForInteraction() {
    stop();
    window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(schedule, 5000);
  }

  carousel.addEventListener("pointerdown", pauseForInteraction);
  carousel.addEventListener("pointerenter", stop);
  carousel.addEventListener("pointerleave", schedule);
  carousel.addEventListener("focusin", stop);
  carousel.addEventListener("focusout", event => {
    if (!carousel.contains(event.relatedTarget)) schedule();
  });
  document.addEventListener("visibilitychange", schedule);
  mobile.addEventListener("change", schedule);
  reducedMotion.addEventListener("change", schedule);

  new MutationObserver(schedule).observe(carousel, { childList: true });
  schedule();
})();
