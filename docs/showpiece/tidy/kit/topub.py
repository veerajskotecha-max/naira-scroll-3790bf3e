# The pairs of screens, saved light for the page. No customer names are on any of these eight screens.
from PIL import Image
import os
os.makedirs('pub/img',exist_ok=True)
J=[('top','top',0),('under','under',0),('bag-one','bag-one',0),('bag-three','bag-three',0),('bag-gift','bag-gift',0),('strip','strip',0),('top-w','top',1),('bag-w','bag-three',1)]
for out,src,wide in J:
    for t in ('before','after'):
        i=Image.open(f"pair/{t}{'-w' if wide else ''}/{src}.png").convert('RGB'); w=1800 if wide else 780
        i.resize((w,round(i.height*w/i.width)),Image.LANCZOS).save(f'pub/img/{out}-{t}.jpg',quality=84,optimize=True,progressive=True)
print(sum(os.path.getsize('pub/img/'+f) for f in os.listdir('pub/img'))//1024,'KB')
