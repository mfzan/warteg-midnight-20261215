// Procedural flat-illustration renderer. Every prop is drawn from shapes so
// both panels share one source of truth and a difference is a small mutation
// (gone / recoloured / flipped / grown / moved) applied to the right panel.

const INK = "rgba(20,16,40,0.55)";

function shape(ctx, fill, draw) {
  ctx.beginPath();
  draw();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = INK;
  ctx.stroke();
}
const circle = (ctx, x, y, r, fill) =>
  shape(ctx, fill, () => ctx.arc(x, y, r, 0, Math.PI * 2));
const ellipse = (ctx, x, y, rx, ry, fill, rot = 0) =>
  shape(ctx, fill, () => ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2));
const rect = (ctx, x, y, w, h, fill, r = 4) =>
  shape(ctx, fill, () => ctx.roundRect(x - w / 2, y - h / 2, w, h, r));
const tri = (ctx, x, y, w, h, fill) =>
  shape(ctx, fill, () => {
    ctx.moveTo(x, y - h / 2);
    ctx.lineTo(x - w / 2, y + h / 2);
    ctx.lineTo(x + w / 2, y + h / 2);
    ctx.closePath();
  });

function starPath(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
}

const DRAW = {
  moon(ctx, s, c) {
    shape(ctx, c, () => {
      ctx.arc(0, 0, s, Math.PI * 0.32, Math.PI * 1.68);
      ctx.quadraticCurveTo(s * 0.55, 0, Math.cos(Math.PI * 0.32) * s, Math.sin(Math.PI * 0.32) * s);
      ctx.closePath();
    });
    circle(ctx, -s * 0.42, s * 0.3, s * 0.13, "rgba(0,0,0,0.14)");
    circle(ctx, -s * 0.55, -s * 0.35, s * 0.1, "rgba(0,0,0,0.14)");
  },
  sun(ctx, s, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 1.15, Math.sin(a) * s * 1.15);
      ctx.lineTo(Math.cos(a) * s * 1.55, Math.sin(a) * s * 1.55);
      ctx.stroke();
    }
    circle(ctx, 0, 0, s, c);
    circle(ctx, -s * 0.3, -s * 0.1, s * 0.1, INK);
    circle(ctx, s * 0.3, -s * 0.1, s * 0.1, INK);
  },
  star(ctx, s, c) { starPath(ctx, 0, 0, s); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke(); },
  lantern(ctx, s, c) {
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -s * 1.9); ctx.lineTo(0, -s * 0.9); ctx.stroke();
    ellipse(ctx, 0, 0, s * 0.78, s, c);
    ctx.strokeStyle = "rgba(20,16,40,0.35)"; ctx.lineWidth = 1.6;
    for (const k of [-0.45, 0, 0.45]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * s + 2, s, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rect(ctx, 0, -s * 1.02, s * 0.7, s * 0.24, "#8a5a3b", 2);
    rect(ctx, 0, s * 1.02, s * 0.7, s * 0.24, "#8a5a3b", 2);
    ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, s * 1.14); ctx.lineTo(0, s * 1.6); ctx.stroke();
  },
  lamp(ctx, s, c) {
    rect(ctx, 0, s * 0.5, s * 0.22, s * 2.1, "#3b3b58", 2);
    const glow = ctx.createRadialGradient(0, -s * 0.8, 2, 0, -s * 0.8, s * 1.7);
    glow.addColorStop(0, "rgba(255,217,122,0.55)");
    glow.addColorStop(1, "rgba(255,217,122,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -s * 0.8, s * 1.7, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 0, -s * 0.8, s * 0.52, c);
    tri(ctx, 0, -s * 1.45, s * 1.5, s * 0.7, "#3b3b58");
  },
  awning(ctx, s, c) {
    for (let i = 0; i < 9; i++) {
      const x = -s + (i + 0.5) * ((2 * s) / 9);
      shape(ctx, i % 2 ? "#fff6e8" : c, () => {
        ctx.moveTo(x - s / 9, -s * 0.16);
        ctx.lineTo(x + s / 9, -s * 0.16);
        ctx.lineTo(x + s / 9 + 6, s * 0.2);
        ctx.arc(x + 3, s * 0.2, s / 9, 0, Math.PI);
        ctx.lineTo(x - s / 9, -s * 0.16);
        ctx.closePath();
      });
    }
  },
  sign(ctx, s, c) {
    rect(ctx, 0, 0, s * 2.1, s * 0.95, "#2c1e3f", 8);
    ctx.strokeStyle = c; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-s * 0.98, -s * 0.4, s * 1.96, s * 0.8, 6); ctx.stroke();
    ctx.fillStyle = c;
    ctx.font = `900 ${s * 0.52}px Georgia, serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("★ OPEN ★", 0, 2);
  },
  cat(ctx, s, c) {
    ellipse(ctx, 0, s * 0.35, s * 0.72, s * 0.55, c);            // body
    circle(ctx, -s * 0.45, -s * 0.35, s * 0.52, c);              // head
    tri(ctx, -s * 0.78, -s * 0.82, s * 0.42, s * 0.5, c);        // ears
    tri(ctx, -s * 0.14, -s * 0.82, s * 0.42, s * 0.5, c);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.26; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(s * 0.65, s * 0.5);
    ctx.quadraticCurveTo(s * 1.35, s * 0.2, s * 1.15, -s * 0.75); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(s * 1.15, -s * 0.75); ctx.lineTo(s * 1.02, -s * 0.5); ctx.stroke();
    circle(ctx, -s * 0.62, -s * 0.4, s * 0.09, INK);             // eyes
    circle(ctx, -s * 0.3, -s * 0.4, s * 0.09, INK);
    tri(ctx, -s * 0.46, -s * 0.18, s * 0.18, s * 0.14, "#ff8fab");
    ctx.strokeStyle = "rgba(20,16,40,0.4)"; ctx.lineWidth = 2;
    for (const k of [-0.15, 0.15, 0.45]) {
      ctx.beginPath(); ctx.moveTo(s * k, -s * 0.05); ctx.lineTo(s * k, s * 0.3); ctx.stroke();
    }
  },
  fish(ctx, s, c) {
    ellipse(ctx, -s * 0.15, 0, s * 0.95, s * 0.52, c);
    tri(ctx, s * 0.95, 0, s * 0.8, s * 1.15, c);
    ctx.save(); ctx.translate(s * 0.95, 0); ctx.rotate(Math.PI / 2);
    ctx.restore();
    circle(ctx, -s * 0.62, -s * 0.14, s * 0.13, "#ffffff");
    circle(ctx, -s * 0.62, -s * 0.14, s * 0.07, INK);
    ctx.strokeStyle = "rgba(20,16,40,0.4)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-s * 0.3, 0, s * 0.34, -1, 1); ctx.stroke();
    tri(ctx, 0, -s * 0.55, s * 0.6, s * 0.45, c);
  },
  bird(ctx, s, c) {
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.22; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-s * 0.5, 0, s * 0.52, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.5, 0, s * 0.52, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  },
  boat(ctx, s, c) {
    shape(ctx, c, () => {
      ctx.moveTo(-s, 0); ctx.lineTo(s, 0); ctx.lineTo(s * 0.68, s * 0.55);
      ctx.lineTo(-s * 0.68, s * 0.55); ctx.closePath();
    });
    rect(ctx, 0, -s * 0.55, s * 0.14, s * 1.15, "#8a5a3b", 2);
    shape(ctx, "#fff6e8", () => {
      ctx.moveTo(s * 0.1, -s * 1.15); ctx.lineTo(s * 0.1, -s * 0.1);
      ctx.lineTo(s * 0.85, -s * 0.1); ctx.closePath();
    });
    shape(ctx, "#ffd97a", () => {
      ctx.moveTo(-s * 0.1, -s * 1.05); ctx.lineTo(-s * 0.1, -s * 0.1);
      ctx.lineTo(-s * 0.7, -s * 0.1); ctx.closePath();
    });
    circle(ctx, -s * 0.4, s * 0.26, s * 0.11, "#ffffff");
    circle(ctx, 0, s * 0.26, s * 0.11, "#ffffff");
    circle(ctx, s * 0.4, s * 0.26, s * 0.11, "#ffffff");
  },
  flag(ctx, s, c) {
    rect(ctx, -s * 0.7, 0, s * 0.16, s * 2, "#8a5a3b", 2);
    shape(ctx, c, () => {
      ctx.moveTo(-s * 0.6, -s * 0.95);
      ctx.quadraticCurveTo(0, -s * 1.25, s * 0.95, -s * 0.8);
      ctx.quadraticCurveTo(0, -s * 0.45, -s * 0.6, -s * 0.3);
      ctx.closePath();
    });
  },
  teapot(ctx, s, c) {
    ellipse(ctx, 0, s * 0.15, s * 0.85, s * 0.68, c);
    shape(ctx, c, () => {
      ctx.moveTo(-s * 0.7, -s * 0.1); ctx.lineTo(-s * 1.35, -s * 0.55);
      ctx.lineTo(-s * 1.2, s * 0.05); ctx.lineTo(-s * 0.75, s * 0.3); ctx.closePath();
    });
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.2;
    ctx.beginPath(); ctx.arc(s * 0.95, s * 0.05, s * 0.42, -1.2, 1.2); ctx.stroke();
    rect(ctx, 0, -s * 0.58, s * 0.7, s * 0.22, c, 4);
    circle(ctx, 0, -s * 0.78, s * 0.16, "#ffd97a");
  },
  cup(ctx, s, c) {
    shape(ctx, c, () => {
      ctx.moveTo(-s * 0.7, -s * 0.5); ctx.lineTo(s * 0.7, -s * 0.5);
      ctx.lineTo(s * 0.5, s * 0.6); ctx.lineTo(-s * 0.5, s * 0.6); ctx.closePath();
    });
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.18;
    ctx.beginPath(); ctx.arc(s * 0.85, 0, s * 0.34, -1.2, 1.2); ctx.stroke();
    ellipse(ctx, 0, -s * 0.5, s * 0.7, s * 0.16, "#6f4e37");
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-s * 0.25, -s * 0.95);
    ctx.quadraticCurveTo(-s * 0.45, -s * 1.2, -s * 0.25, -s * 1.45); ctx.stroke();
  },
  bowl(ctx, s, c) {
    shape(ctx, c, () => {
      ctx.moveTo(-s, -s * 0.25); ctx.lineTo(s, -s * 0.25);
      ctx.quadraticCurveTo(s * 0.8, s * 0.75, 0, s * 0.75);
      ctx.quadraticCurveTo(-s * 0.8, s * 0.75, -s, -s * 0.25); ctx.closePath();
    });
    ellipse(ctx, 0, -s * 0.25, s, s * 0.2, "#fff6e8");
    circle(ctx, -s * 0.35, -s * 0.4, s * 0.22, "#a8e063");
    circle(ctx, s * 0.3, -s * 0.42, s * 0.24, "#ff5964");
  },
  jar(ctx, s, c) {
    rect(ctx, 0, s * 0.1, s * 1.15, s * 1.5, "rgba(255,255,255,0.35)", 8);
    rect(ctx, 0, s * 0.42, s * 0.95, s * 0.85, c, 6);
    rect(ctx, 0, -s * 0.78, s * 1.25, s * 0.3, "#8a5a3b", 4);
    circle(ctx, -s * 0.25, s * 0.3, s * 0.14, "rgba(255,255,255,0.6)");
    circle(ctx, s * 0.28, s * 0.55, s * 0.12, "rgba(255,255,255,0.6)");
  },
  bottle(ctx, s, c) {
    rect(ctx, 0, s * 0.35, s * 0.85, s * 1.5, c, 7);
    rect(ctx, 0, -s * 0.72, s * 0.38, s * 0.8, c, 4);
    rect(ctx, 0, -s * 1.18, s * 0.46, s * 0.24, "#ffd97a", 3);
    rect(ctx, 0, s * 0.35, s * 0.6, s * 0.55, "#fff6e8", 3);
  },
  plant(ctx, s, c) {
    shape(ctx, "#c96f4a", () => {
      ctx.moveTo(-s * 0.62, s * 0.25); ctx.lineTo(s * 0.62, s * 0.25);
      ctx.lineTo(s * 0.45, s * 1.05); ctx.lineTo(-s * 0.45, s * 1.05); ctx.closePath();
    });
    for (const [dx, dy, rot] of [[-0.55, -0.35, -0.7], [0, -0.75, 0], [0.55, -0.35, 0.7], [-0.3, -0.1, -0.35], [0.3, -0.1, 0.35]]) {
      ellipse(ctx, dx * s, dy * s, s * 0.26, s * 0.62, c, rot);
    }
  },
  tree(ctx, s, c) {
    rect(ctx, 0, s * 0.62, s * 0.34, s * 0.95, "#6f4e37", 3);
    circle(ctx, 0, -s * 0.42, s * 0.78, c);
    circle(ctx, -s * 0.62, -s * 0.05, s * 0.55, c);
    circle(ctx, s * 0.62, -s * 0.05, s * 0.55, c);
    circle(ctx, -s * 0.35, -s * 0.5, s * 0.12, "#ff5964");
    circle(ctx, s * 0.4, -s * 0.2, s * 0.12, "#ff5964");
    circle(ctx, 0, s * 0.08, s * 0.12, "#ffd97a");
  },
  flower(ctx, s, c) {
    ctx.strokeStyle = "#2e8b6e"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, s * 0.2); ctx.quadraticCurveTo(s * 0.2, s * 0.8, 0, s * 1.25); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      circle(ctx, Math.cos(a) * s * 0.5, -s * 0.25 + Math.sin(a) * s * 0.5, s * 0.42, c);
    }
    circle(ctx, 0, -s * 0.25, s * 0.34, "#ffd93d");
  },
  mushroom(ctx, s, c) {
    rect(ctx, 0, s * 0.42, s * 0.62, s * 0.95, "#fff6e8", 8);
    shape(ctx, c, () => {
      ctx.moveTo(-s, s * 0.12);
      ctx.quadraticCurveTo(-s * 0.9, -s * 0.95, 0, -s * 0.95);
      ctx.quadraticCurveTo(s * 0.9, -s * 0.95, s, s * 0.12);
      ctx.closePath();
    });
    circle(ctx, -s * 0.42, -s * 0.45, s * 0.17, "#ffffff");
    circle(ctx, s * 0.35, -s * 0.62, s * 0.14, "#ffffff");
    circle(ctx, s * 0.55, -s * 0.2, s * 0.12, "#ffffff");
  },
  clock(ctx, s, c) {
    circle(ctx, 0, 0, s, c);
    circle(ctx, 0, 0, s * 0.86, "#fff6e8");
    ctx.strokeStyle = INK; ctx.lineCap = "round";
    ctx.lineWidth = s * 0.13;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.42, -s * 0.3); ctx.stroke();
    ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-s * 0.2, -s * 0.62); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      circle(ctx, Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72, s * 0.05, INK);
    }
  },
  chair(ctx, s, c) {
    rect(ctx, -s * 0.55, -s * 0.35, s * 0.22, s * 1.5, c, 3);
    rect(ctx, 0, s * 0.22, s * 1.35, s * 0.24, c, 3);
    rect(ctx, -s * 0.5, s * 0.72, s * 0.2, s * 0.85, c, 3);
    rect(ctx, s * 0.5, s * 0.72, s * 0.2, s * 0.85, c, 3);
    rect(ctx, -s * 0.1, -s * 0.78, s * 0.95, s * 0.2, c, 3);
  },
  table(ctx, s, c) {
    rect(ctx, 0, -s * 0.32, s * 2, s * 0.24, c, 4);
    rect(ctx, -s * 0.82, s * 0.3, s * 0.2, s * 1.05, c, 3);
    rect(ctx, s * 0.82, s * 0.3, s * 0.2, s * 1.05, c, 3);
    rect(ctx, 0, -s * 0.52, s * 1.7, s * 0.18, "#fff6e8", 3);
  },
  umbrella(ctx, s, c) {
    shape(ctx, c, () => {
      ctx.moveTo(-s, s * 0.1);
      ctx.quadraticCurveTo(0, -s * 1.25, s, s * 0.1);
      for (let i = 0; i < 4; i++) ctx.arc(s - (i + 0.5) * (s / 2), s * 0.1, s / 4, 0, Math.PI, true);
      ctx.closePath();
    });
    ctx.strokeStyle = "#3b3b58"; ctx.lineWidth = 3.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, -s * 0.62); ctx.lineTo(0, s * 1.05);
    ctx.quadraticCurveTo(0, s * 1.45, s * 0.42, s * 1.3); ctx.stroke();
  },
  kite(ctx, s, c) {
    shape(ctx, c, () => {
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.68, 0); ctx.lineTo(0, s * 1.05);
      ctx.lineTo(-s * 0.68, 0); ctx.closePath();
    });
    shape(ctx, "#ffd97a", () => {
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.68, 0); ctx.lineTo(0, 0); ctx.closePath();
    });
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, s * 1.05);
    ctx.quadraticCurveTo(s * 0.7, s * 1.6, s * 0.1, s * 2.15); ctx.stroke();
    tri(ctx, s * 0.42, s * 1.62, s * 0.42, s * 0.34, "#ff5964");
  },
  crab(ctx, s, c) {
    ellipse(ctx, 0, s * 0.15, s * 0.78, s * 0.55, c);
    circle(ctx, -s * 1.0, -s * 0.45, s * 0.42, c);
    circle(ctx, s * 1.0, -s * 0.45, s * 0.42, c);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.16; ctx.lineCap = "round";
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(side * s * 0.65, s * (0.3 + i * 0.18));
      ctx.lineTo(side * s * 1.2, s * (0.62 + i * 0.2));
      ctx.stroke();
    }
    circle(ctx, -s * 0.28, -s * 0.42, s * 0.15, "#ffffff");
    circle(ctx, s * 0.28, -s * 0.42, s * 0.15, "#ffffff");
    circle(ctx, -s * 0.28, -s * 0.42, s * 0.08, INK);
    circle(ctx, s * 0.28, -s * 0.42, s * 0.08, INK);
  },
  shell(ctx, s, c) {
    shape(ctx, c, () => {
      ctx.moveTo(0, s * 0.85);
      ctx.quadraticCurveTo(-s * 1.05, s * 0.5, -s * 0.95, -s * 0.35);
      ctx.quadraticCurveTo(0, -s * 1.05, s * 0.95, -s * 0.35);
      ctx.quadraticCurveTo(s * 1.05, s * 0.5, 0, s * 0.85);
      ctx.closePath();
    });
    ctx.strokeStyle = "rgba(20,16,40,0.35)"; ctx.lineWidth = 2;
    for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) {
      ctx.beginPath(); ctx.moveTo(0, s * 0.85); ctx.lineTo(k * s * 1.35, -s * 0.72); ctx.stroke();
    }
  },
  turtle(ctx, s, c) {
    ellipse(ctx, 0, 0, s * 0.95, s * 0.68, c);
    ellipse(ctx, 0, -s * 0.08, s * 0.62, s * 0.45, "#2d6a4f");
    circle(ctx, s * 1.08, -s * 0.12, s * 0.34, "#74c69d");
    circle(ctx, s * 1.18, -s * 0.2, s * 0.07, INK);
    ellipse(ctx, -s * 0.62, s * 0.62, s * 0.34, s * 0.2, "#74c69d", 0.6);
    ellipse(ctx, s * 0.55, s * 0.62, s * 0.34, s * 0.2, "#74c69d", -0.6);
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -s * 0.08, s * 0.38, s * 0.27, 0, 0, Math.PI * 2); ctx.stroke();
  },
  cake(ctx, s, c) {
    rect(ctx, 0, s * 0.42, s * 1.7, s * 0.85, "#f2d5a7", 6);
    rect(ctx, 0, -s * 0.18, s * 1.35, s * 0.62, c, 6);
    for (let i = 0; i < 5; i++) circle(ctx, -s * 0.55 + i * s * 0.28, -s * 0.48, s * 0.17, c);
    circle(ctx, 0, -s * 0.78, s * 0.24, "#ff5964");
    ctx.strokeStyle = "#2e8b6e"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.95); ctx.quadraticCurveTo(s * 0.18, -s * 1.2, s * 0.38, -s * 1.15); ctx.stroke();
    ellipse(ctx, 0, s * 0.92, s * 1.05, s * 0.16, "#ffffff");
  },
  bread(ctx, s, c) {
    ellipse(ctx, 0, s * 0.1, s, s * 0.58, c);
    ctx.strokeStyle = "rgba(120,72,20,0.65)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (const k of [-0.45, 0, 0.45]) {
      ctx.beginPath(); ctx.moveTo(k * s - s * 0.14, -s * 0.32);
      ctx.lineTo(k * s + s * 0.14, -s * 0.05); ctx.stroke();
    }
  },
  train(ctx, s, c) {
    rect(ctx, 0, 0, s * 2, s * 0.52, c, 14);
    rect(ctx, 0, -s * 0.32, s * 1.94, s * 0.18, "#3b3b58", 8);
    rect(ctx, 0, s * 0.2, s * 2, s * 0.12, "#ffd97a", 4);
    for (const k of [-0.78, -0.47, -0.16, 0.16, 0.47, 0.78]) {
      circle(ctx, k * s, s * 0.42, s * 0.1, "#22223a");
      circle(ctx, k * s, s * 0.42, s * 0.045, "#a8c8ff");
    }
  },
  window(ctx, s, c) {
    rect(ctx, 0, 0, s * 1.25, s * 1.5, c, 9);
    ctx.strokeStyle = "rgba(59,59,88,0.8)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.75); ctx.lineTo(0, s * 0.75); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.62, 0); ctx.lineTo(s * 0.62, 0); ctx.stroke();
  },
  tent(ctx, s, c) {
    tri(ctx, 0, 0, s * 2, s * 1.55, c);
    shape(ctx, "#2c1e3f", () => {
      ctx.moveTo(0, -s * 0.28); ctx.lineTo(-s * 0.34, s * 0.78);
      ctx.lineTo(s * 0.34, s * 0.78); ctx.closePath();
    });
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.78); ctx.lineTo(-s * 0.55, s * 0.78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.78); ctx.lineTo(s * 0.55, s * 0.78); ctx.stroke();
  },
};

// Deterministic speckle so both panels (and both grader runs) agree.
function seeded(seed) {
  let n = seed * 2654435761 % 4294967296;
  return () => (n = (n * 1664525 + 1013904223) % 4294967296) / 4294967296;
}

export function drawScene(ctx, scene, sceneIndex, mutated, W, H) {
  const sx = W / 100, sy = H / 62.5;
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, scene.sky[0]);
  sky.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const rnd = seeded(sceneIndex + 7);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = rnd() * H * 0.5, r = 1 + rnd() * 1.8;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // Distant skyline / hills.
  ctx.fillStyle = scene.skyline;
  const rnd2 = seeded(sceneIndex + 31);
  let x = -10;
  while (x < W + 10) {
    const w = 34 + rnd2() * 58, h = H * (0.2 + rnd2() * 0.26);
    ctx.fillRect(x, H * 0.72 - h, w, h);
    ctx.fillStyle = "rgba(255,233,168,0.75)";
    for (let wy = H * 0.72 - h + 10; wy < H * 0.7; wy += 16)
      for (let wx = x + 7; wx < x + w - 8; wx += 15)
        if (rnd2() > 0.45) ctx.fillRect(wx, wy, 6, 8);
    ctx.fillStyle = scene.skyline;
    x += w + 4;
  }

  // String lights across the top.
  ctx.strokeStyle = "rgba(20,16,40,0.6)"; ctx.lineWidth = 2;
  for (const [y0, sag] of [[H * 0.05, H * 0.09], [H * 0.13, H * 0.07]]) {
    ctx.beginPath(); ctx.moveTo(0, y0);
    ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W, y0); ctx.stroke();
    for (let i = 1; i < 14; i++) {
      const t = i / 14;
      const lx = t * W;
      const ly = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      circle(ctx, lx, ly + 7, 4.6, i % 3 ? scene.lights : scene.accent);
    }
  }

  // Ground with a lit path.
  ctx.fillStyle = scene.ground;
  ctx.fillRect(0, H * 0.72, W, H * 0.28);
  ctx.fillStyle = "rgba(255,255,255,0.09)";
  ctx.beginPath();
  ctx.moveTo(W * 0.36, H); ctx.lineTo(W * 0.47, H * 0.72);
  ctx.lineTo(W * 0.56, H * 0.72); ctx.lineTo(W * 0.7, H);
  ctx.closePath(); ctx.fill();
  const rnd3 = seeded(sceneIndex + 97);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    ctx.ellipse(rnd3() * W, H * 0.75 + rnd3() * H * 0.23, 8 + rnd3() * 16, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Props, back to front. The right panel applies this scene's mutations.
  const byIndex = new Map(scene.diffs.map((d) => [d.i, d]));
  scene.props.forEach((prop, i) => {
    let { kind, x: px, y: py, s, c } = prop;
    let flip = 1;
    if (mutated && byIndex.has(i)) {
      const d = byIndex.get(i);
      if (d.type === "gone") return;
      if (d.type === "color") c = d.c;
      if (d.type === "flip") flip = -1;
      if (d.type === "grow") s *= 1.55;
      if (d.type === "move") { px += px < 50 ? 13 : -13; py -= 3; }
    }
    ctx.save();
    ctx.translate(px * sx, py * sy);
    ctx.scale(flip, 1);
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath();
    ctx.ellipse(0, s * sy * 0.95, s * sx * 0.8, s * sy * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    DRAW[kind](ctx, s * sx * 0.62, c);
    ctx.restore();
  });
}

export function diffPoint(scene, diff) {
  const prop = scene.props[diff.i];
  let { x, y, s } = prop;
  if (diff.type === "move") { x += x < 50 ? 6.5 : -6.5; y -= 1.5; }
  return { x, y, r: Math.max(4.6, s * 0.85) };
}
