// lib/ocr.js

import Tesseract from "tesseract.js";

export async function extractText(file) {
  const result = await Tesseract.recognize(file, "eng");

  return result.data.text;
}
