// Ảnh màn mở thiệp (tạo bằng ChatGPT…): đổi đúng khung rồi tách lớp cho hiệu ứng mở.
//
//   node scripts/intro-images.mjs <thư mục ảnh gốc>   đổi khung + tách lớp
//   node scripts/intro-images.mjs --layers             chỉ tách lại lớp từ ảnh đã có (sau khi chỉnh gateLayout.json)
//
// Ảnh gốc đặt tên theo kiểu + khung, đuôi png/jpg/webp hoặc không đuôi, vd.:
//   gate-ivory-mobile.png          ảnh đầy đủ
//   gate-ivory-mobile-noseal.png   (tuỳ chọn) đúng ảnh đó nhưng đã xoá con dấu (nhờ ChatGPT sửa ảnh)
//
// Kết quả trong public/assets/images/intro/, với mỗi <kiểu>-<khung>:
//   <tên>.webp        ảnh đầy đủ: hai cánh mở ra, con dấu tách theo cánh
//   <tên>-seal.webp   con dấu sáp cắt từ ảnh đầy đủ, nền trong suốt
//   <tên>-panel.webp  từ ảnh -noseal: có file này thì con dấu được nhấc ra riêng trước khi cánh mở
// Vị trí/cỡ con dấu lấy từ src/features/card/gateLayout.json.
// Không tự lấp chỗ con dấu bằng script: vết lấp lộ ra rất xấu, phải dùng ảnh đã xoá con dấu thật.
import { readdirSync, readFileSync } from "node:fs";
import { join, parse } from "node:path";
import sharp from "sharp";

const layout = JSON.parse(readFileSync("src/features/card/gateLayout.json", "utf8"));
const OUT_DIR = "public/assets/images/intro";
const NAME = /^(gate-(?:ivory|floral|olive|lace))-(mobile|desktop)(-noseal)?$/;

const disc = (w, h, cx, cy, r, feather = 0) =>
  Buffer.from(
    `<svg width="${w}" height="${h}"><defs><filter id="f"><feGaussianBlur stdDeviation="${feather}"/></filter></defs>` +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" ${feather ? 'filter="url(#f)"' : ""}/></svg>`,
  );

async function makeLayers(name, style, frame) {
  const seal = layout.seals[style]?.[frame];
  if (!seal) return;
  const src = join(OUT_DIR, `${name}.webp`);
  const { width: W, height: H } = await sharp(src).metadata();
  const [x, y, d] = seal;
  const cx = x * W;
  const cy = y * H;
  const r = (d * W) / 2;

  // Con dấu: cắt vuông quanh tâm, chừa chút viền, giữ phần trong hình tròn
  const side = Math.round(r * 2 * 1.04);
  const left = Math.round(cx - side / 2);
  const top = Math.round(cy - side / 2);
  const square = await sharp(src).extract({ left, top, width: side, height: side }).ensureAlpha().png().toBuffer();
  await sharp(square)
    .composite([{ input: disc(side, side, side / 2, side / 2, side / 2 - 2, 1.5), blend: "dest-in" }])
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(join(OUT_DIR, `${name}-seal.webp`));
  console.log(`  ↳ ${name}-seal.webp`);
}

const arg = process.argv[2];
if (!arg) {
  console.error("Cách dùng: node scripts/intro-images.mjs <thư mục ảnh gốc> | --layers");
  process.exit(1);
}

let count = 0;
if (arg === "--layers") {
  for (const file of readdirSync(OUT_DIR)) {
    const { name, ext } = parse(file);
    const match = NAME.exec(name);
    if (!match || match[3] || ext !== ".webp") continue;
    console.log(`✓ ${file}`);
    await makeLayers(name, match[1], match[2]);
    count += 1;
  }
} else {
  for (const file of readdirSync(arg)) {
    const { name, ext } = parse(file);
    const match = NAME.exec(name);
    if (!match || (ext && !/^\.(png|jpe?g|webp)$/i.test(ext))) continue;
    const frame = layout.frames[match[2]];
    const input = join(arg, file);
    const meta = await sharp(input).metadata();
    // Ảnh nhỏ hơn khung thì vẫn phóng lên, nhưng báo để biết sẽ hơi mờ
    if ((meta.width ?? 0) < frame.width * 0.6) {
      console.warn(`! ${file}: ${meta.width}x${meta.height} nhỏ so với khung ${frame.width}x${frame.height}`);
    }
    // Ảnh đã xoá con dấu thành lớp hai cánh; ảnh đầy đủ thì cắt thêm lớp con dấu
    const base = `${match[1]}-${match[2]}`;
    const out = join(OUT_DIR, match[3] ? `${base}-panel.webp` : `${base}.webp`);
    await sharp(input)
      .resize({ ...frame, fit: "cover", position: "centre", kernel: "lanczos3" })
      .webp({ quality: 82 })
      .toFile(out);
    console.log(`✓ ${file} → ${out}`);
    if (!match[3]) await makeLayers(base, match[1], match[2]);
    count += 1;
  }
}
console.log(count ? `Xong ${count} ảnh.` : "Không thấy ảnh nào đặt tên đúng (vd. gate-ivory-mobile.png).");
