cd S/trial
python3 jewel.py pearl-legacy-necklace && python3 face.py pearl-legacy-necklace > /dev/null; python3 colour.py > r7/colour.log && python3 shade.py > /dev/null; python3 colour.py > r7/colour.log && bash build.sh && node poses.cjs pearl-legacy-necklace | tail -n 2 && python3 ground.py pearl-legacy-necklace && python3 colour.py > r7/colour.log && bash build.sh
