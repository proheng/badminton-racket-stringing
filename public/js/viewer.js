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

const defaultPattern = 'YY_76_V1';
const patternStorageKey = 'racket.pattern';
let lastPattern = defaultPattern;
try { lastPattern = localStorage.getItem(patternStorageKey) || defaultPattern; } catch { /* Storage is optional. */ }

let pendingLoad;
let currentPattern;
const guide = document.querySelector('#guide');
const showKnots = document.querySelector('#show-knots');
const light = document.querySelector('#light');
const knots = document.querySelector('#knots');

// As viewed on screen. First letter is top/bottom, second is left/right.
// Knots follow the order of the strings in the guide.
const bswFamilies = { SZ: 'SZ', ZZ: 'ZZ', HBB: 'HB_HBB', HBP_V1: 'HB_HBPv1', HBP_V2: 'HB_HBPv2' };
const bswDiagramBase = 'https://beststringer.com/wp-content/plugins/bsw-string-tool-title-heading-only-v1.3.12/assets/img/';
const tieOffs = {
    YY_68: 'BL8 BR8 BL6 TR5',
    YY_78: 'BL8 BR8 BL6 TL5',
    YY_80: 'BL8 BR8 BL6 TR5',
    YY_72: 'BL8 BR8 BR6 TR5',
    YY_76_V1: 'BL8 BR8 BL6 TR5', YY_76_V2: 'BL8 BR8 BL6 TR5',
    VT_70: 'TL11 TR11 TR5 BR6', VT_72: 'BL7 BR7 BR9 TL6',
    VT_76: 'BL6 BR6 BL9 TL5', VT_80: 'BL6 BR6 BR5 TR6', VT_88: 'BL8 BR8 BL13 TL6',
    VT_72_legacy: 'BL8 TR6', VT_76_V1: 'BL8 TL6', VT_76_V2: 'BL8 TL5', VT_80_legacy: 'BL6 TR6',
    LN_68: 'BR8 TR5', LN_72: 'BR8 TL6', LN_76: 'BR8 TR5', LN_76_V2: 'BR8 TR5', LN_80: 'BR6 TL6',
    SZ_68: 'TR5 BL6', SZ_72: 'BL8 TR6', SZ_76: 'BL8 TL6', SZ_80: 'BR6 TL6',
    ZZ_68: 'BL8 BR8 BR6 TR5', ZZ_72: 'BL8 BR8 BL7 TL6', ZZ_76: 'BL8 BR8 BL7 TR5', ZZ_80: 'BL6 BR6 BL5 TL6',
    HBB_68: 'TR5 BL6', HBB_72: 'BL8 TR6', HBB_76: 'BL8 TL6', HBB_80: 'BR6 TL6',
    HBP_V1_68: 'BR6 TL5', HBP_V1_72: 'BR8 TL6', HBP_V1_76: 'BR8 TR5', HBP_V1_80: 'BL6 TR6',
    HBP_V2_68: 'TR5 BR8', HBP_V2_72: 'TL6 BR8', HBP_V2_76: 'TL6 BR7', HBP_V2_80: 'TL6 BR6',
};

// Model codes follow the published diagrams. UK additions are listed separately.
const yonexPatterns = {
    YY_68: {
        diagram: '154, middle left',
        route: 'Astrox 99 · 22 mains · 21 crosses · Last cross at A6. Check the generation. 3AX99 uses 76 V2.',
        models: ['AX99-P, AX99-T, AX99-G, AX99-PL'],
    },
    YY_78: {
        diagram: '154, bottom left', ukPage: 144,
        route: 'Nanoflare 800 · 22 mains · 22 crosses · Last cross at A8. NF-800PL uses 76 V1.',
        models: ['NF-800P, NF-800T, NF-800G'],
    },
    YY_80: {
        diagram: '155, middle right', ukPage: 145,
        route: 'Astrox Nextage · 22 mains · 21 crosses · Last cross at A8',
        models: ['AXNT'],
    },
    YY_72: {
        diagram: '155, bottom right',
        route: '22 mains · 22 crosses · Last cross at A7',
        models: [
            'AX02A, AX02C, AX02F, AXE13',
            'NF-002A, NF002C, NF002F, NF-001A, NF-001C, NF-001F, NF-E13',
            'ISO-TR1, ISO-TR0, ISOL3', 'MP8LT, MP5LT, MP2, MP1, MP2JR', 'B7000MDM, B4000',
        ],
    },
    YY_76_V1: {
        diagram: '155, top right', ukPage: 145,
        route: '22 mains · 21 crosses · Last cross at A8',
        models: [
            'ARC7-PL, ARC2A, ARC2C, ARC2F',
            'AX100G, AX77-T, AX77-PL, AX22RX, AX22F, AX22LT',
            'AX7DG, AX3DGHF, AX3DGST, AX1DG, AX01A, AX01C, AX01F',
            'NF-1000Z, NF-1000T, NF-1000G, NF-1000P',
            'NF-800PL, 2NF-700P, 2NF-700T, 2NF-700G, 2NF700PL, NF-NT, NF-JR',
        ],
        ukExtra: 'AX100VAG',
    },
    YY_76_V2: {
        diagram: '154, top left', ukPage: 144,
        route: '22 mains · 21 crosses · Last cross at A7',
        models: [
            'ARC11-P, ARC11-T, ARC11-PL, ARC7-P, ARC7-T',
            'AX100ZZ, AX100T, 3AX88S-P, 3AX88S-T, 3AX88S-G',
            '3AX88D-P, 3AX88D-T, 3AX88D-G, 3AX88-PL, AX77-P, AX70',
            'NF-70, NF-555, DUO-ZS',
        ],
        ukExtra: 'AX100ZVA, AX100TVA, 3AX99-P, 3AX99-T, 3AX99-G, 3AX99-PL',
    },
};

