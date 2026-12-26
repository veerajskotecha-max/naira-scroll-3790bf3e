import json,sys; from PIL import Image,ImageDraw
d,out,n,sz=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); Q=sys.argv[5:]; A=json.load(open(d+'/at.json')); Q=Q or list(A); hh=int(sz*1.25)
W=Image.new('RGB',(n*(sz+4),-(-len(Q)//n)*(hh+4)),'#88a')
for i,q in enumerate(Q):
    x,y=A[q]; im=Image.open(d+'/'+q.replace(':','-')+'.png').convert('RGB'); H=int(im.height*sz/im.width); im=im.resize((sz,H)); g=ImageDraw.Draw(im); g.ellipse((x*sz-sz*.07,y*H-sz*.07,x*sz+sz*.07,y*H+sz*.07),outline='red'); im=im.crop((0,0,sz,hh)); ImageDraw.Draw(im).text((3,3),str(i),fill='blue'); W.paste(im,((i%n)*(sz+4),(i//n)*(hh+4)))
W.save(out,quality=88); print(W.size)
