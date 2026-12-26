"""python3 r7/briefs7.py   the two briefs of round seven: same roles, same scores and same calibration as before, with the list of this round's pictures"""
S='S/trial/'
pics=open(S+'out/briefs6/pictures.txt').read().strip()
new=f'''Folder: {S}r7/judges/
- first-screens-390x844-a.jpg, first-screens-390x844-b.jpg, first-screens-360x640.jpg : the first screen of all 20 product pages at two phone sizes
- thumb-drawn-along-the-bracelet-1-to-4.jpg and -5-to-8.jpg : one thumb drawn from right to left along the bracelet on the first screen, eight moments in 1.4 seconds: the stones change colour one by one under the thumb and the whole page follows (the thumb itself is not shown)
- light-under-the-thumb-1.jpg and -2.jpg : two products each; left the first screen at rest, then a thumb held on the jewel at two places. The light also passes over a new piece once by itself, follows the scroll, and on Android follows the tilt of the phone
- scroll-navy-1-to-4.jpg and -5-to-8.jpg, and the same for scroll-dome, scroll-two-tone, scroll-pearl : four products, eight moments each as the thumb scrolls. One cut stone opens as a window and she is seen in it wearing the piece; a polished piece mirrors her; a hoop is gone through; a pearl takes her in its glow. Then the picture folds into three strips (ear, neck, wrist) with pieces to add
- strips-all-choices-navy.jpg : every pair the strips offer, one swipe after another; strips-all-choices-dome-picked.jpg : the same with extra pieces picked
- the-third-piece-navy-1-to-5.jpg and -6-to-10.jpg : ten moments after the third piece is picked: the strips draw together into one photograph of her wearing all three, which stands full screen as a poster for about three seconds (any tap or scroll ends it) and then settles back into the page. the-third-piece-all-20-pages-a.jpg and -b.jpg : that poster on every page
- she-wears-the-set-kiss.jpg : the same moment on another page, in reading order; the last pictures show another piece being put on her from a tray (ear, neck, wrist)
- she-goes-into-the-bag-navy.jpg : twenty-four pictures in reading order: from that photograph into the bag (she comes along and stands beside the three pieces), one piece taken out, another put in, the bag closed and opened again
- wrist-check-navy.jpg : first screen, the wrist check opened from its size line, the strips, one and two pieces picked, the bag with three, the wrist check opened from the bag; wrist-check-molten-360x640.jpg : first screen and wrist check of a rigid bangle on a small phone
- bags-1-2-3-pieces-360x640.jpg : the bag with one, two and three pieces, several products, on a small phone
- stones-counted-navy.jpg : under the strips of the seven bracelets, the camera runs along the close-up while the stones are counted; five moments, the last is how it stays
- the-ruler-15-pieces.jpg : the life-size ruler further down the page for every kind of piece, with the facts pinned to the part they are about
- names-at-the-end.jpg : the end of a page, eight moments as the thumb scrolls: five other pieces, each its name as wide as the screen with the jewel passing through it
- photographs.jpg : photographs opened full screen, each as it opens and after another tap
- navy-390x844/, dome-390x844/, pearl-360x640/ : every state in order. 01 first screen; 02-04 the bag with one, then two pieces; 05-08 the scroll; 09-11 the strips with none, one, two extra pieces picked (with two, she wears all three); 12-14 the bag with three pieces, scrolled, and with the free chain earned; 15-below-00 onwards the rest of the page below the strips; then the photograph opened by a tap, the photograph after another tap, the menu (in this trial it only lists the pieces of the trial), a pincode typed on the page. Where a folder has one picture fewer the numbers shift
- slow-line-load.jpg : what a slow phone line shows. Upper row at 0.6, 1, 1.5, 2.5, 4 and 6 seconds; lower row the same with a tap that comes before the page is ready. The seven stones are a cover that only this trial has: the real shop sends its first screen ready drawn'''
for who in ('art','shopper'):
    s=open(S+f'out/briefs6/{who}.txt').read()
    assert s.count(pics)==1,who
    s=s.replace(pics,new)
    a='The number of stones (a smaller number in one picture) is caught while it is still counting up to 47.'
    if who=='art': assert s.count(a)==1; s=s.replace(' '+a,'')
    assert 'r6/' not in s
    open(S+f'out/briefs7/{who}.txt','w').write(s); print(who,len(s.split()))
open(S+'out/briefs7/pictures.txt','w').write(new)
