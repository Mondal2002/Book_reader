import Tesseract from "tesseract.js";

function preprocessImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");

        // Resize large images while preserving their aspect ratio.
        const maxWidth = 2200;
        const scale = Math.min(1, maxWidth / image.width);

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const ctx = canvas.getContext("2d");

        if (!ctx) {
          throw new Error("Could not process image");
        }

        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        const pixels = imageData.data;
        const contrast = 1.4;

        for (let i = 0; i < pixels.length; i += 4) {
          const gray =
            0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];

          const enhanced = Math.max(
            0,
            Math.min(255, (gray - 128) * contrast + 128),
          );

          pixels[i] = enhanced;
          pixels[i + 1] = enhanced;
          pixels[i + 2] = enhanced;
        }

        ctx.putImageData(imageData, 0, 0);

        resolve(canvas);
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(url);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not load image"));
    };

    image.src = url;
  });
}

export async function extractText(file) {
  const processedImage = await preprocessImage(file);

  const result = await Tesseract.recognize(processedImage, "eng");

  return result.data.text;
}
