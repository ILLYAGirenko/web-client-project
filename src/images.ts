type Crop = "card" | "square" | "wide";

const profiles = {
  full: { card: [320, 480, 640, 960], square: [480, 720], wide: [960, 1440] },
  medium: { card: [320, 480, 640, 960], square: [480, 720], wide: [960, 1200] },
  small: { card: [320, 480, 640, 800], square: [320, 480], wide: [640, 800] },
  compact: { card: [240, 320, 480, 600], square: [320, 448], wide: [480, 672] },
} as const;

const codes = new Map<string, keyof typeof profiles>([
  ["beagle", "medium"], ["giant-schnauzer", "medium"],
  ["medium-poodle", "small"], ["siberian-husky", "small"], ["siamese-cat", "compact"],
  ["bichon-frise", "full"], ["british-shorthair", "full"], ["egyptian-mau", "full"],
  ["golden-retriever", "full"], ["greyhound", "full"], ["irish-setter", "full"],
  ["maine-coon", "full"], ["norwegian-forest-cat", "full"], ["pug", "full"],
]);

export function imageProfile(code: string) {
  const key = codes.get(code);
  return key && profiles[key];
}

export function buildImagePath(code: string, width: number, crop: Crop = "card"): string {
  const suffix = crop === "card" ? "" : `-${crop}`;
  return `./images/breeds/${encodeURIComponent(code)}${suffix}-${width}.webp`;
}

export function buildSrcset(code: string, widths: readonly number[], crop: Crop = "card"): string {
  return widths.map(w => `${buildImagePath(code, w, crop)} ${w}w`).join(", ");
}

// auto враховує фактичну ширину мініатюри. Запасний розрахунок для сітки
// віднімає поля сторінки, панель із проміжком, проміжки колонок і поля картки.
export const CARD_SIZES = "auto, (width >= 74rem) calc(44rem / 3), " +
  "(width >= 58rem) calc(50vw - 13.5rem), (width >= 40rem) calc(50vw - 3.5rem), calc(100vw - 4rem)";

export function setBreedImage(image: HTMLImageElement, code: string): void {
  const profile = imageProfile(code);
  if (profile === undefined) return;
  const picture = image.closest("picture");
  if (picture === null) {
    image.loading = "lazy";
    image.width = 480;
    image.height = 360;
    image.sizes = CARD_SIZES;
    image.srcset = buildSrcset(code, profile.card);
    image.src = buildImagePath(code, 480);
    return;
  }

  for (const crop of ["wide", "square"] as const) {
    const source = image.ownerDocument.createElement("source");
    source.type = "image/webp";
    if (crop === "wide") source.media = "(width >= 40rem)";
    source.sizes = crop === "wide"
      ? "(width >= 74rem) 57rem, (width >= 58rem) calc(100vw - 17rem), calc(100vw - 2rem)"
      : "calc(100vw - 2rem)";
    source.width = profile[crop][0];
    source.height = crop === "wide" ? source.width * 9 / 16 : source.width;
    source.srcset = buildSrcset(code, profile[crop], crop);
    picture.insertBefore(source, image);
  }
  image.fetchPriority = "high";
  image.src = buildImagePath(code, profile.square[0], "square");
}
