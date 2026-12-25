"""Photos for the trial: the shop's own, resized and packed. Nothing drawn."""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter
from concurrent.futures import ThreadPoolExecutor
A={p['handle']:p for p in json.load(open('catalogue.json'))}
OUT='app/public/p'; FAM=['navy','rouge','pink','amethyst','noir','crystal']
FAMH=[c+'-baguette-bracelet' for c in FAM]+['crystal-baguette-bracelet-silver']
from pool import EAR,NECK,HAND
def alt(p,u): return (p.get('galleryAlt') or {}).get(u.split('?')[0],'')
def get(u,f):
    if not os.path.exists(f) or os.path.getsize(f)<2000: subprocess.run(['curl','-s','--max-time','40','-H','Accept: image/jpeg','-o',f,u],check=True)
def save(src,dst,w,q=80,box=None):
    im=Image.open(src).convert('RGB')
    if box: im=im.crop(tuple(round(b*s) for b,s in zip(box,(im.width,im.height)*2)))
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(dst,'WEBP',quality=q,method=6); return os.path.getsize(dst)
