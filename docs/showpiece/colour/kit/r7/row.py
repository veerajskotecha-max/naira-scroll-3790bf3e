"""python3 r7/row.py <out.jpg> <pictures...>  puts pictures side by side"""
import sys
sys.path.insert(0, "py")
from PIL import Image

out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert("RGB") for f in files]
o = Image.new("RGB", (sum(i.width for i in ims) + 12 * (len(ims) - 1), max(i.height for i in ims)), "white")
x = 0
for i in ims:
    o.paste(i, (x, 0))
    x += i.width + 12
o.save(out, quality=90)
print(out, o.size)
