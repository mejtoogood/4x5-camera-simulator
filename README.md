# Field Camera Simulator

An interactive, offline-capable playground for exploring the movements of a 4×5 view camera. Drag the scene to orbit, or drag the ground glass to pan and tilt the camera. Change the controls to explore camera movements.

## Run locally

Serve this directory over HTTP, for example `python -m http.server 8000`, then open `http://localhost:8000`. The service worker requires localhost or HTTPS. Once loaded, the app can be installed and used offline. No build step or third-party runtime is required.

## Model

The simulator uses a 127 × 101.6 mm film area and an ideal thin lens. The scene is upright for easy composition. Front tilt and swing rotate the plane of focus; the depth-of-field planes use a 0.1 mm circle of confusion. The image blur is illustrative, and lens coverage and rear movements are not modelled.

Run `node test-optics.js` to check the camera calculations.



