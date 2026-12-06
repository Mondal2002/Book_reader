let ocrPromise = null;

async function createOCR() {
  const { PaddleOCR } = await import("@paddleocr/paddleocr-js");

  return PaddleOCR.create({
    lang: "en",
    ocrVersion: "PP-OCRv6",
    ortOptions: {
      backend: "auto",
    },
  });
}

async function getOCR() {
  if (!ocrPromise) {
    ocrPromise = createOCR();
  }

  return ocrPromise;
}

export async function extractTextWithPaddle(file) {
  const ocr = await getOCR();

  const [result] = await ocr.predict(file);

  return result.items.map((item) => item.text).join("\n");
}
