"use client";

import { useState, type ChangeEvent } from "react";
// import { extractTextWithPaddle } from "../lib/paddler-ocr";

import { Capacitor } from "@capacitor/core";
import { extractText } from "../lib/ocr";

export default function Home() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    setLoading(true);

    try {
      const rawText = await extractText(file);

      setText(rawText);
      setAudioUrl("");

      try {
        const response = await fetch(
          "https://nfd30s1kz1.execute-api.ap-south-1.amazonaws.com/Prod/correct",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              text: rawText,
            }),
          },
        );

        if (!response.ok) {
          throw new Error("Text correction failed");
        }

        const result: { corrected_text?: unknown } = await response.json();

        if (typeof result.corrected_text !== "string") {
          throw new Error("Text correction returned an invalid response");
        }

        setText(result.corrected_text);
      } catch (err) {
        console.error(err);
        alert("Text extracted, but could not be improved");
      }
    } catch (err) {
      console.error(err);
      alert("OCR Failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateAudio() {
    if (!text.trim()) {
      alert("No text found");
      return;
    }

    setAudioLoading(true);

    try {
      const response = await fetch(
        "https://nfd30s1kz1.execute-api.ap-south-1.amazonaws.com/Prod/audio",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "audio/mpeg",
          },
          body: JSON.stringify({
            text,
          }),
        },
      );

      if (!response.ok) {
        throw new Error("Audio generation failed");
      }

      const contentType = response.headers.get("content-type");
      if (!contentType?.includes("audio/mpeg")) {
        throw new Error(
          `Expected audio/mpeg but received ${contentType ?? "unknown content type"}`,
        );
      }

      const blob = await response.blob();

      const url = URL.createObjectURL(blob);

      setAudioUrl(url);

      // const audio = new Audio(url);

      // audio.play();
    } catch (err) {
      console.error(err);
      alert("Failed to generate audio");
    } finally {
      setAudioLoading(false);
    }
  }

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "900px",
        margin: "0 auto",
      }}
    >
      <h1>📖 Book Reader OCR</h1>

      <input
        id="file-upload"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        style={{ display: "none" }}
      />

      <label
        htmlFor="file-upload"
        style={{
          display: "inline-block",
          padding: "12px 20px",
          backgroundColor: "#2563eb",
          color: "white",
          borderRadius: "8px",
          cursor: "pointer",
          fontWeight: "bold",
          marginBottom: "20px",
        }}
      >
        📷 Choose Image
      </label>

      {loading && <p>🔍 Extracting and improving text...</p>}

      {text && (
        <>
          <h2>Extracted Text</h2>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={15}
            style={{
              width: "100%",
              padding: "10px",
            }}
          />

          <br />
          <br />

          <button
            onClick={handleGenerateAudio}
            disabled={audioLoading}
            style={{
              padding: "10px 20px",
              cursor: "pointer",
            }}
          >
            {audioLoading ? "Generating Audio..." : "🎧 Generate Audio"}
          </button>
        </>
      )}

      {audioUrl && (
        <>
          <h2>Generated Audio</h2>

          <audio
            controls
            src={audioUrl}
            style={{
              width: "100%",
            }}
          />

          <br />
          <br />

          <a href={audioUrl} download="book.mp3">
            ⬇️ Download MP3
          </a>
        </>
      )}
    </div>
  );
}
