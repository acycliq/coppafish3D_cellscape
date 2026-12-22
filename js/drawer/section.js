// A section of the drawer: a box with a heading, and a body that a click on
// the heading folds away and brings back.

// Returns {section, body}: section goes into the drawer, body takes the content
export function makeSection(title) {
    const section = document.createElement('section');
    section.innerHTML = `
        <h3><button type="button" class="fold" aria-expanded="true"><span class="arrow">&#9660;</span>${title}</button></h3>
        <div class="body"></div>`;

    section.querySelector('.fold').addEventListener('click', (event) => {
        const folded = section.classList.toggle('folded');
        event.currentTarget.setAttribute('aria-expanded', !folded);
    });
    return {section, body: section.querySelector('.body')};
}
