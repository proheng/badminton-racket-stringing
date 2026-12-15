const pattern = document.querySelector('#pattern');
const diagram = document.querySelector('#diagram');
const status = document.querySelector('#status');
const notes = document.querySelector('#notes');
const notesSection = document.querySelector('#pattern-notes');
const progress = document.querySelector('#progress');
const layers = document.querySelector('#layers');
const verticalProgress = document.querySelector('#vertical-progress');
const horizontalProgress = document.querySelector('#horizontal-progress');
const showVertical = document.querySelector('#show-vertical');
const showHorizontal = document.querySelector('#show-horizontal');
const showLabels = document.querySelector('#show-labels');
const showArrows = document.querySelector('#show-arrows');

let pendingLoad;
let currentPattern;

function measurePath(path) {
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length} ${length}`;
    return { path, length };
}

function drawPath({ path, length }, progress, visible, direction) {
    // Hide the full stroke at 0%, then reveal it from the pattern's starting end.
    path.style.strokeDashoffset = direction * length * (1 - progress / 100);
    path.style.display = visible ? '' : 'none';
}

function updateDiagram() {
    if (!currentPattern) return;

    for (const path of currentPattern.verticalPaths) {
        drawPath(path, verticalProgress.valueAsNumber, showVertical.checked, 1);
    }
    drawPath(currentPattern.horizontalPath, horizontalProgress.valueAsNumber,
        showHorizontal.checked, currentPattern.horizontalDirection);
    currentPattern.labels.style.display = showLabels.checked ? '' : 'none';
    currentPattern.arrows.style.display = showArrows.checked ? '' : 'none';
}

async function loadPattern() {
    pendingLoad?.abort();
    const controller = new AbortController();
    pendingLoad = controller;
    const option = pattern.selectedOptions[0];
    const shortLong = option.hasAttribute('data-short-long');
    document.querySelector('#vertical-label').textContent = shortLong ? 'Short-side progress' : 'Mains progress';
    document.querySelector('#horizontal-label').textContent = shortLong ? 'Long-side progress' : 'Crosses progress';
    document.querySelector('#vertical-layer-label').textContent = shortLong ? 'Short-side path' : 'Mains';
    document.querySelector('#horizontal-layer-label').textContent = shortLong ? 'Long-side path' : 'Crosses';

    currentPattern = undefined;
    progress.disabled = true;
    layers.disabled = true;
    diagram.replaceChildren();
    notesSection.hidden = true;
    status.textContent = 'Loading pattern…';

    try {
        const response = await fetch(`./${option.value}.html`, {
            cache: 'no-cache',
            signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const html = await response.text();
        if (controller.signal.aborted) return;

        // Reuse the original markup without loading its page script or styles.
        const source = new DOMParser().parseFromString(html, 'text/html');
        const svg = source.querySelector('.svg-content > svg');
        const frame = svg.querySelector('#racketframe');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', `${option.textContent} stringing diagram`);
        diagram.replaceChildren(svg);

        const verticalPaths = [measurePath(frame.querySelector('#vLeftLine'))];
        if (frame.getAttribute('value') === '2') {
            verticalPaths.push(measurePath(frame.querySelector('#vRightLine')));
        }
        currentPattern = {
            verticalPaths,
            horizontalPath: measurePath(frame.querySelector('#hLine')),
            horizontalDirection: frame.hasAttribute('direction') ? -1 : 1,
            labels: svg.querySelector('#LableLayer'),
            arrows: svg.querySelector('#ArrowLayer'),
        };
        updateDiagram();

        const originalNotes = source.querySelector('#comment');
        notes.textContent = originalNotes.textContent.trim();
        notesSection.hidden = false;
        progress.disabled = false;
        layers.disabled = false;
        status.textContent = `${option.textContent} loaded.`;
    } catch (error) {
        if (controller.signal.aborted) return;
        currentPattern = undefined;
        diagram.replaceChildren();
        status.textContent = 'Could not load this pattern. Reload the page or choose another pattern.';
        console.error('Could not load stringing pattern:', error);
    }
}

pattern.addEventListener('change', loadPattern);
progress.addEventListener('input', updateDiagram);
layers.addEventListener('change', updateDiagram);
loadPattern();
