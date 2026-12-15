# Video

## What counts as a video

- A still photo zooming, pulsing, or bouncing up and down is not a video. the user rejected both a zoompan version and a bouncing photo version with those words.
- A real video has the characters moving: dancing, laughing, hugging, blowing out candles, cutting the cake. The people change pose and expression, and confetti falls.
- Faces must stay cartoon and must not change frame to frame into realistic faces. the user's wording: the faces in the photo were correct, the video messed them up, that is why he wanted it more cartoon, so it is not creepy and changing.
- If the video tool drifts to realistic faces, redraw the reference as a flat 2D cartoon first: very simple cartoon faces, bold outlines, flat colors, no realistic skin. Then animate that flat version. Simple faces are less likely to drift.
- Keep the pictures of them looking like them: mom with glasses, headscarf, crown and sash, the user with dark curly hair, stubble and a green hoodie, Pishi orange, Hapu white with a short nose, folded ears and an orange collar.

## Length, no looping

- A video is at least 20 seconds. The video tool makes about 10 seconds per clip, so stitch distinct clips together.
- Never loop one clip to reach the length. Make a second distinct clip from the same reference, with a different action, for example first dancing and celebrating, then blowing out the candles and cutting the cake together, and stitch the two.
- If a video generation call fails with invalid arguments, do not repeat it unchanged. Make the second clip from the same reference image with the new action text instead.

## Photos in between the animation

- Put the first photo first, so it is clear it is them. the user asked for this after the flat cartoon lost some likeness.
- Put new celebration photos in between the animation, 3 seconds each: the first photo, then the dancing animation, then the blowing candles photo, then the cake animation, then the cutting cake photo, the dancing photo, and the gifts photo. That order is 35 seconds with the song from second 20 to second 55.
- Scratch and intermediate files go on the main disk under the home directory, never in /tmp.

## Full screen

- The first videos were landscape 1280 by 720, so the portrait photo sat in the middle with black bars on the sides and looked small.
- Deliver full screen vertical video, 720 by 1280, filling the phone, with no black bars. Rebuild every segment to fill 720 by 1280, scaling to cover and cropping to the frame, then concat, then add the song.
- The standing delivery format, 1280 by 720, H.264 High profile, yuv420p, AAC stereo, and +faststart, with a probe before sending, still applies to the video codec. The frame size is the part that changes when he asks for full screen on a phone.
- Use a new filename for a re-encode, so his client does not serve a cached broken copy.
