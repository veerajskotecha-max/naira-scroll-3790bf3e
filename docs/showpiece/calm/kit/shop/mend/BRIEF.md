# Repairing photographs of a woman wearing jewellery

## What happened
A jewellery shop's photographs show a woman in an orange satin slip before a beige wall. For the shop's white look every photo was recoloured by a program: slip to white, wall to white. On about a quarter of the photos the program made small mistakes. You repair them. The owner of the shop hates anything that looks artificial, so a repair must be invisible at the size a phone shows it and still clean when enlarged three times.

Typical mistakes
- a rest of the old orange, dark red or brown on a strap, in a fold, in the gap between arm and body, between fingers;
- skin, hair or shade turned white by mistake (a lump beside the slip, a tongue-shaped end of the slip, a loose strip on the arm);
- a strap that breaks off, is cut by a dark line, is half see-through or ends in a hook;
- purple hair edges against the white wall.

## Tools (in S/mend, call it M)
- `M/engine.py`: read its text at the top first. A repair is written ONCE, as an outline in the pixels of the shop's own first photo (1000 wide, untouched, slip still orange), and the engine carries it into every picture of the shop cut from that photo (large, small, near).
- `M/tool.py`: helpers (`pic`, `orig`, `ivory`, `skin`, `area`, `put` ...) if you need a repair of your own (`do='own'`).
- Read outlines off with numbered lines: `GRID=20 python3 M/engine.py repairs.py look <name> x0 y0 x1 y1 <scale> <part of file name>`; it writes `look/<name>.jpg` (left: now, middle: repaired, right: the first photo). To look at a photo that has no repair yet, put in a dummy repair with a tiny outline.
- Example that works: `M/me/r1.py` (the right strap of eight photos).
- Always start Python as: `cd <your folder> && PYTHONPATH=S/trial/py:S/mend python3 ../engine.py ...`
- `M/files.json`: piece -> its picture files and their roles. `M/align.json`: picture file -> [first photo, a, b, tx, ty, matches]. `M/plain.py` shows how to draw a sheet of many pictures. The shop's pictures: `S/quick/public/assets/j/` (READ ONLY). First photos: `S/stones/all/<piece>__<n>.jpg` (READ ONLY).
- Enlarged cuts of the reported mistakes: `S/trial/ship/rev/crops/F..*.jpg`.

Many bracelets were photographed as ONE picture with the bracelet exchanged, so one outline often serves a whole group (`of=` takes several first photos). Check on two members that it lies right before you use it for all; where it is off by some pixels, write it again for that photo.

## How to work
1. For every item of your list: look at the first photo and at the present picture enlarged, understand what is there in reality (cloth? skin? hair? shade?), and make the present picture agree with the first photo, only with a white slip and a white wall.
2. Prefer `do='orange'` (finds the edge by itself), `do='cloth'` and `do='skin'` with exact outlines. In the deep shade of a fold use `cloth` or `grey`: white cloth in shade is grey, never brown or red.
3. Look at every repair enlarged beside the first photo. If you can see where it was done, do it again.
4. Then look at the OTHER pictures of your group once, enlarged, for the same kinds of mistakes along straps, neckline, armpits, fingers, hair edges, and repair what you find.

## Rules
- Only slip, straps, wall, and skin or hair that the program had spoiled. Never change her face, body, shape, skin tone or the jewellery itself (unless an item of your list says so). No new content.
- Write only into your own folder. Change nothing in `quick/`, `stones/`, `trial/` or the other helper's folder. No internet, no browser, no git, delete nothing outside your folder.
- One picture program at a time, no more than 2 processes (others are working on the same machine). Keep each command under about 100 seconds.
- Do not start other helpers.

## What to hand back
- `<your folder>/repairs.py` with the list `R` (all repairs, each with a `note`), and any own function in the same file.
- `<your folder>/out/` made by `python3 ../engine.py repairs.py out` (whole repaired pictures, PNG).
- `<your folder>/sheet-*.jpg`: for each repair one row before | after | first photo, enlarged, 2 to 4 sheets of about 1600 px width, so that I can check quickly.
- As your last message: which pieces were repaired (number of pictures), what you found beyond the list, and what is NOT solved or doubtful, each in one line. No praise, no long story.
