import { loadImage, wrapText, roundedRect, saveImage } from '../../utils/downloadImage';
import { todayString } from '../../utils/date';

export type GoalTheme = {
  label: string;
  from: string;
  to: string;
  frame: string;
};

type TextArea = {
  top: number;
  height: number;
  maxFontSize: number;
  lineHeight: number;
  color: string;
};

// 座標と文字サイズはすべて保存画像のpx。プレビューも同じ値を縮小して使い、見た目のずれを防ぐ
export const CARD = { width: 1080, height: 1350, radius: 40 };
export const FRAME = { inset: 40, width: 5, radius: 24 };
export const STAMP = { src: '/assets/anpan/funny.png', top: 90, width: 460, height: 362 };
export const TEXT_WIDTH = 860;
export const PERIOD_AREA: TextArea = {
  top: 475, height: 90, maxFontSize: 58, lineHeight: 1.5, color: '#7a6a60',
};
export const GOAL_AREA: TextArea = {
  top: 580, height: 420, maxFontSize: 72, lineHeight: 1.5, color: '#5f4f48',
};
export const NOTE_AREA: TextArea = {
  top: 1030, height: 210, maxFontSize: 48, lineHeight: 1.6, color: '#7a6a60',
};

export const GOAL_FONT = '"Hiragino Maru Gothic ProN", "Rounded Mplus 1c", sans-serif';

export const GOAL_THEMES: GoalTheme[] = [
  { label: 'クリーム', from: '#fff3cf', to: '#fffaea', frame: 'rgba(190,155,80,0.45)' },
  { label: 'ピンク', from: '#ffe0ea', to: '#fff2f5', frame: 'rgba(215,120,150,0.45)' },
  { label: 'ブルー', from: '#d8eafa', to: '#eef6fd', frame: 'rgba(95,145,195,0.45)' },
];

const font = (size: number) => `400 ${size}px ${GOAL_FONT}`;

function fitText(ctx: CanvasRenderingContext2D, text: string, area: TextArea) {
  let size = area.maxFontSize;
  for (;;) {
    ctx.font = font(size);
    const lines = wrapText(ctx, text, TEXT_WIDTH);
    // wrapTextは句読点を幅の外にぶら下げるが、プレビューのtextareaは折り返すため、行数がずれる
    const fitsWidth = lines.every((line) => ctx.measureText(line).width <= TEXT_WIDTH);
    const fitsHeight = lines.length * size * area.lineHeight <= area.height;
    if (fitsWidth && fitsHeight) return { size, lines };
    size = size > 2 ? size - 2 : size * 0.9;
  }
}

let measureCtx: CanvasRenderingContext2D | null = null;

export function fitFontSize(text: string, area: TextArea): number {
  measureCtx ??= document.createElement('canvas').getContext('2d');
  return measureCtx ? fitText(measureCtx, text, area).size : area.maxFontSize;
}

function drawText(ctx: CanvasRenderingContext2D, text: string, area: TextArea) {
  const { size, lines } = fitText(ctx, text, area);
  const lineH = size * area.lineHeight;
  const firstLineCenter = area.top + (area.height - lines.length * lineH + lineH) / 2;

  ctx.fillStyle = area.color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => ctx.fillText(line, CARD.width / 2, firstLineCenter + i * lineH));
}

export async function downloadGoalImage({
  period,
  goal,
  note,
  theme,
}: {
  period: string;
  goal: string;
  note: string;
  theme: GoalTheme;
}) {
  const canvas = document.createElement('canvas');
  canvas.width = CARD.width;
  canvas.height = CARD.height;
  const ctx = canvas.getContext('2d')!;

  const background = ctx.createLinearGradient(0, 0, 0, CARD.height);
  background.addColorStop(0, theme.from);
  background.addColorStop(1, theme.to);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, CARD.width, CARD.height);

  // CSSのborderは内側に、canvasのstrokeは線の中央に描かれるため、半分ずらして揃える
  const frameOffset = FRAME.inset + FRAME.width / 2;
  ctx.save();
  ctx.setLineDash([15, 15]);
  ctx.strokeStyle = theme.frame;
  ctx.lineWidth = FRAME.width;
  roundedRect(
    ctx,
    frameOffset,
    frameOffset,
    CARD.width - frameOffset * 2,
    CARD.height - frameOffset * 2,
    FRAME.radius
  );
  ctx.stroke();
  ctx.restore();

  const stamp = await loadImage(STAMP.src).catch(() => null);
  if (stamp) {
    ctx.drawImage(stamp, (CARD.width - STAMP.width) / 2, STAMP.top, STAMP.width, STAMP.height);
  }

  drawText(ctx, period, PERIOD_AREA);
  drawText(ctx, goal, GOAL_AREA);
  drawText(ctx, note, NOTE_AREA);

  await saveImage(canvas, `goal-${todayString()}.jpg`);
}
