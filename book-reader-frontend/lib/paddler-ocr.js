let ocrPromise = null;

async function createOCR() {
  const { PaddleOCR } = await import("@paddleocr/paddleocr-js");

  return PaddleOCR.create({
    textDetectionModelName: "PP-OCRv6_tiny_det",
    textRecognitionModelName: "PP-OCRv6_tiny_rec",
    worker: true,
    ortOptions: {
      backend: "wasm",
      wasmPaths: "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.24.3/dist/",
      numThreads: 1,
      simd: true,
    },
  });
}

async function getOCR() {
  if (!ocrPromise) {
    ocrPromise = createOCR();
  }

  try {
    return await ocrPromise;
  } catch (error) {
    ocrPromise = null;
    throw error;
  }
}

export async function extractTextWithPaddle(file) {
  const ocr = await getOCR();

  const [result] = await ocr.predict(file);

  if (!result) {
    throw new Error("OCR returned no result.");
  }

  return result.items.map((item) => item.text).join("\n");
}
