// The bar at the top of the scene that takes a cell number and goes to the
// cell (findCell.js). Ctrl+F, or Cmd+F on a Mac, and the magnifier of the
// drawer's rail open it and close it. The page has no text for the browser's
// own search, so the shortcut is free. Enter goes to the cell, Esc or a click
// elsewhere closes the bar.

import {goToCell} from './findCell.js';

const bar = document.getElementById('cellSearch');
const input = bar.querySelector('input');
const message = bar.querySelector('.message');

export function initCellSearch() {
    document.getElementById('drawerSearch').addEventListener('click', toggle);
    window.addEventListener('keydown', (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
            event.preventDefault();
            toggle();
        }
    });

    input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            search();
        } else if (event.key === 'Escape') {
            // Esc also releases a pinned cell (hover.js). Here it only closes the bar.
            event.stopPropagation();
            close();
        }
    });
    input.addEventListener('input', clearRefusal);
    // A click elsewhere takes the cursor out of the box. The magnifier is left
    // out, or its click would find the bar closed and open it again.
    input.addEventListener('blur', (event) => {
        if (!event.relatedTarget || event.relatedTarget.id !== 'drawerSearch') close();
    });
}

function toggle() {
    if (bar.hidden) open(); else close();
}

function open() {
    bar.hidden = false;
    input.value = '';
    clearRefusal();
    input.focus();
}

function close() {
    bar.hidden = true;
}

function search() {
    const text = input.value.trim();
    if (!text) return;
    const refusal = /^\d+$/.test(text) ? goToCell(Number(text)) : 'A cell number is a whole number.';
    if (!refusal) {
        close();
        return;
    }
    // The bar shakes and says why
    message.textContent = refusal;
    bar.classList.remove('refused');
    void bar.offsetWidth;   // lets the shake start again if it was already running
    bar.classList.add('refused');
    input.select();
}

function clearRefusal() {
    message.textContent = '';
    bar.classList.remove('refused');
}