function modelsFor(id) {
    const guide = yonexPatterns[id];
    if (!guide) return [];
    return [...guide.models, guide.ukExtra].filter(Boolean).flatMap(group => group.split(', '));
}

// Victor Europe, Stringing Patterns. Pages identify layouts, not racket models.
const victorGuide = {
    VT_70: '20 mains · 20 crosses. Start crosses at A5 and work down to B6.',
    VT_72: '22 mains · 23 crosses. Start at B8. Tie at B9 after two crosses. Finish at C6.',
    VT_76: '22 mains · 22 crosses. Start at D8. Tie at D9 after two crosses. Finish at C5.',
    VT_80: '22 mains · 22 crosses. Start crosses at B8. Tie the starting tail at B5. Finish at A6.',
    VT_88: '22 mains · 24 crosses. Start at D10. Tie the starting tail at D13 after three crosses. Finish at C6.',
};
const victorVariants = ['70', '72', '76', '80', '88', '72_legacy', '76_V1', '76_V2', '80_legacy'];

// Measured from the one-piece library drawings, not model specifications.
const liningRoutes = {
    LN_68: 'Bottom 9 → 12, top 12 → 10, bottom 10. Start crosses at bottom left 9.',
    LN_72: 'Bottom 9 → 12, top 11 → 10, bottom 10. Start crosses at bottom left 9.',
    LN_76: 'Bottom 9 → 12, top 15 → 13, bottom 10. Start crosses at bottom left 9.',
    LN_76_V2: 'Bottom 9 → 12, top 16 → 14, bottom 10. Start crosses at bottom left 9.',
    LN_80: 'Bottom 10 → 14, top 15 → 13, bottom 12. Start crosses at bottom left 8.',
};
const liningCrosses = { LN_68: 21, LN_72: 22, LN_76: 21, LN_76_V2: 21, LN_80: 22 };

function showReference(id, family) {
    const bswLink = document.querySelector('#bsw-diagram');
    bswLink.hidden = !bswFamilies[family];
    if (!bswLink.hidden) bswLink.href = bswDiagramBase + bswFamilies[family] + '_' + id.split('_').at(-1) + '.svg';
    const crosses = liningCrosses[id];
    document.querySelector("#lining-layout").hidden = !crosses;
    document.querySelector("#victor-layout").hidden = !id.startsWith('VT_');
    document.querySelector("#route").hidden = !yonexPatterns[id];
    const songDiagram = id === 'LN_76_V2';
    document.querySelector('#lining-guide').hidden = !crosses || songDiagram;
    document.querySelector('#lining-song').hidden = !songDiagram;
    const drawing = document.querySelector('#lining-diagram');
    drawing.hidden = !crosses;
    if (!drawing.hidden) {
        const count = id.split('_')[1];
        drawing.textContent = t('View the ' + count + '-hole reference diagram (SVG)', `查看 ${count} 孔参考图（SVG）`);
        drawing.href = bswDiagramBase + 'LN_' + count + '.svg';
    }
    if (crosses) {
        document.querySelector('#lining-layout').textContent =
            t('One piece · 22 mains · ' + crosses + ' crosses',
                `一段式 · 22 条竖线 · ${crosses} 条横线。`);
    }
    document.querySelector('#victor-guide').hidden = !id.startsWith('VT_');
    if (id.startsWith('VT_')) {
        document.querySelector('#victor-layout').textContent = victorGuide[id]
            ? t('Victor Europe · Two pieces · ' + victorGuide[id].split('.')[0],
                '胜利欧洲 · 两段式 · ' + victorGuide[id].split('.')[0].replace('mains','条竖线').replace('crosses','条横线') + '。')
            : t('Legacy one-piece pattern. The Victor Europe booklet shows a different two-piece route. Check your exact frame.', '旧版一段式穿线法。胜利欧洲手册采用不同的两段式走线，请核对拍框。');
    }
    const entry = yonexPatterns[id];
    document.querySelector('#yonex-guide').hidden = !entry;
    if (!entry) return;
    document.querySelector('#route').textContent = t(entry.route, entry.route.replace('mains','条竖线').replace('crosses','条横线')
        .replace('Last cross at ', '最后一条横线穿至 ')
        .replace('. Check the generation. 3AX99 uses 76 V2.', '。请核对代数，3AX99 使用 76 孔 V2。')
        .replace('. NF-800PL uses 76 V1.', '。NF-800PL 使用 76 孔 V1。'));
    const [page, location] = entry.diagram.split(', ');
    const corner = { 'middle left': '左中', 'middle right': '右中', 'top left': '左上',
        'top right': '右上', 'bottom left': '左下', 'bottom right': '右下' };
    document.querySelector('#yonex-pdf').textContent = t('PDF · p. ' + entry.diagram, `PDF 第 ${page} 页 · ${corner[location]}`);
    const uk = document.querySelector('#uk-reference');
    uk.hidden = !entry.ukPage;
    uk.querySelector('a').textContent = t('Yonex UK 2026 · p. ' + entry.ukPage + ' (PDF)', `尤尼克斯英国 2026 年版 · 第 ${entry.ukPage} 页（PDF）`);
    document.querySelector('#model-count').textContent = t('Models listed by Yonex (', '尤尼克斯列出的型号 (') + modelsFor(id).length + ')';
    const list = document.querySelector('#models');
    list.replaceChildren();
    for (const group of entry.models) {
        const item = document.createElement('li');
        item.textContent = group;
        list.append(item);
    }
    if (entry.ukExtra) {
        const extra = document.createElement('li');
        extra.textContent = t('Also in the UK 2026 guide — ', '英国 2026 年版另列出 ') + entry.ukExtra;
        list.append(extra);
    }
}

