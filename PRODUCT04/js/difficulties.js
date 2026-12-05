(() => {
  const buttons = [...document.querySelectorAll('.difficulty')];
  function reveal(active) {
    for (const button of buttons) {
      const open = button === active;
      button.setAttribute('aria-expanded', String(open));
      button.querySelector('.difficulty-copy').setAttribute('aria-hidden', String(!open));
    }
  }
  for (const button of buttons) {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') reveal(button);
    });
    button.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') reveal(null);
    });
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) reveal(button);
    });
    button.addEventListener('blur', () => reveal(null));
    button.addEventListener('click', event => {
      if (event.pointerType === 'mouse') reveal(button);
      else reveal(button.getAttribute('aria-expanded') === 'true' ? null : button);
    });
    button.addEventListener('keydown', event => {
      if (event.key === 'Escape') reveal(null);
    });
  }
})();
