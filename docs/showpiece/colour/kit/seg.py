"""What stands out in a photo, by a local model (no photo leaves this machine). python3 seg.py out-name=path[:x0,y0,x1,y1] …"""
import sys; sys.path[:0]=['py','py3']
import numpy as np, onnxruntime as ort, time
from PIL import Image
o=ort.SessionOptions(); o.intra_op_num_threads=4; o.enable_cpu_mem_arena=False; o.enable_mem_pattern=False
s=ort.InferenceSession('models/birefnet.onnx',o,providers=['CPUExecutionProvider']); i=s.get_inputs()[0]
M=np.array([.485,.456,.406],np.float32); D=np.array([.229,.224,.225],np.float32)
for a in sys.argv[1:]:
    n,p=a.split('=',1); box=None
    if ':' in p: p,b=p.rsplit(':',1); box=[float(v) for v in b.split(',')]
    im=Image.open(p).convert('RGB'); W,H=im.size; q=(0,0,W,H) if not box else (int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H))
    c=im.crop(q); x=((np.asarray(c.resize((1024,1024),Image.LANCZOS),np.float32)/255-M)/D).transpose(2,0,1)[None].astype(np.float32); t=time.time()
    y=s.run(None,{i.name:x})[-1][0,0]; y=1/(1+np.exp(-y)) if y.min()<0 or y.max()>1 else y
    m=Image.fromarray((np.clip(y,0,1)*255).astype(np.uint8)).resize(c.size,Image.LANCZOS); f=Image.new('L',(W,H),0); f.paste(m,q[:2]); f.save(f'seg/{n}.png'); print(n,round(time.time()-t,1),'s',round(float(y.mean()),3),flush=True)
