/**
 * Text Curve
 * Chữ uốn theo cung tròn (như Canva): cung có chiều dài bằng đúng dòng chữ,
 * độ cong quyết định góc của cung — 0 thẳng, 50 nửa vòng tròn, 100 gần kín một vòng.
 * Số dương: cong vồng lên (∩), số âm: cong võng xuống (∪).
 *
 * Không dùng Konva để trang xem thiệp dùng chung được. Khung chữ (vùng nội dung, chưa gồm padding)
 * được editor đặt vừa khít cung (`curveBoxSize`), nên chỉ từ kích thước khung là dựng lại được
 * đúng đường cung (`curvePath`), không cần đo chữ lần nữa.
 */

/** Góc lớn nhất của cung ở độ cong ±100: chừa một khe để đầu và cuối chữ không chồng lên nhau */
export const MAX_CURVE_TURN = 0.94;
const MAX_ANGLE = Math.PI * 2 * MAX_CURVE_TURN;
const STRAIGHT = 0.01;

/** Góc cung (radian) theo độ cong -100..100 */
export const curveAngle = (amount: number) =>
  (Math.min(Math.abs(amount), 100) / 100) * MAX_ANGLE;

/**
 * Kích thước khung vừa khít cung cho một dòng chữ dài `textWidth`.
 * Chừa nửa cỡ chữ mỗi phía vì chữ được canh giữa theo đường cung.
 */
export const curveBoxSize = (
  textWidth: number,
  fontSize: number,
  amount: number,
  lineHeight = 1.2,
) => {
  const theta = curveAngle(amount);
  if (theta < STRAIGHT) {
    return { width: Math.ceil(textWidth), height: Math.ceil(fontSize * lineHeight) };
  }
  const radius = textWidth / theta;
  const half = theta / 2;
  const chord = theta > Math.PI ? 2 * radius : 2 * radius * Math.sin(half);
  return {
    width: Math.ceil(chord + fontSize),
    height: Math.ceil(radius * (1 - Math.cos(half)) + fontSize),
  };
};

/**
 * Đường cung (SVG path) trong khung `width × height`, chạy từ trái sang phải.
 * Bán kính suy ra từ chiều cao khung (khung do `curveBoxSize` đặt), nên khớp với lúc đo.
 */
export const curvePath = (width: number, height: number, fontSize: number, amount: number) => {
  const theta = curveAngle(amount);
  if (theta < STRAIGHT) {
    return `M 0,${height / 2} L ${width},${height / 2}`;
  }
  const half = theta / 2;
  const sag = Math.max(height - fontSize, 1);
  const radius = sag / (1 - Math.cos(half));
  const cx = width / 2;
  const dx = radius * Math.sin(half);
  const large = theta > Math.PI ? 1 : 0;
  const f = (n: number) => n.toFixed(2);

  if (amount > 0) {
    // Vồng lên: đỉnh cung cách mép trên nửa cỡ chữ, tâm đường tròn nằm phía dưới
    const cy = fontSize / 2 + radius;
    const y = cy - radius * Math.cos(half);
    return `M ${f(cx - dx)},${f(y)} A ${f(radius)} ${f(radius)} 0 ${large} 1 ${f(cx + dx)},${f(y)}`;
  }
  // Võng xuống: đáy cung cách mép dưới nửa cỡ chữ, tâm đường tròn nằm phía trên
  const cy = height - fontSize / 2 - radius;
  const y = cy + radius * Math.cos(half);
  return `M ${f(cx - dx)},${f(y)} A ${f(radius)} ${f(radius)} 0 ${large} 0 ${f(cx + dx)},${f(y)}`;
};
