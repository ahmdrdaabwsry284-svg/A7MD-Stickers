import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import os from "os";
import path from "path";
import { randomUUID } from "crypto";
import { execFile } from "child_process";
import ffmpegPath from "ffmpeg-static";
import { promisify } from "util";

const app = express();
const exec = promisify(execFile);

app.use(cors());
app.use(express.json());

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, file.mimetype.startsWith("video/"));
  }
});

app.get("/", (req, res) => {
  res.send("A7MD Stickers Server is running");
});

app.post("/api/convert", upload.single("video"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Please upload a video" });
  }

  const dir = path.join(os.tmpdir(), randomUUID());
  fs.mkdirSync(dir, { recursive: true });

  const input = path.join(dir, "input.mp4");
  const sticker = path.join(dir, "sticker.webp");
  const audio = path.join(dir, "audio.m4a");

  try {
    fs.writeFileSync(input, req.file.buffer);

    await exec(ffmpegPath, [
      "-y", "-i", input,
      "-t", "8",
      "-vf", "fps=12,scale=384:384:force_original_aspect_ratio=decrease,pad=384:384:(ow-iw)/2:(oh-ih)/2",
      "-an",
      "-loop", "0",
      "-c:v", "libwebp",
      "-quality", "55",
      sticker
    ]);

    await exec(ffmpegPath, [
      "-y", "-i", input,
      "-t", "8",
      "-vn",
      "-c:a", "aac",
      "-b:a", "96k",
      audio
    ]);

    res.download(sticker, "A7MD-sticker.webp", () => {
      fs.rmSync(dir, { recursive: true, force: true });
    });

  } catch (error) {
    fs.rmSync(dir, { recursive: true, force: true });
    console.error(error);
    res.status(500).json({ error: "Conversion failed" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(A7MD Server running on ${PORT});
});
