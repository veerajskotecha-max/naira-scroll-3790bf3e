# Round 5: what goes in (components in S/next/src/components/colour, app in S/trial/app2)
Scores of round 4: shopper 7.2, art director 7.8, phone engineer 7.0 (robust 7.2, cheap Android 6.8, iPhone 6.3, loading 7.1, access 8.0)

## Phone engineer (report in, 25 Dec)
 1 Stage 189,268,330 + css 88,99: laid = min(rest.pose.w, 1288/devicePixelRatio) as width (268) and base of poseOf (330), not 333/384; Glint only while there is one sheet (memory on iPhone)
 2 Page 136: after cart.add set on:false for all three places
 3 Bag 211-226: free.current = performance.now()+500 as first line of add and remove (double taps)
 4 Stage 549, css 103, bits 38: her.mini placeholder under both pictures; retry with growing pauses
 5 Stage 377 `drawn && n < .5 ? 0`, 400 `n > 0 && (!drawn || (!!face && n >= .5))`, 401 `n >= 1 || drawn ? "none"`: paint her photo under the canvas first
 6 Page 49-71,144: setReady(false), setCalmed(false) when the page changes; Stage 497: drop once, count a scroll only when scrollY > 8
 7 Stage 407: --fold is read nowhere: delete; Roll 15: translateY instead of translate3d
 8 Trial 200: same piece / same family from the bag: replaceState + setHandle if colour differs + scrollTo(0,0), no second history entry
 9 index.html 15,28: background on html only, not on body (cover jewel vanishes in one frame)
 Later, for the shop: 10 useBackToClose double back (live hook: note only), 11 `weak` kept at module level, 12 Photos: ignore the pull while visualViewport.scale > 1.02
 Unsure: createImageBitmap for WebGL photos; draw once unseen at the end of photos()

## Shopper + art director: see the summary (sums add up; 719 LESS; adds Rs x; Bigger?; COD always; pincode in bag; tint without skin hue; clean dome/pearl cut-outs;
   colour window on the pendant; lower page four rows; Nocturne two lines; Molten 90%; Deco 1.3; Pearl word up 40; Pink darker; chain over the photo; seams 1px; photo opens on the filling one)