const reviews = {
    LN_68: 'independent', LN_72: 'independent', LN_76: 'independent', LN_76_V2: 'independent', LN_80: 'independent',
    VT_70: 'verified', VT_72: 'verified', VT_76: 'verified', VT_80: 'verified', VT_88: 'verified',
    YY_68: 'verified', YY_72: 'verified', YY_76_V1: 'verified',
    YY_76_V2: 'verified', YY_78: 'verified', YY_80: 'verified' };
// Text fallback for browsers that render the system select picker.
const reviewDots = { independent: '🟢', verified: '🟢', pending: '🟡', conflict: '🔴' };

// Keep route instructions separate from the source links and measurement guidance.
function renderNotes(id, source) {
    notes.replaceChildren();
    function step(text) {
        const item = document.createElement('li');
        item.textContent = text;
        notes.append(item);
    }
    const [family] = id.split('_');
    const original = source.textContent.trim();
    if (yonexPatterns[id]) {
        const [hint, route, cross] = yonexNotes[id].split('|');
        const lines = original.split('\n').map(line => line.trim().replace(/^\d+\. /, ''));
        const mains = lines.find(line => line.startsWith('Start'));
        const crosses = lines.find(line => /^(Knot at|Start the crosses)/.test(line));
        step(t('A marks the top of the frame and B marks the bottom.', 'A 为拍头，B 为拍底。'));
        const gap = lines.find(line => line.startsWith('This frame'));
        if (gap) step(t(gap, hint.split('。')[0] + '。'));
        if (!mains || !crosses) {
            step(original);
            return;
        }
        step(t(mains, '竖线从拍头中央开始。' + (hint.match(/竖线跳过[^。]+。/)?.[0] || '') +
            '两侧按 ' + route + ' 穿线，在 B8 收结。'));
        step(t(crosses.replace(' A means top and B means bottom.', ''), '横线在' + cross));
        if (id === 'YY_80') step(t('A13, A15 and B14 are shared holes.', 'A13、A15、B14 为共用孔。'));
        return;
    }
    if (victorGuide[id]) {
        const path = original.match(/A1 → [A-D0-9 →]+/)?.[0] || original;
        step(t('With the head up, A and B are top and bottom right. C and D are top and bottom left.', '拍头朝上，A 为右上，B 为右下，C 为左上，D 为左下。'));
        step(t('Start the mains at the top centre. Follow this route on the right and mirror it on the left.',
            '竖线从拍头中央开始。右侧按以下顺序穿线，左侧对称。'));
        step(path);
        step(t(victorGuide[id].replace(/^.*?crosses\. /, ''), victorCrossNotes[id]));
        if (['VT_72', 'VT_76', 'VT_88'].includes(id)) {
            step(t('The animation shows the anchor first. Wait until you have woven the indicated crosses before tying the starting knot.',
                '动画先显示起始结的位置。请穿完上述指定条数的横线后再打起始结。'));
        }
        return;
    }
    if (family === 'VT' || family === 'LN') {
        const gap = original.match(/with (\d+) cross-string/)?.[1];
        if (gap) step(t(`There are ${gap} cross-string holes between the outermost mains on each side.`,
            `两侧最外竖线之间各有 ${gap} 个横线孔。`));
        const [short, long] = [...knots.children].map(item => item.textContent);
        function tie(label) {
            step(t('Tie off the ' + label.toLowerCase().replace(' · ', ' side at ') + '.', label.replace(' · ', '在') + ' 号孔收结。'));
        }
        if (family === 'LN') {
            step(t('Start the mains at the top centre. Follow the outer route on both sides.',
                '竖线从拍头中央开始，两侧按相同顺序穿最外侧竖线。'));
            const [route, start] = liningRoutes[id].split('. ');
            const [path, cross] = liningRouteZh(id).split('。');
            step(t(route + '.', path + '。'));
            tie(short);
            step(t(start, cross + '。'));
            if (id === 'LN_68') step(t('Work up to top hole 6 before tying off.', '横线向上穿至拍头 6 号孔后收结。'));
        } else tie(short);
        tie(long);
        if (id === 'VT_76_V1') step(t('This drawing uses top left 6. Check the frame before using shared hole 5 instead.',
            '图中使用左上 6 号孔。若要改用 5 号共用孔，请先核对拍框。'));
        return;
    }
    const [first, other] = id.endsWith('_68') ? ['右', '左'] : ['左', '右'];
    const instructions = {
        SZ: `用${first}线穿一条下部横线后暂停。用${other}线穿上部横线。最后用${first}线完成最下方的横线。`,
        HBB: `先用${first}线穿下部横线并暂停。改用${other}线穿上部横线。再用${first}线完成下部横线。`,
        HBP: id.startsWith('HBP_V1') ? '右线穿至拍头附近后暂停。用左线穿下部横线。再用右线穿最外侧竖线和上部横线。' : '右线穿至拍头附近后暂停。用左线穿下部横线，再用右线穿右侧外竖线。用左线穿另一侧外竖线和上部横线。最后用右线完成最下方的横线。',
        ZZ: `先将中央竖线打结。另一段线从${first}下方起穿。在穿下部横线时绕穿外侧竖线，再完成上部横线。`,
    };
    const steps = t(original.split('Source:')[0].trim(), instructions[family]);
    steps.split(/(?<=\.)\s+|(?<=。)(?=.)/).forEach(step);
}

