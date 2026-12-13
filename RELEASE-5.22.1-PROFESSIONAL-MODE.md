# JARVIS PRIME 5.22.1 — Professional Mode Flow

## Changes
- Voice command activates mode after server-side owner verification without opening the PRIME modal or waiting for a button click.
- Adds an app-wide oxblood/copper steampunk theme, a red screen-wide scan line and a brief activation banner.
- JARVIS says only `Modalità professionista attivata.`; the randomly selected track name is never spoken by JARVIS.
- Keeps the 50/50 selection between official Spotify embeds for The Avengers (Alan Silvestri) and Back In Black (AC/DC). Voice flow inserts the embed after the spoken acknowledgement; manual activation inserts it from the click handler.
- The Spotify iframe is moved to a persistent page-level dock outside the PRIME modal. Closing the Command Center does not stop music.
- The explicit voice command `Jarvis, esci dalla modalità professionista`, PRIME Emergency Stop, or owner-session revocation stops/removes the player.
- No new Secret or D1 migration.

## Browser/Spotify limitation
The official Spotify embed uses `autoplay=1` and iframe autoplay permission. Browser, Spotify, account, regional and autoplay policies may still block audio and show Play. A web page cannot override those policies. No copyrighted audio is bundled or hosted.

## Verification scope
Tests cover voice routing, owner gate, the global theme/sweep, persistent dock lifecycle, 50/50 track selection and post-TTS start. Playback must be verified on the published site and browser. A full navigation/reload unloads the embed; simply closing the PRIME modal does not.
