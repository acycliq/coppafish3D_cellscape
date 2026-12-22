// The eye at the end of a row of the drawer: open for shown, struck through
// for hidden.

const OUTLINE = `
    <path d="M12 5c-7 0-11 7-11 7s4 7 11 7 11-7 11-7-4-7-11-7z" fill="none" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="12" cy="12" r="3" fill="currentColor"/>`;

export const EYE_OPEN = `<svg viewBox="0 0 24 24" aria-hidden="true">${OUTLINE}</svg>`;

export const EYE_CLOSED = `<svg viewBox="0 0 24 24" aria-hidden="true">${OUTLINE}
    <line x1="4" y1="4" x2="20" y2="20" stroke="currentColor" stroke-width="1.5"/></svg>`;
