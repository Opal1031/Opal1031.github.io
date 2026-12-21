const sections = [...document.querySelectorAll('[data-section]')];
const navItems = [...document.querySelectorAll('[data-nav]')];
const progress = document.querySelector('[data-progress]');

function updateTimeline() {
  const viewportPoint = window.scrollY + window.innerHeight * 0.42;
  let activeId = sections[0].dataset.section;
  sections.forEach((section) => {
    if (section.offsetTop <= viewportPoint) activeId = section.dataset.section;
  });
  const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  if (atPageEnd) activeId = sections.at(-1).dataset.section;
  navItems.forEach((item) => {
    const isActive = item.dataset.nav === activeId;
    item.classList.toggle('active', isActive);
    if (isActive) item.setAttribute('aria-current', 'location');
    else item.removeAttribute('aria-current');
  });

  const start = sections[0].offsetTop;
  const end = sections.at(-1).offsetTop + sections.at(-1).offsetHeight - window.innerHeight;
  const percent = Math.max(0, Math.min(1, (window.scrollY - start) / Math.max(1, end - start)));
  progress.style.height = `${percent * 100}%`;
}

async function copyContact(value) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Fall back when clipboard access is unavailable in the current browser context.
    }
  }

  const field = document.createElement('textarea');
  field.value = value;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.append(field);
  field.select();
  const copied = document.execCommand('copy');
  field.remove();
  if (!copied) throw new Error('Clipboard copy failed');
}

document.querySelectorAll('[data-copy]').forEach((button) => {
  const label = button.querySelector('small');
  const originalLabel = label.textContent;
  let resetTimer;
  button.addEventListener('click', async () => {
    try {
      await copyContact(button.dataset.copy);
      label.textContent = 'Copied';
    } catch {
      label.textContent = 'Failed';
    }
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => { label.textContent = originalLabel; }, 1800);
  });
});

window.addEventListener('scroll', updateTimeline, { passive: true });
window.addEventListener('resize', updateTimeline);
updateTimeline();
