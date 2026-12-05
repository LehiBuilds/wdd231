// =============================================================================
// inspiration.js
// Selects an LDS scripture for the Home page.
// =============================================================================

// Bible passages from api.nephi.org, bundled because GitHub Pages cannot call its API cross-origin.
const SCRIPTURES = [
    {
        text: 'Trust in the Lord with all thine heart; and lean not unto thine own understanding.',
        reference: 'Proverbs 3:5'
    },
    {
        text: 'In all thy ways acknowledge him, and he shall direct thy paths.',
        reference: 'Proverbs 3:6'
    },
    {
        text: 'Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.',
        reference: 'Psalms 46:10'
    },
    {
        text: 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.',
        reference: 'Isaiah 41:10'
    },
    {
        text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.',
        reference: 'Matthew 11:28'
    },
    {
        text: 'Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.',
        reference: 'John 14:27'
    },
    {
        text: 'I can do all things through Christ which strengtheneth me.',
        reference: 'Philippians 4:13'
    },
    {
        text: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.',
        reference: 'Romans 8:28'
    },
    {
        text: 'And now abideth faith, hope, charity, these three; but the greatest of these is charity.',
        reference: '1 Corinthians 13:13'
    },
    {
        text: 'Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the Lord thy God is with thee whithersoever thou goest.',
        reference: 'Joshua 1:9'
    }
];

export function loadInspirationQuote(textElement, authorElement) {
    if (!textElement) return;

    const scripture = SCRIPTURES[Math.floor(Math.random() * SCRIPTURES.length)];
    textElement.textContent = scripture.text;

    if (authorElement) {
        authorElement.textContent = scripture.reference;
    }
}
