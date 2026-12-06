(() => {
  const section = document.getElementById('lab');
  if (!section) return;

  const tabList = section.querySelector('.lab-tabs');
  const tabs = Array.from(tabList.querySelectorAll('button'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

  function activate(selectedIndex) {
    tabs.forEach((tab, index) => {
      const selected = index === selectedIndex;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[index].hidden = !selected;
    });
  }

  tabList.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    const visual = panel.querySelector('.lab-visual');
    const before = visual.querySelector('.lab-caption--before');
    const after = visual.querySelector('.lab-caption--after');
    const range = panel.querySelector('input[type="range"]');

    tab.setAttribute('role', 'tab');
    panel.setAttribute('role', 'tabpanel');
    panel.tabIndex = 0;
    panel.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => activate(index));

    function moveDivider() {
      const beforeShare = range.valueAsNumber;
      const afterShare = 100 - beforeShare;
      visual.style.setProperty('--lab-edge', beforeShare + '%');
      before.hidden = beforeShare < 35;
      after.hidden = afterShare < 35;
      range.setAttribute('aria-valuetext', `${before.textContent} ${beforeShare}% схемы, ${after.textContent} ${afterShare}% схемы`);
    }

    range.addEventListener('input', moveDivider);
    moveDivider();
    range.closest('.lab-range-wrap').hidden = false;
  });

  tabList.addEventListener('keydown', (event) => {
    const currentIndex = tabs.indexOf(event.target);
    if (currentIndex === -1) return;

    const destinations = {
      ArrowRight: (currentIndex + 1) % tabs.length,
      ArrowLeft: (currentIndex + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(destinations, event.key)) return;

    event.preventDefault();
    const nextIndex = destinations[event.key];
    activate(nextIndex);
    tabs[nextIndex].focus();
  });

  activate(0);
  tabList.hidden = false;
})();
