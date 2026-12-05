const params = new URLSearchParams(window.location.search);
const status = document.getElementById('submissionStatus');
const details = document.getElementById('submissionDetails');

const fields = [
    ['Name', params.get('name')],
    ['Email', params.get('email')],
    ['Topic', params.get('topic')],
    ['Message', params.get('message')]
];

const missing = fields.filter(([, value]) => !value?.trim());

if (missing.length) {
    status.textContent = 'No complete form submission was found.';
} else {
    status.textContent = 'Your submitted information is shown below.';

    for (const [label, value] of fields) {
        const item = document.createElement('div');
        item.className = 'submission-details__item';

        const term = document.createElement('dt');
        term.textContent = label;

        const description = document.createElement('dd');
        description.textContent = value;

        item.append(term, description);
        details.append(item);
    }
}
