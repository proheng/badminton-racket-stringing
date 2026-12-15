"""Build the two additional schematics from Yonex's guide, p. 154.

Angles are illustrative. All string passes, arrow directions and shared
grommets derive from the routes, independent of the frame dimensions.
Run from the repository root with Python 3.
"""
from math import atan2, cos, degrees, dist, radians, sin, tan
from pathlib import Path

BLUE, RED = '#0899eb', '#ed1818'
TOP = [3, 8, 13, 18, 23, 28, 34]
BOTTOM = [3, 8, 13, 18, 23, 28, 34]


def frame_point(side, angle, offset=0):
    t = radians(angle)
    return (1200 + side * (900 + offset) * sin(t), 1500 - (1140 + offset) * cos(t))


def xy(point):
    return ' '.join(str(round(value, 2)) for value in point)


def outside(side, start, stop, offset):
    # Cubic approximation of an elliptical arc on the outside of the frame.
    k = 4 / 3 * tan(radians(stop - start) / 4)

    def control(angle, scale):
        x, y = frame_point(side, angle, offset)
        return xy((x + scale * side * (900 + offset) * cos(radians(angle)),
                   y + scale * (1140 + offset) * sin(radians(angle))))

    return f'C{control(start, k)} {control(stop, -k)} {xy(frame_point(side, stop, offset))}'


def build(count):
    if count == 68:
        top = TOP + [40, 46, 51, 56, 61, 66, 71, 76, 81, 87]
        bottom = BOTTOM + [40, 46, 51, 56, 61, 66, 71, 76, 81, 87]
        head = [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 10]
        last, skips = 6, ()
        model = 'AX99-P, AX99-T, AX99-G and AX99-PL. For 3AX99 models use 76 V2'
    else:
        top = TOP + [37.5, 41, 44.5, 48, 51.5, 55, 58.5, 62, 67, 72, 77, 82, 87]
        bottom = BOTTOM + [41, 48, 55, 58.5, 62, 66, 70, 74, 78, 82, 85.5, 89]
        head = [1, 2, 3, 4, 5, 6, 7, 9, 11, 15, 13]
        last, skips = 8, (9, 11)
        model = 'NF-800P, NF-800T and NF-800G. For NF-800PL use 76 V1'

    angles = {f'A{i}': a for i, a in enumerate(top, 1)}
    angles.update({f'B{i}': 180 - a for i, a in enumerate(bottom, 1)})
    crosses = [f'B{i}' for i in range(9, len(bottom) + 1)]
    crosses += [f'A{i}' for i in range(len(top), last - 1, -1) if i not in skips]
    mains = []
    for i, (a, b) in enumerate(zip(head, [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 10])):
        pair = [f'A{a}', f'B{b}']
        mains.extend(pair[::-1] if i % 2 else pair)
    shared = set(mains).intersection(crosses)
    assert len(set(mains)) == 22 and len(crosses) == (21 if count == 68 else 22)
    assert set(mains).union(crosses) == set(angles) and len(angles) * 2 == count
    assert shared == ({'B9', 'B10', 'B12'} |
                      ({'A6', 'A7', 'A8', 'A9', 'A10', 'A12'} if count == 68 else {'A13', 'A15'}))

    main_skip = ' Skip A8 and A10 on the mains.' if count == 78 else ''
    cross_skip = ' Skip A11 and A9 on the crosses.' if count == 78 else ''
    notes = f'''{model}. A means top and B means bottom.<br>
Start the mains at the top centre.{main_skip} On both sides follow B9 → B12 → A{head[-2]} → A{head[-1]} → B10. Tie off at B8.<br>
Knot at B6 on the left. Weave from B9 up to A{last}.{cross_skip} Tie off at A5 on the {'right' if count == 68 else 'left'}.<br>
Split colours mark shared grommets. The drawing shows routing, not physical dimensions.'''
    render(f'YY_{count}', f'Yonex · {count} holes', angles, mains, crosses, 'B8', -1, 'B6', 'A5', notes)