function reviewFor(id, family) {
    const state = reviews[id] ?? (bswFamilies[family] ? 'independent' : 'pending');
    const label = notesSection.querySelector('.key [data-state="' + state + '"]').textContent;
    return { state, label, dot: reviewDots[state] };
}

const racketInput = document.querySelector('#racket-mm');
const preparationRacketLengths = 14;

function scaledPathLength({ path }, scaleX, scaleY) {
    // Scale the diagram's absolute move, line and Bézier coordinates before measuring the path.
    // A translated or mirrored route has the same length, so only d needs to be copied.
    const scaled = document.createElementNS(path.namespaceURI, 'path');
    const data = path.getAttribute('d').replace(/([MLHVC])([^MLHVC]*)/g, (_, command, coordinates) => {
        let index = 0;
        return command + coordinates.replace(/[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi, number => {
            const isX = command === 'H' || (command !== 'V' && index++ % 2 === 0);
            return ' ' + Number(number) * (isX ? scaleX : scaleY);
        });
    });
    scaled.setAttribute('d', data);
    scaled.setAttribute('visibility', 'hidden');
    path.ownerSVGElement.append(scaled);
    try {
        return scaled.getTotalLength() / 1000;
    } finally {
        scaled.remove();
    }
}

function updatePreparation() {
    const option = pattern.selectedOptions[0];
    if (!option || !currentPattern) return;
    const onePiece = option.hasAttribute('data-short-long');
    const names = onePiece ? (bswFamilies[option.dataset.family] ? ['Left string', 'Right string'] : ['Short side', 'Long side'])
        : ['Mains', 'Crosses'];
    const body = document.querySelector('#split');
    const conversion = document.querySelector('#conversion');
    body.replaceChildren();
    document.querySelector('#piece-note').textContent = onePiece
        ? t('Keep the string in one piece. Measure the first amount in the Prepare column from one end and leave the rest for the other end.', '整根球线无需分剪。从一端量出表中第一段的长度，其余留给另一端。')
        : option.dataset.family === 'ZZ'
        ? t('Use two pieces. The first forms the central mains. The second forms the outer mains and crosses.', '分两段备线。第一段穿中央竖线，第二段穿外侧竖线和横线。')
        : t('Use separate pieces for the mains and crosses.', '竖线和横线分别备线。');
    const { verticalPaths, horizontalPath, grommetWidth, grommetHeight } = currentPattern;
    // Scale diagrams to a reference grommet span of 195 mm wide by 250 mm high.
    const scaleX = 195 / grommetWidth;
    const scaleY = 250 / grommetHeight;
    const lengthOf = path => scaledPathLength(path, scaleX, scaleY);
    const first = verticalPaths.reduce((sum, path) => sum + lengthOf(path), 0);
    const second = lengthOf(horizontalPath);
    // Keep the existing preparation ratio, including the 25 cm per free end,
    // 5 cm rounding and shared spare from the former 9.50 m target.
    const allowance = onePiece ? 25 : 50;
    const workingLengths = [first, second].map(length => 100 * length + allowance);
    const minimum = workingLengths.map(cm => 5 * Math.ceil(cm / 5));
    const minimumTotal = minimum[0] + minimum[1];
    const spare = Math.max(0, 950 - minimumTotal);
    const firstSpare = 5 * Math.floor(spare / 10);
    const isYonex = option.dataset.family === 'YY';
    document.querySelector('#route-estimate').hidden = isYonex;
    document.querySelector('#yonex-estimate').hidden = !isYonex;
    const firstShare = isYonex ? 7.5 / preparationRacketLengths
        : (minimum[0] + firstSpare) / (minimumTotal + spare);

    const validRacket = racketInput.validity.valid;
    const totalMM = preparationRacketLengths * racketInput.valueAsNumber;
    const firstMM = Math.round(totalMM * firstShare);
    const preparedMM = [firstMM, totalMM - firstMM, totalMM];
    const totalHundredths = preparationRacketLengths * 100;
    const firstHundredths = Math.round(totalHundredths * firstShare);
    const racketHundredths = [firstHundredths, totalHundredths - firstHundredths, totalHundredths];
    for (const [i, length] of [first, second, first + second].entries()) {
        const row = body.insertRow();
        const heading = document.createElement('th');
        heading.scope = 'row';
        heading.textContent = stringLabel(names[i] ?? 'Total');
        row.append(heading);
        row.insertCell().textContent = length.toFixed(2) + t(' m', ' 米');
        row.insertCell().textContent = validRacket ? (preparedMM[i] / 1000).toFixed(3) + t(' m', ' 米') : '—';
        row.insertCell().textContent = validRacket ? racketHundredths[i] / 100 : '—';
    }
    if (!validRacket) {
        conversion.textContent = t('Enter a racket length of 300–800 mm to see the conversion.', '请输入 300–800 毫米之间的拍长以换算。');
    } else {
        const needsMore = workingLengths.some((cm, i) => preparedMM[i] < cm * 10);
        conversion.textContent = needsMore
            ? t('This split may leave less than 25 cm per free end for tensioning and knots.', '按此比例备线，每个自由线头用于拉线和打结的预留长度可能不足 25 厘米。')
            : '';
    }
}
racketInput.addEventListener('input', updatePreparation);

function showGuide(svg, option) {
    const id = option.value;
    const family = option.dataset.family;
    const review = reviewFor(id, family);
    showReference(id, family);
    light.dataset.state = review.state;
    light.textContent = review.label;
    const markers = document.createElementNS(svg.namespaceURI, 'g');
    markers.classList.add('markers');
    currentPattern.markers = markers;
    svg.append(markers);
    knots.replaceChildren();
    const codes = tieOffs[id].split(' ');
    const holes = [...currentPattern.labels.querySelectorAll('circle[r="25"]')];
    const xs = holes.map(hole => hole.cx.baseVal.value);
    const ys = holes.map(hole => hole.cy.baseVal.value);
    currentPattern.grommetWidth = Math.max(...xs) - Math.min(...xs);
    currentPattern.grommetHeight = Math.max(...ys) - Math.min(...ys);
    const roles = codes.length === 4 ? ['Mains', 'Mains', 'Cross', 'Cross']
        : bswFamilies[family] ? ['Left string', 'Right string'] : ['Short', 'Long'];
    codes.forEach((code, i) => {
        const [end, side] = code;
        const number = Number(code.slice(2));
        const top = end === 'T';
        const left = side === 'L';
        // Each original 2400 × 3200 drawing numbers outward from the centre.
        const row = holes.filter(hole => (hole.cx.baseVal.value < 1200) === left &&
            (hole.cy.baseVal.value < 1500) === top);
        row.sort((a, b) => (left ? -1 : 1) * (a.cx.baseVal.value - b.cx.baseVal.value));
        const hole = row[number - 1];
        const label = stringLabel(roles[i]) + ' · ' + t((top ? 'Top ' : 'Bottom ') + (left ? 'left ' : 'right '),
            (left ? '左' : '右') + (top ? '上 ' : '下 ')) + number;
        const item = document.createElement('div');
        const prefix = { TR: 'A', BR: 'B', TL: 'C', BL: 'D' }[end + side];
        item.textContent = victorGuide[id] ? label + ' (' + prefix + number + ')' : label;
        knots.append(item);
        const ring = document.createElementNS(svg.namespaceURI, 'circle');
        ring.setAttribute('cx', hole.getAttribute('cx'));
        ring.setAttribute('cy', hole.getAttribute('cy'));
        ring.setAttribute('r', '35');
        const title = document.createElementNS(svg.namespaceURI, 'title');
        title.textContent = item.textContent;
        ring.append(title);
        markers.append(ring);
    });
    updatePreparation();
    guide.hidden = false;
}


function measurePath(path, reversed = false) {
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length} ${length}`;
    return { path, length, reversed };
}

function drawPath({ path, length, reversed }, progress, visible) {
    // Hide the full stroke at 0%, then reveal it from the pattern's starting end.
    path.style.strokeDashoffset = (reversed ? -1 : 1) * length * (1 - progress / 100);
    path.style.display = visible ? '' : 'none';
}

function updateDiagram() {
    if (!currentPattern) return;

    for (const path of currentPattern.verticalPaths) {
        drawPath(path, verticalProgress.valueAsNumber, showVertical.checked);
    }
    drawPath(currentPattern.horizontalPath, horizontalProgress.valueAsNumber,
        showHorizontal.checked);
    currentPattern.markers.style.display = showKnots.checked ? "" : "none";
    currentPattern.labels.style.display = showLabels.checked ? '' : 'none';
    currentPattern.arrows.style.display = showArrows.checked ? '' : 'none';
}

async function loadPattern() {
    stopPlayback();
    guide.hidden = true;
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
        status.textContent = t("No matches. Change your search or hole count.", '未找到匹配项，请更换关键词或孔数。');
        return;
    }
    if (option.value !== lastPattern) {
        lastPattern = option.value;
        try { localStorage.setItem(patternStorageKey, lastPattern); } catch { /* Session only. */ }
    }
    const shortLong = option.hasAttribute('data-short-long');
    const leftRight = shortLong && bswFamilies[option.dataset.family];
    const leftLabel = leftRight ? 'Left string' : shortLong ? 'Short-side' : 'Mains';
    const rightLabel = leftRight ? 'Right string' : shortLong ? 'Long-side' : 'Crosses';
    document.querySelector('#vertical-label').textContent = stringLabel(leftLabel) + t(' progress', '进度');
    document.querySelector('#horizontal-label').textContent = stringLabel(rightLabel) + t(' progress', '进度');
    document.querySelector('#vertical-layer-label').textContent = stringLabel(leftLabel) + (shortLong && !leftRight ? t(' path', '走线') : '');
    document.querySelector('#horizontal-layer-label').textContent = stringLabel(rightLabel) + (shortLong && !leftRight ? t(' path', '走线') : '');

    currentPattern = undefined;
    progress.disabled = true;
    layers.disabled = true;
    diagram.replaceChildren();
    notesSection.hidden = true;
    status.textContent = t('Loading pattern…', '正在加载穿线图…');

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
        svg.setAttribute('aria-label', option.dataset.name + t(' stringing diagram', ' 穿线图'));
        diagram.replaceChildren(svg);

        const verticalPaths = [measurePath(frame.querySelector('#vLeftLine'))];
        if (frame.getAttribute('value') === '2') {
            const right = frame.querySelector('#vRightLine');
            verticalPaths.push(measurePath(right, right.hasAttribute('data-reversed')));
        }
        currentPattern = {
            verticalPaths,
            horizontalPath: measurePath(frame.querySelector('#hLine'), frame.hasAttribute('direction')),
            pauses: frame.dataset.pauses,
            labels: svg.querySelector('#LableLayer'),
            arrows: svg.querySelector('#ArrowLayer'),
        };
        showGuide(svg, option);
        buildSteps();
        updateDiagram();

        renderNotes(option.value, source.querySelector('#comment'));
        for (const spacing of svg.querySelectorAll('.hole-spacing')) {
            spacing.textContent = t(spacing.textContent, '共用孔之间有 ' + parseInt(spacing.textContent, 10) + ' 个线孔');
        }
        notesSection.hidden = false;
        progress.disabled = false;
        layers.disabled = false;
        status.textContent = t(`${option.dataset.name} loaded.`, `已加载 ${option.dataset.name}`);
    } catch (error) {
        if (controller.signal.aborted) return;
        currentPattern = undefined;
        diagram.replaceChildren();
        status.textContent = t('Could not load this pattern. Reload the page or choose another pattern.', '无法加载穿线图，请刷新页面或选择其他穿线法。');
        console.error('Could not load stringing pattern:', error);
    }
}

const search = document.querySelector('#search');
const holes = document.querySelector('#holes');
const families = {
    YY: 'Yonex', VT: 'Victor', LN: 'Li-Ning', SZ: 'SZ', ZZ: 'ZZ',
    HBB: 'Haribito Basic', HBP_V1: 'Haribito Professional V1', HBP_V2: 'Haribito Professional V2',
};
const liningVariants = ['68', '72', '76', '76_V2', '80'];
const standardVariants = ['68', '72', '76', '80'];
const yonexVariants = ['68', '72', '76_V1', '76_V2', '78', '80'];
const codeIndex = new Map(Object.keys(yonexPatterns).flatMap(id =>
    modelsFor(id).map(model => [normalize(model).replaceAll(' ', ''), id])));

// Match each model separately so terms from different rackets cannot combine.
function normalize(value) {
    return value.replace(/尤尼克斯|優乃克|优乃克|尤尼/g, ' yonex ')
        .replace(/李[宁寧]/g, ' li ning ').replace(/[胜勝]利|威克多/g, ' victor ')
        .replace(/基[础礎]版/g, ' basic ').replace(/[专專][业業]版/g, ' professional ')
        .replace(/旧版一段式|舊版一段式/g, ' legacy one piece ').replace(/[两兩]段式/g, ' two pieces ')
        .replace(/孔/g, ' holes ').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
        .replace(/[^a-z0-9]+/g, ' ').trim();
}

function modelName(code) {
    if (code === 'axnt') return 'astrox nextage';
    const series = { ax: 'astrox', nf: 'nanoflare', arc: 'arcsaber', mp: 'muscle power', iso: 'isometric' };
    const editions = { p: 'pro', t: 'tour', g: 'game', pl: 'play' };
    return code.replace(/^([23]?)(ax|nf|arc|mp|iso)/, (_, gen, key) => gen + ' ' + series[key] + ' ')
        .replace(/(\d[ds]?)(pl|p|t|g)$/, (_, number, suffix) => number + ' ' + editions[suffix]);
}

// Bounded edit distance with adjacent transpositions. Keep short codes and
// numbers literal so 72, 76, V1 and V2 cannot be mistaken for one another.
function wordScore(term, word) {
    if (word === term) return 0;
    if (word.includes(term)) return 1;
    const limit = term.length >= 8 ? 2 : 1;
    if (term.length < 4 || /^\d+$/.test(term) ||
        Math.abs(term.length - word.length) > limit ||
        term.replace(/\D/g, '') !== word.replace(/\D/g, '')) return Infinity;
    let previous;
    let row = Array.from({ length: word.length + 1 }, (_, i) => i);
    for (let i = 1; i <= term.length; i++) {
        const next = [i];
        for (let j = 1; j <= word.length; j++) {
            next[j] = Math.min(next[j - 1] + 1, row[j] + 1,
                row[j - 1] + Number(term[i - 1] !== word[j - 1]));
            if (i > 1 && j > 1 && term[i - 1] === word[j - 2] && term[i - 2] === word[j - 1]) {
                next[j] = Math.min(next[j], previous[j - 2] + 1);
            }
        }
        previous = row;
        row = next;
    }
    return row[word.length] <= limit ? 1 + row[word.length] : Infinity;
}

function searchWords(...values) {
    return [...new Set(values.flatMap(value => {
        const words = normalize(value).split(' ');
        return [...words, words.join('')];
    }))];
}

function matchPattern(id, title, name, query) {
    const searchId = id === 'LN_76' ? 'LN_76_V1' : id;
    const words = searchWords(title, searchId, name, title.replace('holes', ''));
    const terms = query.split(' ');
    if (terms.some(term => /^v[0-9]+$/.test(term) && !searchId.toLowerCase().split('_').includes(term))) return { score: Infinity };
    const compact = terms.join('');
    const score = fields => terms.reduce((sum, term) =>
        sum + Math.min(...fields.map(word => wordScore(term, word))), 0);
    const titleScore = query ? score(words) : 0;
    let best = { score: titleScore };
    if (!query || best.score === 0) return best;
    const candidates = [];
    for (const model of modelsFor(id)) {
        const code = normalize(model).replaceAll(' ', '');
        if (compact === code) return { score: -1, model, exact: true };
        const aliases = searchWords(code, modelName(code), code.replace(/^[23](?=[a-z])/, ''));
        const candidate = Math.min(score([...words, ...aliases]), wordScore(compact, code));
        if (Number.isFinite(candidate) && candidate < titleScore) candidates.push({ model, score: candidate });
        if (candidate < best.score) best = { score: candidate, model };
    }
    return { ...best, candidates };
}

function showMatch() {
    const option = pattern.selectedOptions[0];
    const hint = document.querySelector('#match-hint');
    hint.hidden = !option?.dataset.match;
    hint.textContent = option?.dataset.match || '';
}

function filterPatterns(event) {
    const previous = pattern.value || lastPattern;
    const query = normalize(search.value);
    // A hole filter must never substitute a near match for a known model code.
    const exactId = codeIndex.get(query.replaceAll(' ', '').replace(/^yonex/, ''));
    const results = [];
    for (const [code, name] of Object.entries(families)) {
        for (const variant of (code === 'YY' ? yonexVariants : code === 'VT' ? victorVariants : code === 'LN' ? liningVariants : standardVariants)) {
            const [count, version] = variant.split('_');
            if (holes.value && count !== holes.value) continue;
            const id = code + '_' + variant;
            if (exactId && id !== exactId) continue;
            const suffix = id === 'LN_76' ? ' · V1' : version && version !== 'legacy' ? ' · ' + version : '';
            const method = code === 'VT' ? (victorGuide[id] ? ' · Two pieces' : ' · Legacy one piece') : '';
            const title = t(name + ' · ' + count + ' holes' + suffix + method,
                chineseBrands[code] + ' · ' + count + ' 孔' + suffix +
                (code === 'VT' ? (victorGuide[id] ? ' · 两段式' : ' · 旧版一段式') : ''));
            const match = matchPattern(id, title, name, query);
            if (!Number.isFinite(match.score)) continue;
            const review = reviewFor(id, code);
            const label = match.model ? title + ' · ' + match.model : title;
            const option = new Option('', id);
            const dot = document.createElement('span');
            dot.className = 'review-dot';
            dot.dataset.state = review.state;
            dot.setAttribute('aria-hidden', 'true');
            dot.textContent = review.dot;
            option.append(dot, ' ' + label);
            option.dataset.name = title;
            option.setAttribute('aria-label', label + ', ' + review.label);
            option.dataset.family = code;
            option.toggleAttribute('data-short-long', !['YY', 'ZZ'].includes(code) && !victorGuide[id]);
            if (match.model) option.dataset.match = match.exact ? t('Model code matched · ', '型号匹配 · ') + match.model
                : t('Possible match · ', '可能匹配 · ') + match.model + t('. Check the full model code before stringing.', '。穿线前请核对完整型号。');
            results.push({ option, ...match });
        }
    }
    results.sort((a, b) => a.score - b.score);
    const best = results[0]?.score;
    const visible = results.filter(result => best < 0 ? result.score === best : best > 1 || result.score <= 1);
    renderSuggestions(visible, query);
    pattern.options.length = 0;
    pattern.append(...visible.map(result => result.option));
    if (visible.some(result => (event?.type === 'viewerlanguage' || result.score === best) && result.option.value === previous)) {
        pattern.value = previous;
    } else if (!query && !holes.value) {
        pattern.value = defaultPattern;
    }
    pattern.disabled = !pattern.length;
    document.querySelector('#count').textContent = t('Stringing pattern (' + pattern.length + ')', `穿线法（${pattern.length}）`);
    showMatch();
    if (event?.type === 'viewerlanguage' || !currentPattern || previous !== pattern.value) loadPattern();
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
function spans({path, length, reversed}) {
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
            const end = match.index + (reversed ? 0 : segment.length);
            probe.setAttribute('d', data.slice(0, end));
            const fraction = probe.getTotalLength() / length;
            ends.push(100 * (reversed ? 1 - fraction : fraction));
        }
        x = nx;
        y = ny;
    }
    if (reversed) ends.reverse();
    if (!ends.length || ends.at(-1) < 99.99) ends.push(100);
    else ends[ends.length - 1] = 100;
    return ends;
}

function buildSteps() {
    const {verticalPaths, horizontalPath, pauses} = currentPattern;
    steps = [[0, 0]];
    if (pauses) {
        // Both ends start together. Then follow the reference's pauses and finish the other end first.
        const paths = [verticalPaths[0], horizontalPath];
        const lengths = paths.map(path => path.length);
        const checkpoints = paths.map((path, i) => spans(path).map(percent => percent * lengths[i] / 100));
        const stops = pauses.split(' ').map(stop => [Number(stop[0]), Number(stop.slice(1))]);
        const [, firstStop] = stops[0];
        const percentAt = (distance, side) => Math.min(100, 100 * distance / lengths[side]);
        const appendStep = percentages => {
            if (percentages.some((percent, side) => percent - steps.at(-1)[side] > 1e-7)) steps.push(percentages);
        };
        const initial = new Set([...checkpoints.flat().filter(distance => distance < firstStop), firstStop]);
        for (const distance of [...initial].sort((a, b) => a - b)) {
            appendStep(lengths.map((_, side) => percentAt(distance, side)));
        }
        const advance = (side, distance) => {
            const start = steps.at(-1);
            for (const end of [...checkpoints[side].filter(end => end < distance), distance]) {
                const percent = percentAt(end, side);
                appendStep(start.map((value, i) => i === side ? percent : value));
            }
        };
        for (const [side, distance] of stops.slice(1)) advance(side, distance);
        const [lastSide] = stops.at(-1);
        advance(1 - lastSide, lengths[1 - lastSide]);
        advance(lastSide, lengths[lastSide]);
        steps[steps.length - 1] = [100, 100];
    } else {
        for (const end of spans(verticalPaths[0])) steps.push([end, 0]);
        for (const end of spans(horizontalPath)) steps.push([100, end]);
    }
    position = steps.length - 1;
    describe();
}

function describe() {
    back.disabled = position === 0;
    next.disabled = position === steps.length - 1;
    const [left, right] = steps[position];
    const [previousLeft, previousRight] = steps[Math.max(0, position - 1)];
    const label = right > previousRight ? '#horizontal-layer-label' : '#vertical-layer-label';
    const description = left > previousLeft && right > previousRight ? t('Left and right strings', '左右线')
        : document.querySelector(label).textContent;
    step.textContent = t('Step ' + position + ' of ' + (steps.length - 1), `第 ${position} 步，共 ${steps.length - 1} 步`) + ' · ' +
        (next.disabled ? t('Complete', '完成') : description);
}

function stopPlayback() {
    clearInterval(timer);
    timer = undefined;
    play.textContent = t('Play', '播放');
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
    play.textContent = t('Pause', '暂停');
    timer = setInterval(() => seek(position + 1), 1100);
};
progress.oninput = () => {
    stopPlayback();
    position = steps.findLastIndex(([v, h]) =>
        v <= verticalProgress.valueAsNumber && h <= horizontalProgress.valueAsNumber);
    describe();
    step.textContent = t('Manual · ', '手动 · ') + Math.round(verticalProgress.value) + '% / ' +
        Math.round(horizontalProgress.value) + '%';
    updateDiagram();
};
layers.onchange = () => {
    stopPlayback();
    updateDiagram();
};
pattern.onchange = () => {
    showMatch();
    loadPattern();
};
const suggestions = document.querySelector('#suggestions');
let active = -1;

function closeSuggestions() {
    suggestions.children[active]?.setAttribute('aria-selected', 'false');
    active = -1;
    suggestions.hidden = true;
    search.setAttribute('aria-expanded', 'false');
    search.removeAttribute('aria-activedescendant');
}

function renderSuggestions(results, query) {
    closeSuggestions();
    suggestions.replaceChildren();
    if (!query) return;
    const prefix = query.replaceAll(' ', '').replace(/^yonex/, '');
    const completion = model => {
        const code = normalize(model || '').replaceAll(' ', '');
        return code.startsWith(prefix) ? code.length : Infinity;
    };
    const choices = results.flatMap(({ option, candidates, model, score }) => {
        const matches = candidates?.length ? candidates : [{ model, score }];
        return matches.map(match => ({ option, ...match }));
    }).sort((a, b) => a.score - b.score || completion(a.model) - completion(b.model));
    for (const { option, model } of choices.slice(0, 8)) {
        const row = document.createElement('div');
        const title = option.dataset.name;
        const review = reviewFor(option.value, option.dataset.family);
        row.id = 'suggestion-' + suggestions.childElementCount;
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', 'false');
        row.setAttribute('aria-label', [model, title, review.label].filter(Boolean).join(', '));
        row.dataset.state = review.state;
        row.textContent = model || title;
        if (model) {
            const detail = document.createElement('small');
            detail.textContent = title;
            row.append(detail);
        }
        row.onclick = () => {
            search.value = model || title;
            search.blur();
            filterPatterns();
        };
        suggestions.append(row);
    }
    if (document.activeElement === search) openSuggestions();
}

function openSuggestions() {
    if (!suggestions.childElementCount || !suggestions.hidden) return;
    suggestions.hidden = false;
    suggestions.scrollTop = 0;
    search.setAttribute('aria-expanded', 'true');
}

suggestions.onmousedown = event => event.preventDefault();
search.onblur = closeSuggestions;
search.onfocus = search.onclick = openSuggestions;
search.onkeydown = event => {
    if (event.isComposing) return;
    const rows = suggestions.children;
    if (event.key === 'Escape' && !suggestions.hidden) {
        event.preventDefault();
        closeSuggestions();
    } else if (event.key === 'Enter' && !suggestions.hidden) {
        event.preventDefault();
        rows[Math.max(active, 0)].click();
    } else if (rows.length && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        openSuggestions();
        const delta = event.key === 'ArrowDown' ? 1 : -1;
        active = active < 0 ? (delta > 0 ? 0 : rows.length - 1)
            : (active + delta + rows.length) % rows.length;
        for (const row of rows) row.setAttribute('aria-selected', String(row === rows[active]));
        search.setAttribute('aria-activedescendant', rows[active].id);
        rows[active].scrollIntoView({ block: 'nearest' });
    }
};
search.oninput = holes.onchange = filterPatterns;
filterPatterns();

window.addEventListener('viewerlanguage', filterPatterns);
