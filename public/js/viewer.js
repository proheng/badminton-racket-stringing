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
    stopPlayback();
    verticalProgress.value = horizontalProgress.value = 100;
    pendingLoad?.abort();
    const controller = new AbortController();
    pendingLoad = controller;
    const option = pattern.selectedOptions[0];
    if (!option) {
        step.textContent = "";
        currentPattern = undefined;
        progress.disabled = layers.disabled = notesSection.hidden = true;
        diagram.replaceChildren();
        status.textContent = "No matches. Change your search or hole count.";
        return;
    }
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
        buildSteps();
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

const search = document.querySelector('#search');
const holes = document.querySelector('#holes');
const families = {
    SZ: 'SZ', YY: 'Yonex', ZZ: 'ZZ', LN: 'Li-Ning', VT: 'Victor',
    HBB: 'Haribito Basic', HBP_V1: 'Haribito Pro 21', HBP_V2: 'Haribito Pro 22',
};
const variants = ['72', '76_V1', '76_V2', '80'];

function filterPatterns() {
    const previous = pattern.value || 'SZ_76_V1';
    const terms = search.value.toLowerCase().trim().split(/\s+/);
    pattern.replaceChildren();
    for (const [code, name] of Object.entries(families)) {
        for (const variant of variants) {
            const [count, version] = variant.split('_');
            if (holes.value && count !== holes.value) continue;
            const id = code + '_' + variant;
            const title = name + ' · ' + count + ' holes' + (version ? ' · ' + version : '');
            const keywords = (title + ' ' + id).toLowerCase();
            if (!terms.every(term => keywords.includes(term))) continue;
            const option = new Option(title, id, false, id === previous);
            option.toggleAttribute('data-short-long', !['YY', 'ZZ'].includes(code));
            pattern.add(option);
        }
    }
    pattern.disabled = !pattern.length;
    document.querySelector('#count').textContent = 'Stringing pattern (' + pattern.length + ')';
    if (!currentPattern || previous !== pattern.value) loadPattern();
}

const play = document.querySelector('#play');
const back = document.querySelector('#back');
const next = document.querySelector('#next');
const step = document.querySelector('#step');
let timer;
let steps = [];
let position = 0;

// The original SVGs use absolute coordinates. Long straight segments cross
// the string bed. Measure their ends along the actual curved path.
function spans({path, length}, reverse) {
    const data = path.getAttribute('d');
    const probe = path.cloneNode(false);
    const ends = [];
    let x = 0, y = 0;
    for (const match of data.matchAll(/([MLHVC])([^MLHVC]*)/g)) {
        const [segment, command, args] = match;
        const values = args.trim().split(/[ ,\s]+/).map(Number);
        const nx = command === 'V' ? x : values.at(command === 'H' ? -1 : -2);
        const ny = command === 'H' ? y : values.at(-1);
        if ('LHV'.includes(command) && Math.hypot(nx - x, ny - y) > 600) {
            const end = match.index + (reverse ? 0 : segment.length);
            probe.setAttribute('d', data.slice(0, end));
            const fraction = probe.getTotalLength() / length;
            ends.push(100 * (reverse ? 1 - fraction : fraction));
        }
        x = nx;
        y = ny;
    }
    if (reverse) ends.reverse();
    if (!ends.length || ends.at(-1) < 99.99) ends.push(100);
    else ends[ends.length - 1] = 100;
    return ends;
}

function buildSteps() {
    const {verticalPaths, horizontalPath, horizontalDirection} = currentPattern;
    steps = [[0, 0]];
    for (const end of spans(verticalPaths[0], false)) steps.push([end, 0]);
    for (const end of spans(horizontalPath, horizontalDirection < 0)) steps.push([100, end]);
    position = steps.length - 1;
    describe();
}

function describe() {
    back.disabled = position === 0;
    next.disabled = position === steps.length - 1;
    const label = steps[position][1] ? '#horizontal-layer-label' : '#vertical-layer-label';
    step.textContent = 'Step ' + position + ' of ' + (steps.length - 1) + ' · ' +
        (next.disabled ? 'Complete' : document.querySelector(label).textContent);
}

function stopPlayback() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = 'Play';
}

function seek(index) {
    position = index;
    [verticalProgress.value, horizontalProgress.value] = steps[index];
    showVertical.checked = showHorizontal.checked = true;
    describe();
    updateDiagram();
    if (next.disabled) stopPlayback();
}

for (const [button, delta] of [[back, -1], [next, 1], [document.querySelector('#reset'), 0]]) {
    button.onclick = () => {
        stopPlayback();
        seek(delta ? position + delta : 0);
    };
}
play.onclick = () => {
    if (timer) return stopPlayback();
    if (next.disabled) seek(0);
    play.textContent = 'Pause';
    timer = setInterval(() => seek(position + 1), 1100);
};
progress.oninput = () => {
    stopPlayback();
    position = steps.findLastIndex(([v, h]) =>
        v <= verticalProgress.valueAsNumber && h <= horizontalProgress.valueAsNumber);
    describe();
    step.textContent = 'Manual · ' + Math.round(verticalProgress.value) + '% / ' +
        Math.round(horizontalProgress.value) + '%';
    updateDiagram();
};
layers.onchange = () => {
    stopPlayback();
    updateDiagram();
};
pattern.onchange = loadPattern;
search.oninput = holes.onchange = filterPatterns;
filterPatterns();
