import { Filesystem, Directory } from "@capacitor/filesystem";
import { TextRecognition, Script } from "@capacitor-mlkit/text-recognition";

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result !== "string") {
        reject(new Error("Could not read image"));
        return;
      }

      resolve(result.split(",")[1]);
    };

    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function extractTextWithMLKit(file: File): Promise<string> {
  const base64 = await fileToBase64(file);

  const extension =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "") || "jpg";

  const filename = `ocr-${Date.now()}.${extension}`;

  const savedFile = await Filesystem.writeFile({
    path: filename,
    data: base64,
    directory: Directory.Cache,
  });

  try {
    const result = await TextRecognition.processImage({
      path: savedFile.uri,
      script: Script.Latin,
    });

    if (!result.text.trim()) {
      throw new Error("No text detected in image");
    }

    return result.text;
  } finally {
    await Filesystem.deleteFile({
      path: filename,
      directory: Directory.Cache,
    }).catch((error) => {
      console.warn("Could not delete temporary OCR image:", error);
    });
  }
}
