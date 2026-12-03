const hamburger = document.querySelector('#menu-btn');
const navigation = document.querySelector('#primary-nav');

const setMenuOpen = (isOpen) => {
    hamburger.classList.toggle('show', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Menu');
    navigation.classList.toggle('show', isOpen);
};

hamburger.addEventListener('click', () => {
    setMenuOpen(hamburger.getAttribute('aria-expanded') !== 'true');
});

navigation.addEventListener('click', (event) => {
    if (event.target.closest('a')) {
        setMenuOpen(false);
    }
});