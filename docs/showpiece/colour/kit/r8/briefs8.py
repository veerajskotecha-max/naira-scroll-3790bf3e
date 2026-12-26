"""python3 r8/briefs8.py   the two briefs of round eight: same roles, same scores and same calibration as before, with the list of this round's pictures"""
S='S/trial/'
pics=open(S+'out/briefs7/pictures.txt').read()
new=pics.replace(S+'r7/judges/',S+'r8/judges/')
def sub(a,b):
    global new
    assert new.count(a)==1,(new.count(a),a[:60]); new=new.replace(a,b)
sub("- she-wears-the-set-kiss.jpg : the same moment on another page, in reading order; the last pictures show another piece being put on her from a tray (ear, neck, wrist)",
"""- swipe-on-her-navy.jpg : a thumb drawn sideways across her photograph at the ear, the neck or the wrist changes that piece on her: a line runs with the thumb, on one side of it she wears the next piece, and the prices follow. The page shows this once by itself after the poster. the-tray-pearl.jpg : a tap on her ear, neck or wrist (or on its name under her) opens the row of all pieces for that place, "Take off" first
- she-wears-the-set-kiss.jpg : the same moment on another page, in reading order; the last pictures show another piece being put on her from the row""")
sub("the wrist check opened from the bag; wrist-check-molten-360x640.jpg : first screen and wrist check of a rigid bangle on a small phone","the wrist check opened from the bag; wrist-check-carre-360x640.jpg : the wrist check and its answers, then the bag with two and with three pieces, on a small phone")
sub("- names-at-the-end.jpg","""- the-day-it-comes-15-pages.jpg : further down, the delivery time stands behind the piece on its own set; pincode-and-photographs-navy.jpg : a pincode typed there (the heading turns into the date), a wrong one, one without cash on delivery, and what a tap on each large picture opens
- the-rating-15-pages.jpg : the shop's rating across her photograph with one real review; three-years-seven-days-15-pages.jpg : the assurance on the plating and the days to report a fault, above and below the piece's close-up
- names-at-the-end.jpg""")
for who in ('art','shopper'):
    s=open(S+f'out/briefs7/{who}.txt').read()
    assert s.count(pics.strip())==1,who
    s=s.replace(pics.strip(),new.strip()); assert 'r7/' not in s
    import os; os.makedirs(S+'out/briefs8',exist_ok=True)
    open(S+f'out/briefs8/{who}.txt','w').write(s); print(who,len(s.split()))
open(S+'out/briefs8/pictures.txt','w').write(new)
