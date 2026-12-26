cd S/trial/lamp
python3 maps.py navy bold-dome-huggies pearl-legacy-necklace kiss-knot-bangle 2>/dev/null &
python3 maps.py silver two-tone-heart-snake-chain molten-panel-bracelet monochrome-enamel-hoops 2>/dev/null &
python3 maps.py petite-bow-studs prism-pear-drop-hoops lilac-papillon-ring emerald-deco-hoops 2>/dev/null &
python3 maps.py bold-nocturne-drops heart-solitaire-huggies emerald-carre-bracelet 2>/dev/null &
wait
cp out/*-lamp.webp ../app2/public/p/
