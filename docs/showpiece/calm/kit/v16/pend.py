"""Pendants and stations on her as large as the shop states, each held where it hangs; chain and skin stay hers. PYTHONPATH=py:r25 python3 r25/pend.py -> n1/on/<h>.png (laid-on ones, always from q/on-before16) and r25/n/<h>.png (whole photos, read by w1/sheets.py)"""
import sys,os,json; sys.path[:0]=['py','r25']
import cv2,numpy as np
from pinch import pinch,hang
R=json.load(open('../all/roles.json')); hs=lambda h: cv2.imread(next(f for f in (f"../all/hs/{h}-{R[h]['h']}.png",f"../stones/all/{h}__{R[h]['h']}.jpg") if os.path.exists(f)))
D={ # (anchor, middle, half axes, factor, turn, how far out the skin gives) or stations (middle, half axes, factor, out)
'petite-heart-trio-necklace':[((545,771),(545,772),(50,33),.65,5,2.5)],'molten-solitaire-pendant':[((547,830),(551,880),(41,60),.72,0,2.1)],
'heartline-paperclip-necklace':[((x,y),(14,15),.72,1.42) for x,y in ((313,677),(343,706),(378,728),(415,743),(456,738),(496,718),(529,690),(563,663))],
'cushion-bezel-pendant':[((500,681),(500,714),(29,40),.78,0,2.1)],'lumiere-oval-solitaire-pendant':[((500,755),(500,806),(38,60),.73,0,2.1)],'petite-pear-solitaire-necklace':[((495,690),(494,724),(23,43),.82,0,2.1)],
'asscher-solitaire-pendant':[((484,778),(484,817),(26,44),.87,0,2)],'bow-and-heart-gift-set':[((390,818),(390,845),(39,48),.64,0,2.4)],'twin-heart-necklace':[((405,797),(405,798),(30,23),.66,0,2.6)],'prism-pear-drop-necklace':[((514,796),(515,833),(18,53),.54,0,2.7)],'round-bezel-set':[((406,764),(403,794),(29,42),.87,0,2)],
'seven-stone-station-necklace':[((x,y),(14,14),.69,1.7) for x,y in ((362,714),(391,758),(432,788),(481,816),(531,790),(570,756),(600,712))]}
os.makedirs('r25/n',exist_ok=True)
for h in sys.argv[1:] or D:
    b=f'q/on-before16/{h}.png'; over=os.path.exists(b); I=cv2.imread(b) if over else hs(h); J=I
    for q in D[h]: J=pinch(J,q[0],q[1],q[2],0,q[3]) if len(q)==4 else hang(J,*q)
    cv2.imwrite(f'n1/on/{h}.png' if over else f'r25/n/{h}.png',J)