def render(identifier, title, angles, mains, crosses, main_knot, start_side, start, finish, notes, *, one_piece=False):
    shared = set(mains).intersection(crosses)
    arrows = []
    labels = []

    def path(name, color, route, offset):
        side, hole = route[0]
        angle = angles[hole]
        starts_on_main = color == BLUE or one_piece
        if starts_on_main:
            data = 'M1200 272' + outside(side, 0, angle, offset)
            data += 'L' + xy(frame_point(side, angle))
        else:
            data = 'M' + xy(frame_point(side, angle, -32))
        for i, (other, target) in enumerate(route[1:], 1):
            end = angles[target]
            if i % 2 == (1 if starts_on_main else 0):
                start, finish = frame_point(side, angle), frame_point(other, end)
                assert dist(start, finish) > 600
                data += 'L' + xy(finish)
                x, y = start
                dx, dy = finish[0] - x, finish[1] - y
                pos = xy((x + dx * .14, y + dy * .14))
                rotation = round(degrees(atan2(dy, dx)), 2)
                arrows.append(f'<path transform="translate({pos}) rotate({rotation})" fill="{color}" d="M-15 -10L15 0L-15 10Z"/>')
            else:
                assert side == other
                data += 'L' + xy(frame_point(side, angle, offset))
                data += outside(side, angle, end, offset)
                data += 'L' + xy(frame_point(side, end))
            side, angle = other, end
        data += 'L' + xy(frame_point(side, angle, -32))
        return f'<path id="{name}" stroke="{color}" stroke-width="5" d="{data}"/>'

    paths = []
    for side, name in [(-1, 'vLeftLine'), (1, 'vRightLine')]:
        if not one_piece or side != start_side:
            paths.append(path('vLeftLine' if one_piece else name, BLUE,
                              [(side, hole) for hole in mains + [main_knot]], 88))
        for hole, angle in angles.items():
            x, y = frame_point(side, angle, 163)
            fill = ('#336699' if side < 0 else '#bc5800') if hole[0] == 'A' else ('#007798' if side < 0 else '#ae186c')
            if hole in shared:
                fill = 'url(#shared)'
            labels.append(f'<circle cx="{round(x)}" cy="{round(y)}" r="25" fill="{fill}"/>'
                          f'<text x="{round(x)}" y="{round(y)+11}">{hole[1:]}</text>')

    side = start_side
    route = [(side, hole) for hole in mains] if one_piece else [(side, start)]
    for hole in crosses:
        route.extend([(side, hole), (-side, hole)])
        side *= -1
    paths.append(path('hLine', RED, route + [(side, finish)], 88 if one_piece else 105))
    assert len(arrows) == len(mains) + len(crosses)
    markup = f'''<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="./css/viewer.css">
<main>
<a href="./">Back to the interactive viewer</a>
<h1>{title}</h1>
<div class="svg-content" id="diagram">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 3200" fill="none">
<defs><linearGradient id="shared"><stop offset=".45" stop-color="#006da6"/><stop offset=".55" stop-color="#ad283a"/></linearGradient></defs>
<g stroke="#172920" stroke-width="6">
<ellipse cx="1200" cy="1500" rx="900" ry="1140"/>
<ellipse cx="1200" cy="1500" rx="974" ry="1214"/>
<path fill="#fff" d="M1070 2705C1150 2720 1165 2750 1165 2830V3090H1235V2830C1235 2750 1250 2720 1330 2705" />
</g>
<g id="racketframe" value="{1 if one_piece else 2}">
{chr(10).join(paths)}
</g>
<g id="LableLayer" font-family="Arial,sans-serif" font-size="33" text-anchor="middle" fill="white">
{chr(10).join(labels)}
</g>
<g id="ArrowLayer">
{chr(10).join(arrows)}
</g>
</svg>
</div>
<p id="comment">{notes}</p>
</main>
</html>
'''
    for directory in (Path('public'), Path('.')):
        (directory / f'{identifier}.html').write_text(markup, encoding='utf-8')


if __name__ == '__main__':
    for holes in (68, 78):
        build(holes)
