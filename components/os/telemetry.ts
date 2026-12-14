// Shared, mutable frame stats. The backdrop writes them every frame and the HUD
// samples them on its own clock, so neither re-renders React per frame.
export const telemetry = {
  fps: 0,
  frame: 0,
  cam: { x: 0, y: 0, z: 0 },
  landmark: '',
}
