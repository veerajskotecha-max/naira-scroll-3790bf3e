# bash r7/firstrun.sh <key> [key…]   everything that hangs on a first screen, in its order
cd S/trial
python3 jewel.py "$@" && python3 face.py "$@" > /dev/null 2>&1; python3 colour.py > r7/colour.log && python3 shade.py > /dev/null; python3 colour.py > r7/colour.log && bash build.sh && node poses.cjs $(echo "$@" | tr ' ' ',') | tail -n 3 && python3 ground.py "$@" && python3 colour.py > r7/colour.log && bash build.sh
