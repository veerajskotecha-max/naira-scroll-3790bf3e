"""Page files whose name no piece carries any more make room for the new ones (as in every change before); pictures stay."""
import json,os,glob
R='S/quick/'; ix=json.load(open(R+'src/data/calm/index.json')); on={p['page'] for p in ix['pieces']}
f=[x for x in glob.glob(R+'public/assets/j/d/*.json') if os.path.basename(x)[:-5] not in on]
assert len(f)<=len(on) and all(os.path.exists(R+f'public/assets/j/d/{n}.json') for n in on)
for x in f: os.remove(x)
print(len(f),'old page files gone,',len(glob.glob(R+'public/assets/j/d/*.json')),'there,',len(on),'named')
