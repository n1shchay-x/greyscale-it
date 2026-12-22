export interface SampleScene {
  id: string;
  label: string;
  subtitle: string;
  draw: () => HTMLCanvasElement;
}

function makeCanvas(w = 720, h = 540): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

export const SAMPLE_SCENES: SampleScene[] = [
  {
    id: 'shibuya',
    label: 'Shibuya Rain',
    subtitle: 'Anime rain crosswalk & neon reflections',
    draw: () => {
      const [c, ctx] = makeCanvas();
      const sky = ctx.createLinearGradient(0, 0, 0, 320);
      sky.addColorStop(0, '#161b26');
      sky.addColorStop(1, '#4c394f');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 720, 540);

      const buildings = [
        [20, 90, 120, 260],
        [150, 50, 140, 300],
        [310, 110, 110, 240],
        [440, 40, 130, 310],
        [590, 85, 115, 265],
      ];
      buildings.forEach(([bx, by, bw, bh]) => {
        ctx.fillStyle = '#1f232e';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#f3d285';
        for (let wy = by + 16; wy < by + bh - 20; wy += 20) {
          for (let wx = bx + 14; wx < bx + bw - 14; wx += 18) {
            if ((wx + wy) % 3 !== 0) ctx.fillRect(wx, wy, 8, 10);
          }
        }
      });

      const road = ctx.createLinearGradient(0, 340, 0, 540);
      road.addColorStop(0, '#2a2d36');
      road.addColorStop(1, '#111216');
      ctx.fillStyle = road;
      ctx.fillRect(0, 340, 720, 200);

      ctx.fillStyle = '#ece8df';
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        const topX = 360 + i * 54;
        const botX = 360 + i * 110;
        ctx.moveTo(topX - 14, 360);
        ctx.lineTo(topX + 14, 360);
        ctx.lineTo(botX + 32, 540);
        ctx.lineTo(botX - 32, 540);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(360, 345, 42, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(353, 345, 14, 68);
      return c;
    },
  },
  {
    id: 'gotham_roof',
    label: 'Gotham Signal',
    subtitle: 'Dark-Deco skyline & spotlight in the clouds',
    draw: () => {
      const [c, ctx] = makeCanvas();
      const sky = ctx.createLinearGradient(0, 0, 0, 540);
      sky.addColorStop(0, '#2c1414');
      sky.addColorStop(0.55, '#592020');
      sky.addColorStop(1, '#121214');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 720, 540);

      // Searchlight Beam Cone
      const beam = ctx.createRadialGradient(470, 175, 20, 470, 175, 360);
      beam.addColorStop(0, 'rgba(255,248,220,0.95)');
      beam.addColorStop(0.35, 'rgba(255,248,220,0.35)');
      beam.addColorStop(1, 'rgba(255,248,220,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(110, 460);
      ctx.lineTo(360, 85);
      ctx.lineTo(590, 250);
      ctx.closePath();
      ctx.fill();

      // Spotlight Circle + Crest Silhouette
      ctx.fillStyle = '#f8f6ee';
      ctx.beginPath();
      ctx.ellipse(470, 170, 92, 68, -0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#121214';
      ctx.beginPath();
      ctx.moveTo(410, 176);
      ctx.quadraticCurveTo(435, 146, 452, 160);
      ctx.lineTo(460, 136);
      ctx.lineTo(470, 152);
      ctx.lineTo(480, 136);
      ctx.lineTo(488, 160);
      ctx.quadraticCurveTo(505, 146, 530, 176);
      ctx.quadraticCurveTo(498, 172, 488, 186);
      ctx.quadraticCurveTo(474, 178, 470, 198);
      ctx.quadraticCurveTo(466, 178, 452, 186);
      ctx.quadraticCurveTo(442, 172, 410, 176);
      ctx.fill();

      // Art-Deco Gothic Spires
      ctx.fillStyle = '#0e0e11';
      ctx.fillRect(40, 280, 95, 260);
      ctx.fillRect(160, 220, 110, 320);
      ctx.fillRect(295, 310, 80, 230);
      ctx.fillRect(545, 240, 130, 300);
      ctx.beginPath();
      ctx.moveTo(160, 220);
      ctx.lineTo(215, 145);
      ctx.lineTo(270, 220);
      ctx.fill();

      // Caped silhouette overlooking edge
      ctx.fillRect(95, 420, 85, 120);
      ctx.beginPath();
      ctx.arc(138, 392, 18, 0, Math.PI * 2);
      ctx.fill();
      return c;
    },
  },
  {
    id: 'pocket_sky',
    label: '4D Pocket Hill',
    subtitle: 'Open door portal on a sunny cartoon hill',
    draw: () => {
      const [c, ctx] = makeCanvas();
      const sky = ctx.createLinearGradient(0, 0, 0, 420);
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(1, '#bae6fd');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 720, 540);

      // Fluffy Cartoon Clouds
      ctx.fillStyle = '#ffffff';
      for (const [cx, cy, r] of [
        [140, 130, 42],
        [185, 122, 52],
        [235, 134, 38],
        [520, 100, 48],
        [570, 95, 58],
        [620, 110, 40],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rolling Green Town Hill
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.ellipse(360, 520, 480, 175, 0, Math.PI, 0);
      ctx.fill();

      // Classic Standing Portal Door on Hilltop
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(305, 180, 110, 190);
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 4;
      ctx.strokeRect(305, 180, 110, 190);
      // Night galaxy vista inside ajar door
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(315, 190, 90, 174);
      ctx.fillStyle = '#fde047';
      for (const [sx, sy] of [
        [335, 220],
        [380, 240],
        [355, 285],
        [390, 315],
      ]) {
        ctx.fillRect(sx, sy, 5, 5);
      }
      // Door Panel Swung Open
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(315, 190);
      ctx.lineTo(368, 206);
      ctx.lineTo(368, 354);
      ctx.lineTo(315, 364);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny propeller hat flyer silhouette in sky
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(540, 215, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(524, 195, 32, 3);
      ctx.fillRect(539, 195, 2, 10);
      return c;
    },
  },
  {
    id: 'capsule_desk',
    label: 'Capsule & Radar',
    subtitle: 'Pocket capture orb & dragon-signal radar',
    draw: () => {
      const [c, ctx] = makeCanvas();
      const bg = ctx.createLinearGradient(0, 0, 720, 540);
      bg.addColorStop(0, '#e5e7eb');
      bg.addColorStop(1, '#9ca3af');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 720, 540);

      // Workbench Surface
      ctx.fillStyle = '#374151';
      ctx.fillRect(0, 360, 720, 180);

      // Pocket Capture Orb (Left)
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(230, 388, 95, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(230, 280, 96, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(230, 280, 96, Math.PI, 0);
      ctx.fillStyle = '#dc2626';
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.fillRect(134, 272, 192, 16);
      ctx.beginPath();
      ctx.arc(230, 280, 28, 0, Math.PI * 2);
      ctx.fillStyle = '#111827';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(230, 280, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();

      // Handheld Radar Device (Right)
      ctx.fillStyle = '#f3f4f6';
      ctx.beginPath();
      ctx.arc(510, 265, 112, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(510, 265, 88, 0, Math.PI * 2);
      ctx.fillStyle = '#14532d';
      ctx.fill();

      // Radar Grid & Signal Blips
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 1.5;
      for (let d = -60; d <= 60; d += 30) {
        ctx.beginPath();
        ctx.moveTo(510 + d, 180);
        ctx.lineTo(510 + d, 350);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(425, 265 + d);
        ctx.lineTo(595, 265 + d);
        ctx.stroke();
      }
      ctx.fillStyle = '#fde047';
      for (const [bx, by] of [
        [480, 235],
        [545, 295],
        [512, 220],
      ]) {
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      return c;
    },
  },
  {
    id: 'manga_moon',
    label: 'Twilight Moon',
    subtitle: '90s anime rooftop & utility powerlines',
    draw: () => {
      const [c, ctx] = makeCanvas();
      const sky = ctx.createLinearGradient(0, 0, 0, 540);
      sky.addColorStop(0, '#0f172a');
      sky.addColorStop(0.65, '#334155');
      sky.addColorStop(1, '#94a3b8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 720, 540);

      ctx.beginPath();
      ctx.arc(380, 220, 145, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();

      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(330, 180, 32, 0, Math.PI * 2);
      ctx.arc(430, 250, 44, 0, Math.PI * 2);
      ctx.arc(390, 145, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      for (const y of [130, 165, 200]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.quadraticCurveTo(360, y + 48, 720, y - 15);
        ctx.stroke();
      }

      ctx.fillStyle = '#090b10';
      ctx.fillRect(0, 405, 720, 135);
      ctx.fillRect(210, 315, 36, 90);
      ctx.beginPath();
      ctx.arc(228, 295, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillRect(0, 365, 720, 6);
      for (let x = 20; x < 720; x += 64) {
        ctx.fillRect(x, 365, 5, 45);
      }
      return c;
    },
  },
  {
    id: 'crt_desk',
    label: 'CRT & Vinyl',
    subtitle: 'Late-night analog study desk',
    draw: () => {
      const [c, ctx] = makeCanvas();
      const bg = ctx.createRadialGradient(220, 170, 30, 360, 270, 480);
      bg.addColorStop(0, '#f2d399');
      bg.addColorStop(0.5, '#594b42');
      bg.addColorStop(1, '#171516');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 720, 540);

      ctx.fillStyle = '#2d241f';
      ctx.fillRect(0, 370, 720, 170);

      ctx.fillStyle = '#cfc9bc';
      ctx.fillRect(210, 130, 290, 240);
      ctx.fillStyle = '#181a1c';
      ctx.fillRect(235, 155, 240, 180);

      ctx.strokeStyle = '#e7ecef';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 245; x <= 465; x += 4) {
        const y = 245 + Math.sin((x - 245) * 0.08) * 35;
        if (x === 245) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = '#19191b';
      ctx.fillRect(525, 320, 150, 55);
      ctx.beginPath();
      ctx.arc(600, 315, 58, 0, Math.PI * 2);
      ctx.fillStyle = '#101012';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(600, 315, 18, 0, Math.PI * 2);
      ctx.fillStyle = '#d95436';
      ctx.fill();

      ctx.fillStyle = 'rgba(255,244,214,0.28)';
      for (let y = 40; y < 320; y += 26) {
        ctx.fillRect(35, y, 135, 12);
      }
      return c;
    },
  },
];
