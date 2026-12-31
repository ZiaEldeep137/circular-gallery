# Circular Gallery Preview

A circular gallery preview built with HTML, CSS, JavaScript, and WebGL, recreating the transition from a CSS Effect Style reel.

## What it does

- A large fixed circular viewer in the center of a dark teal glass panel, with a thin light rim and a subtle fisheye bulge
- Eleven small circular thumbnails standing upright on a 270-degree arc around the viewer, with a gap at the bottom
- Round outline arrow buttons under the viewer with three pagination dots between them; the active dot is brighter and larger
- No autoplay: each image stays perfectly still until an arrow is pressed
- The pressed arrow flashes with a white glow

## The transition

The circle itself never moves. Inside it, a WebGL fragment shader spirals the current image into a vortex toward the center with swirl and motion blur, crossfades to the next image inside the distortion, then unwinds and settles flat again over about 1.2 seconds with ease-in-out timing. At the same time, slightly delayed, the thumbnails advance one step around the arc: clockwise for the left arrow, counterclockwise for the right, with a new thumbnail fading in at one end of the arc and the last one fading out at the other.

## Run it

Open `index.html` in any browser. No build step and no dependencies. Images are loaded from Unsplash.
