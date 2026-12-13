import express from "express";
import cors from "cors";
import multer from "multer";
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason
} from "@whiskeysockets/baileys";
import fs from "fs";
import path from "path";
import os from "os";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import { execFile } from "child_process";
import { promisify } from "util";
import ffmpegPath from "ffmpeg-static";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SESSION_DIR = path.join(__dirname, "session");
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

let sock = null;
let status = "disconnected";
let starting = false;
let reconnectTimer = null;

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function startWhatsApp() {
  if (starting) return;
  if (sock) return;

  starting = true;

  try {
    const { state, saveCreds } =
      await useMultiFileAuthState(SESSION_DIR);

    sock = makeWASocket({
      auth: state,
      printQRInTerminal: false,
      syncFullHistory: false,
      markOnlineOnConnect: false
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", update => {
      if (update.connection === "open") {
        status = "connected";
        console.log("WhatsApp connected");
      }

      if (update.connection === "close") {
        const code = update.lastDisconnect?.error?.output?.statusCode;
        status = "disconnected";
        sock = null;

        if (code !== DisconnectReason.loggedOut) {
          clearTimeout(reconnectTimer);
          reconnectTimer = setTimeout(startWhatsApp, 3000);
        }
      }

      if (update.connection === "connecting") {
        status = "connecting";
      }
    });
  } finally {
    starting = false;
  }
}

app.get("/", (req, res) => {
  res.send("A7MD Stickers Server is running");
});

app.post("/api/whatsapp/pair", async (req, res) => {
  try {
    const phone = String(req.body.phone || "").replace(/\D/g, "");

    if (phone.length < 10 || phone.length > 15) {
      return res.status(400).json({ error: "رقم الهاتف غير صحيح" });
    }

    const { state } = await useMultiFileAuthState(SESSION_DIR);

    if (state.creds.registered) {
      await startWhatsApp();
      return res.status(409).json({
        error: "يوجد حساب واتساب مربوط بالفعل",
        status
      });
    }

    await startWhatsApp();

    for (let i = 0; i < 20 && !sock; i++) {
      await wait(500);
    }

    if (!sock) throw new Error("Socket not ready");

    const code = await sock.requestPairingCode(phone);
    res.json({ success: true, code });
  } catch (error) {
    console.error("Pairing error:", error.message);
    res.status(500).json({ error: "تعذر إنشاء كود الربط" });
  }
});

app.get("/api/whatsapp/status", (req, res) => {
  res.json({ status, connected: status === "connected" });
});

app.post("/api/convert", upload.single("video"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "ارفع فيديو أولاً" });
  }

  const dir = path.join(os.tmpdir(), randomUUID());
  fs.mkdirSync(dir, { recursive: true });

  const input = path.join(dir, "input.mp4");
  const sticker = path.join(dir, "sticker.webp");

  try {
    fs.writeFileSync(input, req.file.buffer);

    await exec(ffmpegPath, [
      "-y", "-i", input,
      "-t", "8",
      "-vf",
      "fps=12,scale=384:384:force_original_aspect_ratio=decrease,pad=384:384:(ow-iw)/2:(oh-ih)/2",
      "-an",
      "-loop", "0",
      "-c:v", "libwebp",
      "-quality", "55",
      sticker
    ]);

    if (!sock || status !== "connected" || !sock.user?.id) {
      throw new Error("WhatsApp is not connected");
    }

    await sock.sendMessage(sock.user.id, {
      sticker: fs.readFileSync(sticker)
    });

    res.download(sticker, "A7MD-sticker.webp", () => {
      fs.rmSync(dir, { recursive: true, force: true });
    });
  } catch (error) {
    fs.rmSync(dir, { recursive: true, force: true });
    console.error("Conversion error:", error.message);
    res.status(500).json({ error: "فشل تحويل الفيديو" });
  }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`A7MD Server running on ${PORT}`);
});

startWhatsApp().catch(console.error);
Select-String -Path .\server\index.js -Pattern '<<<<<<<|=======|>>>>>>>'
