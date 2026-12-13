import { money } from "./api";
const images = new Map();
function loadImage(url) {
  if (!images.has(url))
    images.set(
      url,
      new Promise((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = () => {
          images.delete(url);
          reject(Error("Imagem inválida"));
        };
        i.src = url;
      }),
    );
  return images.get(url);
}
function lines(ctx, text, width) {
  const words = String(text).split(/\s+/),
    out = [];
  let line = "";
  for (let word of words) {
    while (ctx.measureText(word).width > width) {
      let chunk = "";
      for (const ch of word) {
        if (ctx.measureText(chunk + ch).width > width) break;
        chunk += ch;
      }
      if (line) {
        out.push(line.trim());
        line = "";
      }
      out.push(chunk);
      word = word.slice(chunk.length);
    }
    if (ctx.measureText(line + word).width > width && line) {
      out.push(line.trim());
      line = "";
    }
    line += word + " ";
  }
  if (line.trim()) out.push(line.trim());
  return out;
}
function text(
  ctx,
  value,
  {
    x,
    y,
    width,
    size = 70,
    lineHeight = 1.14,
    maxLines = 3,
    weight = 600,
    align = "left",
    serif = false,
  },
) {
  let font = size,
    l;
  do {
    ctx.font = `${weight} ${font}px ${serif ? "Georgia, serif" : "Manrope, Arial, sans-serif"}`;
    l = lines(ctx, value, width);
    if (l.length <= maxLines || font <= 19) break;
    font -= 2;
  } while (true);
  ctx.textAlign = align;
  for (const line of l.slice(0, maxLines)) {
    ctx.fillText(line, x, y);
    y += font * lineHeight;
  }
  ctx.textAlign = "left";
  return y;
}
function cover(c, img, x, y, w, h) {
  const scale = Math.max(w / img.width, h / img.height);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.drawImage(
    img,
    x + (w - img.width * scale) / 2,
    y + (h - img.height * scale) / 2,
    img.width * scale,
    img.height * scale,
  );
  c.restore();
}
function star(c, x, y, r, color) {
  c.save();
  c.translate(x, y);
  c.strokeStyle = color;
  c.lineWidth = 5;
  c.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    c.beginPath();
    c.moveTo(9, 0);
    c.lineTo(r, 0);
    c.stroke();
  }
  c.restore();
}
export async function renderArt(canvas, t, data, photos = [], placement = "automatico") {
  if (!canvas || !t) return;
  const sources = photos.length ? photos : ["/assets/christmas-gifts.png"];
  const imgs = await Promise.all(sources.map(loadImage));
  const pick = (index) => imgs[Math.min(index, imgs.length - 1)];
  const photo = (index, x, y, width, height) => cover(c, pick(index), x, y, width, height);
  await document.fonts.ready;
  await document.fonts.load("600 24px Manrope").catch(() => {});
  const w = 1080,
    h = t.format === "story" ? 1920 : t.format === "retrato" ? 1350 : 1080;
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const c = off.getContext("2d");
  c.fillStyle = t.bg;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = t.fg;
  c.globalAlpha = 0.25;
  c.lineWidth = 2;
  c.strokeRect(30, 30, w - 60, h - 60);
  c.globalAlpha = 1;
  c.fillStyle = t.fg;
  const store = (data.store || "SUA LOJA").toUpperCase(),
    product = data.product || "Um presente especial",
    price = money(data.price || 59.9);
  text(c, store, {
    x: 65,
    y: 95,
    width: 820,
    size: 26,
    maxLines: 2,
    weight: 600,
  });
  star(c, 980, 85, 28, t.fg);
  const bottom = h - 245;
  const bodyHeight = bottom - 155;
  if (t.layout === "presente") {
    text(c, t.title, {
      x: 70,
      y: 215,
      width: 780,
      size: 86,
      maxLines: 3,
      serif: true,
      weight: 400,
    });
    const y = 155 + bodyHeight * 0.43, height = bodyHeight * 0.57 - 25;
    if (placement === "mosaico" && imgs.length > 1) {
      photo(0, 65, y, 565, height);
      if (imgs.length === 2) photo(1, 645, y, 370, height);
      else { photo(1, 645, y, 370, height * .48); photo(2, 645, y + height * .52, 370, height * .48); }
    } else photo(0, 65, y, 950, height);
  }
  if (t.layout === "colecao") {
    const cy = 155 + bodyHeight * 0.68,
      r = Math.min(370, bodyHeight * 0.34);
    text(c, t.title, {
      x: 540,
      y: 220,
      width: 880,
      size: 70,
      maxLines: 3,
      align: "center",
      serif: true,
      weight: 400,
    });
    c.save();
    c.beginPath();
    c.arc(540, cy, r, 0, Math.PI * 2);
    c.clip();
    photo(0, 540 - r, cy - r, r * 2, r * 2);
    c.restore();
    if (placement === "mosaico" && imgs.length > 1) {
      c.save();c.beginPath();c.arc(160,cy+90,120,0,Math.PI*2);c.clip();photo(1,40,cy-30,240,240);c.restore();
      if (imgs.length > 2) { c.save();c.beginPath();c.arc(900,cy-95,105,0,Math.PI*2);c.clip();photo(2,795,cy-200,210,210);c.restore(); }
    }
  }
  if (t.layout === "oferta") {
    const x = 520,
      y = 185,
      ih = bodyHeight - 55;
    if (placement === "mosaico" && imgs.length > 1) {
      if (imgs.length === 2) {photo(0,x,y,490,ih*.58);photo(1,x,y+ih*.6,490,ih*.4);}
      else {photo(0, x, y, 490, ih * .58);photo(1, x, y + ih * .60, 238, ih * .40);photo(2, x + 252, y + ih * .60, 238, ih * .40);}
    } else photo(0, x, y, 490, ih);
    text(c, "Seu Natal começa aqui.", {
      x: 70,
      y: 250,
      width: 400,
      size: 82,
      maxLines: 4,
      serif: true,
      weight: 400,
    });
    star(c, 110, Math.min(bottom - 80, 560), 33, t.fg);
  }
  if (t.layout === "convite") {
    if (placement === "mosaico" && imgs.length > 1) {
      photo(0, 65, 165, 620, bodyHeight * .53);
      if (imgs.length === 2) photo(1, 700, 165, 315, bodyHeight * .53);
      else {photo(1, 700, 165, 315, bodyHeight * .255);photo(2, 700, 165 + bodyHeight * .275, 315, bodyHeight * .255);}
    } else photo(0, 65, 165, 950, bodyHeight * .53);
    const ty = 165 + bodyHeight * 0.53 + 90;
    text(c, t.title, {
      x: 540,
      y: ty,
      width: 860,
      size: 66,
      maxLines: 3,
      align: "center",
      serif: true,
      weight: 400,
    });
  }
  c.fillStyle = t.fg;
  c.globalAlpha = 0.25;
  c.fillRect(65, bottom + 25, 950, 1);
  c.globalAlpha = 1;
  text(c, product, {
    x: 70,
    y: bottom + 90,
    width: 870,
    size: 38,
    maxLines: 2,
    weight: 600,
  });
  text(c, price, {
    x: 1005,
    y: h - 72,
    width: 450,
    size: 55,
    maxLines: 1,
    weight: 700,
    align: "right",
  });
  text(c, "CONHEÇA AS OPÇÕES\nFALE COM A GENTE", {
    x: 70,
    y: h - 100,
    width: 460,
    size: 21,
    maxLines: 2,
    weight: 500,
  });
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").drawImage(off, 0, 0);
}
