/*
  PREVIEW ONLY (look "c", lib/look.ts). Where a piece's stone is in its own
  photograph, so a colour's mark can be that photograph, cut close: the file's
  name, then the square to cut, in the photo's own pixels [left, top, side].

  The rule for every square: ONE stone fills it, edge to edge. No prong, no
  gap, no neighbouring stone, no background. Each was placed on the stone's
  colour by a script, tightened, then checked by eye (23 Dec 2026).

  A piece whose stones are too small for that is not listed, and neither is
  any metal or pearl: their mark is the colour's general swatch
  (lib/stonePhoto.ts). A photo replaced since has a new name, so it simply has
  no square either.
*/
export const STONE_CROPS: Readonly<Record<string, readonly [number, number, number]>> = {
  "amethyst-baguette-bracelet-04.jpg": [10, 852, 110], // amethyst-baguette-bracelet: violet
  "amethyst-carre-bracelet-04.jpg": [118, 850, 129], // amethyst-carre-bracelet: violet
  "amethyst-filament-bracelet-silver-04.jpg": [979, 859, 114], // amethyst-filament-bracelet-silver: violet
  "amethyst-riviere-bracelet-04.jpg": [588, 781, 54], // amethyst-riviere-bracelet: violet
  "amethyst-riviere-classique-bracelet-04.jpg": [223, 884, 93], // amethyst-riviere-classique-bracelet: violet
  "aqua-heart-drops-silver-scale.jpg": [1098, 1302, 90], // aqua-heart-drops-silver: aqua
  "2cfe7170-1667-4f9c-b0fb-bdfc941528ab.jpg": [614, 512, 102], // baguette-eternity-band: Amethyst
  "af259fb9-85af-427c-b280-ceccc26fc85f.jpg": [506, 652, 50], // baguette-eternity-band: Emerald
  "2507ca8a-c3d5-4e1f-9184-3ea46ce1631d.jpg": [598, 617, 108], // baguette-eternity-band: Ruby
  "1d6e2afc-d943-4530-a5c9-c044ee6b187d.jpg": [758, 697, 46], // baguette-huggies: Amethyst
  "bff78c83-b184-47e8-a791-5454d010026b.jpg": [820, 696, 44], // baguette-huggies: Emerald
  "c7f34dc2-d7c5-4aac-aad8-1c87ff3f2925.jpg": [812, 682, 42], // baguette-tennis-bracelet: Emerald
  "608b5c38-74e0-4aeb-99d9-35f4b34c07e4.jpg": [512, 722, 64], // baguette-tennis-bracelet: Ruby
  "blush-carre-bracelet-04.jpg": [578, 507, 108], // blush-carre-bracelet: pink
  "hf_20261021_081012_6a56d25a-965c-4e50-9351-8e791ee043a8.png": [848, 894, 121], // blush-cluster-ring: pink
  "hf_20261021_080605_1156a373-13e9-4364-a7df-16bc5d816e4e.png": [1730, 1179, 123], // blush-station-bracelet: pink
  "cc0216ff-c115-4a94-9846-c50d7a219e9d.jpg": [692, 493, 44], // bougainvillea-vine-bracelet: Fuchsia
  "4e4babbd-c736-4eea-89b9-73037211732f.jpg": [367, 576, 121], // emerald-carre-bracelet: green
  "67a9a867-ec89-4288-ae31-abae55c188b2.jpg": [924, 619, 186], // emerald-deco-hoops: green
  "23919771-9988-4795-a4ae-b9ccc71d502f.jpg": [699, 580, 48], // emerald-halo-c-hoops: green
  "emerald-square-ear-cuff_4_macro.jpg": [663, 981, 231], // emerald-square-ear-cuff: green
  "fish-drop-earrings-01.jpg": [745, 482, 84], // fish-drop-earrings: Blue
  "lilac-carre-bracelet-04.jpg": [362, 882, 121], // lilac-carre-bracelet: violet
  "lilac-flutter-studs-03.jpg": [765, 883, 153], // lilac-flutter-studs: violet
  "navy-baguette-bracelet-04.jpg": [151, 873, 93], // navy-baguette-bracelet: blue
  "navy-ovale-bracelet-04_165c5d81-9a66-4404-927d-6b623f9ea8bc.jpg": [580, 787, 68], // navy-ovale-bracelet: blue
  "navy-riviere-classique-bracelet-04.jpg": [240, 876, 93], // navy-riviere-classique-bracelet: blue
  "noir-carre-bracelet-04.jpg": [572, 719, 129], // noir-carre-bracelet: black
  "noir-riviere-bracelet-silver-04.jpg": [564, 728, 93], // noir-riviere-bracelet-silver: black
  "pink-baguette-bracelet-04.jpg": [16, 853, 103], // pink-baguette-bracelet: pink
  "pink-riviere-classique-bracelet-04.jpg": [240, 876, 93], // pink-riviere-classique-bracelet: pink
  "rose-verdant-band-4.jpg": [885, 917, 55], // rose-verdant-band: green
  "rouge-baguette-bracelet-04.jpg": [160, 840, 93], // rouge-baguette-bracelet: red
  "rouge-filament-bracelet-04.jpg": [975, 875, 110], // rouge-filament-bracelet: red
  "rouge-ovale-bracelet-04.jpg": [732, 666, 82], // rouge-ovale-bracelet: red
  "rouge-riviere-bracelet-04.jpg": [384, 831, 106], // rouge-riviere-bracelet: red
  "rouge-riviere-classique-bracelet-04.jpg": [730, 812, 72], // rouge-riviere-classique-bracelet: red
  "sapphire-carre-bracelet-04.jpg": [362, 568, 121], // sapphire-carre-bracelet: blue
  "verdant-circlet-studs-0_45d95fdc-6489-4cc0-b2ee-a407149df50e.jpg": [1097, 605, 107], // verdant-circlet-studs: green
  "dbbb569d-6663-4803-9963-829e2824789e.jpg": [599, 584, 84], // verdant-cushion-studs: green
  "hf_20260807_193030_5a9252be-61ad-41d8-b412-31422860c3b5.png": [480, 452, 80], // verdant-drop-earrings: green
  "verdant-eternity-band-2.jpg": [523, 1030, 80], // verdant-eternity-band: green
  "verdant-filament-bracelet-04.jpg": [574, 764, 93], // verdant-filament-bracelet: green
  "verdant-ovale-bracelet-04.jpg": [732, 666, 82], // verdant-ovale-bracelet: green
};
