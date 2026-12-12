"use client";

import { useState } from "react";

export default function Home() {
  const [video, setVideo] = useState(null);

  return (
    <main style={{
      minHeight: "100vh",
      background: "#090914",
      color: "white",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
      fontFamily: "Arial"
    }}>
      <div style={{
        width: "100%",
        maxWidth: 480,
        textAlign: "center",
        background: "#17172a",
        padding: 28,
        borderRadius: 24,
        border: "1px solid #33334d"
      }}>
        <h1 style={{fontSize: 38, color: "#a78bfa"}}>
          A7MD STICKERS
        </h1>

        <p style={{color: "#aaa"}}>
          Video to WhatsApp Audio Sticker
        </p>

        <label style={{
          display: "block",
          padding: 35,
          border: "2px dashed #8b5cf6",
          borderRadius: 18,
          cursor: "pointer",
          marginTop: 30
        }}>
          <div style={{fontSize: 45}}>🎬</div>
          <h3>اختار الفيديو</h3>
          <p style={{color: "#aaa"}}>
            {video ? video.name : "اضغط هنا لرفع فيديو"}
          </p>
          <input
            type="file"
            accept="video/*"
            hidden
            onChange={(e) => setVideo(e.target.files[0])}
          />
        </label>

        <button
          disabled={!video}
          style={{
            width: "100%",
            marginTop: 25,
            padding: 16,
            borderRadius: 12,
            border: 0,
            background: video ? "#8b5cf6" : "#444",
            color: "white",
            fontSize: 18,
            cursor: "pointer"
          }}
          onClick={() => alert("خدمة التحويل لم يتم ربطها بعد")}
        >
          تحويل إلى استيكر
        </button>

        <p style={{color: "#777", marginTop: 30}}>
          © A7MD Stickers
        </p>
      </div>
    </main>
  );
}
