"""python3 stage_notes.py   puts the trial into the notes folder: components, the made-up shop, the scripts, the pictures it uses. Copies only, deletes nothing."""
import json, os, re, shutil
S='S/'; T=S+'trial/'; N='/home/user/naira-scroll-3790bf3e/docs/showpiece/colour/'
PICS='colour fields cut data doors2 jewel opening shade people tone warm face ground whole clasp chain family mauve pool prep2 prep_lib seg herself matte metal contact grid20 sheet audit judges stage_notes'.split()
RUN='poses see round firsts mid bags rails load run carry nine hands held stuck wide list count wordrace cover dockpic audit parts closer rub leg film act frame2 dockfit seam seam2 pack serve'.split()
SH='group.sh build.sh shots7.sh shots8.sh round5.md'.split()
SET='moment bagrun bags2 some low extra calm pinfit none sheet rupee'.split(); SETP='arms ears mock strip tidy letters grid'.split()
DATA='near.json opening.json openings.json jewel.json whole.json face.json ground.json people.json poses.json kinds.json skin.json shapes.json match.json'.split()
def put(a,b,text=True):
    os.makedirs(os.path.dirname(b),exist_ok=True)
    if text: open(b,'w').write(open(a).read().replace(S,'S/').replace(S.rstrip('/'),'S'))
    else: shutil.copyfile(a,b)
n=0
put(S+'notes/README.md',N+'README.md')
for f in sorted(os.listdir(S+'mirror/src/components/colour')): put(S+'mirror/src/components/colour/'+f,N+'colour/'+f); n+=1
for f in ('index.html','vite.config.ts','src/Trial.tsx','src/main.tsx','src/colour.json','src/reviews.json','src/stubs/scene.ts'): put(T+'app2/'+f,N+'app/'+f); n+=1
for f in sorted(os.listdir(T+'app2/public/fonts')): put(T+'app2/public/fonts/'+f,N+'app/public/fonts/'+f,False); n+=1
for f in [p+'.py' for p in PICS]+[r+'.cjs' for r in RUN]+SH+DATA:
    if os.path.exists(T+f): put(T+f,N+'kit/'+f); n+=1
    else: print('not there',f)
for f in ['set/'+x+'.cjs' for x in SET]+['set/'+x+'.py' for x in SETP]+['set/arms.json','set/ears.json','set/necks.json']:
    if os.path.exists(T+f): put(T+f,N+'kit/'+f); n+=1
    else: print('not there',f)
for f in ('set.html','src/test/sets.ts'): put(T+'app2/'+f,N+'app/'+f); n+=1
used=[x for x in json.load(open(T+'page.json')) if x['as'].startswith('p/')]
for x in used: put(x['path'],N+x['as'],False); n+=1
print(n,'files',len(used),'pictures')
