# Song

## Extracting the song

- Ramin gives a YouTube link. Identify it with yt-dlp first: title, duration, id. For his mom's birthday song the link was https://youtu.be/GynB8pBrGu4, title Persian Happy Birthday Song - H.F, duration 4:50, id GynB8pBrGu4.
- Extract the full mp3 with yt-dlp and ffmpeg. Save it under `~/workspace/your_files/`, for example `persian-happy-birthday-song.mp3`, 6.7 MB, MP3, 48 kHz stereo, 192 kbps, duration 290.04 seconds.
- Cut the segment he picks with ffmpeg. The first cut was 15 to 30 seconds, 15.0 seconds. He corrected it to 20 to 40 seconds, 20.0 seconds. That 20 to 40 cut is the current chosen segment for short videos.
- For a longer video, take the audio from the same start point and extend it to the video length, for example 20 to 55 seconds for a 35 second video, so the song runs the whole video with no looping.
- Keep the song file names distinct and dated by their cut, so a superseded cut is never used by mistake.
- Deliver an mp3 or a video with the song in it on its own line as a sandbox markdown attachment, with a complete sentence before it ending in a period.
