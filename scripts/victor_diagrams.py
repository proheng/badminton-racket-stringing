"""Victor Europe booklet schematics. A/B are right, C/D left, viewed head up.
Internal A/B keys indicate top/bottom on either side. Angles are illustrative.
"""
from yonex_diagrams import render

# Holes in main pass order, top and bottom cross omissions, then knot locations.
# Uncertain readings are flagged in both the viewer and standalone diagrams.
layouts = {
    70: ([1,2,3,4,5,6,8,9,11,12], [1,2,3,4,5,6,7,8,9,11],
         7, [8,11], 8, [], 'A11', 1, 'A5', 'B6', 20,
         'Conflict. The caption says C5 but the arrow points to A5. This illustration follows the arrow. Confirm the start and outer mains before use.'),
    72: ([1,2,3,4,5,6,7,8,9,11,10], [1,2,3,4,5,6,7,8,9,12,10],
         7, [], 8, [], 'B7', 1, 'B9', 'A6', 23,
         'Start crosses at B8. Tie the starting tail at B9 after two crosses. Finish at C6.'),
    76: ([1,2,3,4,5,6,7,9,11,15,13], [1,2,3,4,5,6,7,8,9,12,10],
         8, [9,11], 8, [], 'B6', -1, 'B9', 'A5', 22,
         'Start crosses at D8. Tie the starting tail at D9 after two crosses. Finish at C5.'),
    80: ([1,2,3,4,5,6,7,9,11,15,13], [1,2,3,4,5,6,7,8,9,14,12],
         8, [9,11], 8, [9,12], 'B6', 1, 'B5', 'A6', 22,
         'Start crosses at B8. The lower cross knot appears to be B5 by position but is unnumbered. Confirm before use. Finish at A6.'),
    88: ([1,2,3,4,5,6,7,9,11,15,13], [1,2,3,4,5,6,7,8,9,13,11],
         8, [9,11,13], 10, [11], 'B8', -1, 'B13', 'A6', 24,
         'Start crosses at D10. Tie the starting tail after three crosses. D13 and the shared holes are inferred and need confirmation. Finish at C6.'),
}


def build(count):
    head, throat, first, upper_skip, low, lower_skip, knot, side, start, end, rows, note = layouts[count]
    # Keep matching main holes aligned even where extra cross holes
    # interrupt the numbering on only one end of the frame.
    centre = [3, 8, 13, 18, 23, 28]
    upper, lower = {
        70: ([31,35,40,44,48,54,60,66,72,78,83,88], [35,40,48,51,54,60,66,72,78,83,88]),
        72: ([34,40,46,52,58,62,66,70,74,78,83,88], [34,40,46,52,55,58,63,68,73,78,83,88]),
        76: ([33,36,39,42,45,48,51,54,57,64,71,78,86], [33,39,45,51,54,57,61,65,69,74,78,83,88]),
        80: ([33,36,39,42,45,48,51,54,57,63,69,75,81,87], [33,36,41,44,48,51,54,57,62,67,72,77,82,87]),
        88: ([33,36,39,42,45,48,51,54,57,61,65,69,73,77,81,85], [33,39,45,48,51,54,57,60,64,68,72,76,79,82,85,88]),
    }[count]
    angles = {f'A{i}': a for i, a in enumerate(centre + upper, 1)}
    angles.update({f'B{i}': 180 - a for i, a in enumerate(centre + lower, 1)})
    top, bottom = len(centre + upper), len(centre + lower)
    mains = []
    for index, (a, b) in enumerate(zip(head, throat)):
        pair = [f'A{a}', f'B{b}']
        mains.extend(pair[::-1] if index % 2 else pair)
    crosses = [f'B{i}' for i in range(low, bottom + 1) if i not in lower_skip]
    crosses += [f'A{i}' for i in range(top, first - 1, -1) if i not in upper_skip]
    if count == 70:
        crosses.reverse()
    assert len(crosses) == rows and len(set(mains)) == len(mains)
    assert set(mains + crosses) == set(angles) and len(angles) * 2 == count
    assert knot in mains and start in mains and end in mains
    notes = f"""{note}<br>
Victor lettering with the head up. A is top right, B bottom right, C top left and D bottom left.<br>
Start mains at the top centre. Right side {' → '.join(mains)} → {knot}. Mirror on the left.<br>
The cross path shows the starting anchor first. Follow the timing above for tying it. Split colours mark shared holes."""
    render(f'VT_{count}', f'Victor · {count} holes', angles, mains, crosses, knot, side, start, end, notes)


if __name__ == '__main__':
    for count in layouts:
        build(count)
