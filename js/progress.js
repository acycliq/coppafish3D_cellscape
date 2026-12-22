// The screen shown while the cells file loads: a ring that fills up, with the
// number of cells and megabytes received so far.

const screen = document.getElementById('loadingScreen');
const ring = screen.querySelector('.ring .done');
const percent = screen.querySelector('.percent');
const status = screen.querySelector('.status');
const size = screen.querySelector('.size');
const wait = screen.querySelector('.wait');

// The ring is a circle drawn as one dash as long as its circumference. The
// dash is shifted along the circle by the part that is still to come.
const CIRCUMFERENCE = 2 * Math.PI * ring.r.baseVal.value;
ring.style.strokeDasharray = CIRCUMFERENCE;
setRing(0);

// fraction: the part of the file that has arrived, from 0 to 1
export function showProgress({cells, bytes, fraction}) {
    status.textContent = `Loaded: ${cells.toLocaleString('en')} cells`;
    size.textContent = `${(bytes / (1024 * 1024)).toFixed()} MB`;
    setRing(fraction);
    // The file is in; what is left is putting the cells into the scene
    wait.hidden = fraction <= 0.99;
}

// The screen fades out (the transition is in the stylesheet)
export function hideProgress() {
    screen.classList.add('done');
}

export function showError(message) {
    status.textContent = message;
    size.textContent = '';
    wait.hidden = true;
}

function setRing(fraction) {
    const part = Math.max(0, Math.min(1, fraction));
    ring.style.strokeDashoffset = CIRCUMFERENCE * (1 - part);
    percent.textContent = Math.round(100 * part);
}
