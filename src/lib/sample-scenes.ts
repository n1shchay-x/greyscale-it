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
    label: 'Shibuya Crossing',
    subtitle: 'Rainy street lamps & crosswalk geometry',
    draw: () => {
      const [c, ctx] = makeCanvas();
      const sky = ctx.createLinearGradient(0, 0, 0, 320);
      sky.addColorStop(0, '#161b26');
      sky.addColorStop(1, '#4c394f');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 720, 540);

      // Skyline towers + lit windows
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

      // Wet asphalt + perspective crosswalk stripes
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

      // Lone umbrella silhouette
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(360, 345, 42, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(353, 345, 14, 68);
      return c;
    },
  },
  {
    id: 'crt_desk',
    label: 'Bedroom CRT & Vinyl',
    subtitle: 'Late-night desk lamp & warm analog setup',
    draw: () => {
      const [c, ctx] = makeCanvas();
      const bg = ctx.createRadialGradient(220, 170, 30, 360, 270, 480);
      bg.addColorStop(0, '#f2d399');
      bg.addColorStop(0.5, '#594b42');
      bg.addColorStop(1, '#171516');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 720, 540);

      // Desk surface
      ctx.fillStyle = '#2d241f';
      ctx.fillRect(0, 370, 720, 170);

      // Retro CRT monitor
      ctx.fillStyle = '#cfc9bc';
      ctx.fillRect(210, 130, 290, 240);
      ctx.fillStyle = '#181a1c';
      ctx.fillRect(235, 155, 240, 180);

      // Bright wave inside CRT
      ctx.strokeStyle = '#e7ecef';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = 245; x <= 465; x += 4) {
        const y = 245 + Math.sin((x - 245) * 0.08) * 35;
        if (x === 245) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Turntable + Vinyl disc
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

      // Window blind shadows on left
      ctx.fillStyle = 'rgba(255,244,214,0.28)';
      for (let y = 40; y < 320; y += 26) {
        ctx.fillRect(35, y, 135, 12);
      }
      return c;
    },
  },
  {
    id: 'manga_moon',
    label: 'Anime Rooftop Moon',
    subtitle: 'High-contrast silhouette & oversized moon',
    draw: () => {
      const [c, ctx] = makeCanvas();
      const sky = ctx.createLinearGradient(0, 0, 0, 540);
      sky.addColorStop(0, '#0f172a');
      sky.addColorStop(0.65, '#334155');
      sky.addColorStop(1, '#94a3b8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 720, 540);

      // Giant full moon with craters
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

      // Power lines & poles
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      for (const y of [130, 165, 200]) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.quadraticCurveTo(360, y + 48, 720, y - 15);
        ctx.stroke();
      }

      // Rooftop railing + figure
      ctx.fillStyle = '#090b10';
      ctx.fillRect(0, 405, 720, 135);
      ctx.fillRect(210, 315, 36, 90);
      ctx.beginPath();
      ctx.arc(228, 295, 20, 0, Math.PI * 2);
      ctx.fill();

      // Chainlink fence bars
      ctx.fillRect(0, 365, 720, 6);
      for (let x = 20; x < 720; x += 64) {
        ctx.fillRect(x, 365, 5, 45);
      }
      return c;
    },
  },
  {
    id: 'handheld_cart',
    label: 'Pocket Cartridge Still',
    subtitle: 'Studio product photography tone ramp',
    draw: () => {
      const [c, ctx] = makeCanvas();
      const bg = ctx.createLinearGradient(0, 0, 720, 540);
      bg.addColorStop(0, '#e6e1d6');
      bg.addColorStop(1, '#a9a295');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 720, 540);

      // Soft studio drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(225, 112, 290, 355);

      // Cartridge shell
      ctx.fillStyle = '#5f646d';
      ctx.fillRect(210, 95, 290, 355);
      ctx.fillStyle = '#474c54';
      ctx.fillRect(210, 95, 290, 38);
      ctx.fillRect(235, 148, 240, 26);
      ctx.fillRect(235, 182, 240, 14);

      // Sticker label
      const label = ctx.createLinearGradient(235, 210, 475, 415);
      label.addColorStop(0, '#f4f1ea');
      label.addColorStop(1, '#c6bfb2');
      ctx.fillStyle = label;
      ctx.fillRect(235, 210, 240, 200);

      // Geometric horizon inside label
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(355, 295, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e5482e';
      ctx.fillRect(255, 345, 200, 14);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(255, 368, 120, 10);
      return c;
    },
  },
];
