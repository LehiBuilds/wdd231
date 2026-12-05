const toggle = document.getElementById('navigationToggle');
const navigation = document.getElementById('pageNavigation');
const icon = toggle?.querySelector('.icon');

if (toggle && navigation && icon) {
    function setNavigationOpen(isOpen) {
        navigation.classList.toggle('is-open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
        icon.textContent = isOpen ? 'close' : 'menu';
    }

    toggle.addEventListener('click', () => {
        setNavigationOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    navigation.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('a')) {
            setNavigationOpen(false);
        }
    });

    document.addEventListener('pointerdown', (event) => {
        if (!navigation.contains(event.target) && !toggle.contains(event.target)) {
            setNavigationOpen(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setNavigationOpen(false);
            toggle.focus();
        }
    });
}
