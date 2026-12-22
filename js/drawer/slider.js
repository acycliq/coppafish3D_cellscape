// A row of the drawer with a name, a slider and the value the slider is at.

// format(value) gives the text shown for a value, onInput(value) is called as
// the slider moves, hint is shown when the pointer rests on the row
export function makeSlider({name, min, max, step, value, format, onInput, hint}) {
    const row = document.createElement('label');
    row.className = 'slider';
    row.title = hint;
    row.innerHTML = `
        <span>${name}</span>
        <input type="range" min="${min}" max="${max}" step="${step}" value="${value}">
        <span class="value">${format(value)}</span>`;
    row.querySelector('input').addEventListener('input', (event) => {
        const now = Number(event.target.value);
        row.querySelector('.value').textContent = format(now);
        onInput(now);
    });
    return row;
}
