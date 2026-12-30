// Falling snow. Edit the settings, save, then reload the page.

const SNOW = {
  enabled: true,
  count: 120,        // number of flakes
  minSize: 2,        // square size in pixels
  maxSize: 4,
  minSpeed: 20,      // fall speed in pixels per second
  maxSpeed: 60,
  sway: 12,          // side to side drift in pixels
  wind: 0,           // positive blows right, negative blows left
  color: "#ffffff",
  opacity: 0.85,     // 0 to 1
};

(() => {
  if (!SNOW.enabled) return;
  const canvas = make("canvas");
  // sits on top of everything but lets clicks pass through
  canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999";
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  addEventListener("resize", resize);
  resize();

  const between = (a, b) => a + Math.random() * (b - a);
  const flakes = Array.from({ length: SNOW.count }, () => ({
    x: between(0, innerWidth),
    y: between(0, innerHeight),
    size: Math.round(between(SNOW.minSize, SNOW.maxSize)),
    speed: between(SNOW.minSpeed, SNOW.maxSpeed),
    phase: between(0, Math.PI * 2),
  }));

  let previous = performance.now();
  function draw(now) {
    const seconds = Math.min((now - previous) / 1000, 0.1);
    previous = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = SNOW.color;
    ctx.globalAlpha = SNOW.opacity;
    for (const f of flakes) {
      f.y += f.speed * seconds;
      f.x += SNOW.wind * seconds;
      // back to the top (or other side) once off screen
      if (f.y > canvas.height) {
        f.y = -f.size;
        f.x = between(0, canvas.width);
      }
      f.x = (f.x + canvas.width) % canvas.width;
      const drift = Math.sin(now / 1000 + f.phase) * SNOW.sway;
      ctx.fillRect(Math.round(f.x + drift), Math.round(f.y), f.size, f.size);
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
