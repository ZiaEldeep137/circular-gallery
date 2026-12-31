# Circular Gallery Preview

A circular gallery preview built with HTML, CSS, and JavaScript, inspired by a CSS Effect Style reel.

## What it does

- A large circular viewer in the center showing one landscape image at a time
- Small circular thumbnails under the viewer; click any thumbnail to jump to that image
- Left and right arrows to move between the three images, wrapping around at the ends
- A smooth fade and scale transition when the image changes
- Two code panels under the gallery showing real excerpts from this project's CSS and JavaScript

## How it works

The viewer is a fixed-size div with `border-radius: 50%` and `overflow: hidden`, so the image inside is clipped into a circle. The thumbnails use the same trick at a smaller size, and the active thumbnail gets a highlighted border. JavaScript keeps an array of images and a current index; the arrows and thumbnails call the same `showImage` function, which fades the current image out, swaps the source, and fades back in.

## Run it

Open `index.html` in any browser. No build step and no dependencies. Images are loaded from Unsplash.
