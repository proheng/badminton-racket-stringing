"""One-piece Li-Ning 68 schematic based on Best Stringer Worldwide's LN_68.
https://beststringer.com/li-ning-stringing-method-guide-for-badminton-players/
"""
from yonex_diagrams import render


def build():
    # Top and bottom are numbered independently, outward from the centre.
    angles = {}
    for i, angle in enumerate([3, 8, 13, 18, 23, 28, 34, 40, 46, 51, 56, 61, 66, 71, 76, 81, 87], 1):
        angles[f'A{i}'] = angle
        angles[f'B{i}'] = 180 - angle
    mains = []
    for index, n in enumerate([1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 10]):
        pair = [f'A{n}', f'B{n}']
        mains.extend(pair[::-1] if index % 2 else pair)
    crosses = [f'B{i}' for i in range(9, 18)] + [f'A{i}' for i in range(17, 5, -1)]
    assert set(mains + crosses) == set(angles)
    assert len(mains) == 22 and len(crosses) == 21
    notes = """One piece · 22 mains · 21 crosses. A means top and B means bottom.<br>
Start at the top centre. On both sides follow B9 → B12 → A12 → A10 → B10.<br>
Tie the right side at B8. Start crosses at left B9, work up to A6 and tie at right A5.<br>
Split colours indicate shared holes. Independent reference: Best Stringer Worldwide. Check your exact frame."""
    render('LN_68', 'Li-Ning · 68 holes', angles, mains, crosses, 'B8', -1, None, 'A5', notes, one_piece=True)


if __name__ == '__main__':
    build()
