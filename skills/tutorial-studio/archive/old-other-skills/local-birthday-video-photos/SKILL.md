---
name: local-birthday-video-photos
description: Make cartoon birthday photos and animated birthday videos for Ramin, his mom, Pishi the cat and Hapu the dog, with a birthday song extracted from YouTube. Use when he asks for cartoony photos of his family, a birthday photo or video for his mom, a birthday song in mp3 from a YouTube link, or a video that puts those photos between animation. Covers identifying the four characters, fixing Hapu, making the birthday clear, keeping faces cartoon and like them, stitching distinct clips without looping, and delivering full screen vertical video.
---

# Birthday Video Photos

## Purpose

Make cartoon photos and animated videos that celebrate Ramin's mom's birthday, with Ramin, his mom, Pishi and Hapu in them, and the birthday song he picks. The outcome is photos that look like them, and a video that is actually animated, at least 20 seconds long, not looped, full screen on a phone.

Provenance: built from Ramin's corrections in the Dec 10 2026 side chat about his mom's birthday photo and video.

## Stop-checks

- Identify every character from his real photos before generating anything. Do not guess a dog or a cat.
- Never let a video redraw faces into realistic ones. If faces morph, stop using that clip and rebuild from a flat cartoon.
- Plan carefully and review frames before sending a video. A video is not sent from a plan or a single frame.
- Never edit a skill file in the same pass as a build. Skill changes go through the parent and the skill batch.

## Routes

- **Photos.** Read references/photos.md in full, then references/verify.md. The failure this prevents is a photo that does not look like them, or Hapu drawn wrong.
- **Song.** Read references/song.md in full, then references/verify.md. The failure this prevents is a wrong cut, or a song that does not play through the video.
- **Video.** Read references/video.md in full, then references/verify.md. The failure this prevents is a moving photo presented as a video, a looped clip, a small landscape video, or faces that morph.
- **Verify.** Read references/verify.md in full before any delivery. The failure this prevents is sending work that was never checked frame by frame.

## Always-apply block

1. Memory first, with 2 to 3 phrasings, before any plan, build, recommendation, or decision. (full text: references/photos.md)
2. Hapu is a white dog with short smooth fur, a slender face, folded ears, dark brown eyes, a pinkish brown nose, light tan patches, an orange collar with a black tag, and a short nose. Never fluffy, never a puppy with tongue out. (full text: references/photos.md)
3. Pishi is a boy, an orange tabby with green eyes and a speckled pink nose. (full text: references/photos.md)
4. Make it clear it is mom's birthday: a large Happy Birthday Mom banner, a crown and a Birthday Mom sash on mom, and a cake with candles that says Happy Birthday Mom. (full text: references/photos.md)
5. Keep faces cartoon and like them. Use a flat 2D cartoon with simple faces when the video tool drifts to realistic faces. (full text: references/video.md)
6. A video is at least 20 seconds, made from distinct clips, never a loop. (full text: references/video.md)
7. Put the first photo first, so it is clear it is them, and put new photos in between the animation. (full text: references/video.md)
8. Deliver full screen vertical video, 720 by 1280, filling the phone, not landscape with black bars. (full text: references/video.md)
9. Write in short plain sentences, no label-and-colon lead-ins, never em dashes in anything he reads. (full text: references/verify.md)
10. Verify every generated image by reading it, and every video by reading frames across its whole length, before presenting it. (full text: references/verify.md)

## Where things live

- This skill: `~/workspace/custom-skills/local-birthday-video-photos/`
- Songs and finished videos for Ramin: `~/workspace/your_files/`
- Generated images: `~/workspace/imagine_media/`
- The first birthday photo that looks most like them: `~/workspace/imagine_media/media-generation-make-it-clear-it-is-my-mom-s-b-0-6f21bebd-3c84-4b58-82e6-b6484cf4e992.webp`
- The flat cartoon redraw of that photo: `~/workspace/imagine_media/media-generation-redraw-this-as-a-flat-2d-carto-0-1833c5a7-37fa-4448-a9ba-79e649ca8a76.webp`

## Pointer list

- references/photos.md: read this when making cartoon photos of Ramin, his mom, Pishi and Hapu, or a birthday photo for his mom.
- references/song.md: read this when extracting a birthday song from YouTube to mp3, or cutting a segment of it.
- references/video.md: read this when making an animated birthday video, stitching clips, or putting photos between animation.
- references/verify.md: read this before sending any photo or video, to check likeness, faces, framing, duration and sound.

## Failure rules

- If a photo or video does not look like them, do not send it as finished. Name what is wrong, fix that class everywhere, and re-check.
- If the video tool morphs faces, do not keep iterating on the same realistic clip. Redraw flat first, then animate the flat version.
- If a video is only a photo moving up and down, do not call it a video. Build real animation, with distinct actions in distinct clips.
- If a delivery would be landscape with black bars when he asked for full screen, rebuild it vertical before sending.
