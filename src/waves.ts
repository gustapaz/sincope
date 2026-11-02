const COLORS = ["#bc5e3e", "#65846a", "#748bbd", "#bd8e2c", "#ad778d"];
export class Waves {
  private frame = 0;
  private note = 2;
  private observer: ResizeObserver;
  constructor(
    private canvas: HTMLCanvasElement,
    private reduced: () => boolean,
  ) {
    this.observer = new ResizeObserver(() => this.draw(0));
    this.observer.observe(canvas);
    this.draw(0);
  }
  pulse(note: number) {
    cancelAnimationFrame(this.frame);
    this.note = note;
    if (this.reduced()) {
      this.draw(0.3);
      return;
    }
    const start = performance.now();
    const tick = (time: number) => {
      const t = (time - start) / 800;
      this.draw(Math.max(0, 1 - t));
      if (t < 1) this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }
  draw(energy: number) {
    const rect = this.canvas.getBoundingClientRect(),
      dpr = Math.min(devicePixelRatio || 1, 2);
    if (rect.width === 0 || rect.height === 0) return;
    const width = Math.round(rect.width * dpr),
      height = Math.round(rect.height * dpr);
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.strokeStyle = COLORS[this.note];
    ctx.lineWidth = 0.8;
    const w = rect.width,
      h = rect.height;
    for (let line = 0; line < 30; line++) {
      ctx.beginPath();
      ctx.globalAlpha = 0.18 + energy * 0.28;
      for (let i = 0; i <= 160; i++) {
        const x = i / 160,
          window = Math.sin(x * Math.PI),
          phase = line * 0.09;
        const y =
          h * 0.47 +
          Math.sin(x * Math.PI * 2 + phase + energy * 1.3) *
            window *
            (h * 0.15 + line * 2) *
            (1 + energy * 0.35) +
          Math.cos(x * Math.PI * 4 + phase) * window * energy * 20;
        if (i === 0) ctx.moveTo(x * w, y);
        else ctx.lineTo(x * w, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  stop() {
    cancelAnimationFrame(this.frame);
    this.draw(0);
  }
  destroy() {
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
  }
}
