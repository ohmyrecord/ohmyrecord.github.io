'use strict';
(() => {
  const section = document.querySelector('#process');
  const stage = section.querySelector('.walk-stage');
  const tabs = [...stage.querySelectorAll('[role=tab]')];
  const panels = [...stage.querySelectorAll('[role=tabpanel]')];
  const photos = [...stage.querySelectorAll('.walk-photo')];
  let active = 0;
  let scheduled = false;
  function show(index) {
    if (index === active) return;
    const focusInTabs = tabs.includes(document.activeElement);
    active = index;
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
      photos[i].classList.toggle('current', selected);
    });
    if (focusInTabs) tabs[index].focus({preventScroll: true});
  }
  function range() { return Math.max(1, section.offsetHeight - stage.offsetHeight); }
  function sync() {
    scheduled = false;
    const progress = -section.getBoundingClientRect().top / range();
    show(Math.min(2, Math.max(0, Math.floor(progress * tabs.length))));
  }
  function jump(index) {
    const top = window.scrollY + section.getBoundingClientRect().top;
    window.scrollTo({top: top + range() * (index + .5) / tabs.length, behavior: 'instant'});
    show(index);
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => jump(index));
    tab.addEventListener('keydown', event => {
      const destinations = {ArrowRight: (index + 1) % 3, ArrowLeft: (index + 2) % 3, Home: 0, End: 2};
      if (!(event.key in destinations)) return;
      event.preventDefault();
      jump(destinations[event.key]);
      tabs[destinations[event.key]].focus({preventScroll: true});
    });
  });
  addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(sync); }
  }, {passive: true});
  addEventListener('resize', sync);
  sync();
})();
