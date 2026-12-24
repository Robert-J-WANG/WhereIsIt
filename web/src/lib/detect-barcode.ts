import { BarcodeDetector } from "barcode-detector/ponyfill";

// Retail products use EAN-13 or EAN-8. A 12-digit UPC is read as EAN-13.
const detector = new BarcodeDetector({ formats: ["ean_13", "ean_8"] });

// Returns null when the current video frame has no readable barcode.
export async function detectBarcode(
  video: HTMLVideoElement,
): Promise<string | null> {
  const barcodes = await detector.detect(video);

  return barcodes[0]?.rawValue ?? null;
}
