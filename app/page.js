"use client";

import { useEffect, useState } from "react";

const API = "https://photograph-handhelds-procurement-floral.trycloudflare.com";


export default function Home() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("disconnected");
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch("https://photograph-handhelds-procurement-floral.trycloudflare.com/api/whatsapp/status");
        const data = await res.json();
        setStatus(data.status);
      } catch {
        setStatus("server-error");
      }
    };
    check();
    const timer = setInterval(check, 4000);
    return () => clearInterval(timer);
  }, []);

  async function pairWhatsApp() {
    setLoading(true);
    setMessage("");
    setCode("");
    try {
      const res = await fetch("https://photograph-handhelds-procurement-floral.trycloudflare.com/api/whatsapp/pair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر طلب كود الربط");
      setCode(data.code);
      setMessage("أدخل الكود في واتساب من الأجهزة المرتبطة.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function convertVideo() {
    if (!video) return;
    setLoading(true);
    setMessage("");
    try {
      const form = new FormData();
      form.append("video", video);
      const res = await fetch("https://photograph-handhelds-procurement-floral.trycloudflare.com/api/convert", {
        method: "POST",
        body: form
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "فشل التحويل");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "A7MD-sticker.webp";
      a.click();
      URL.revokeObjectURL(url);
      setMessage("تم تحويل الفيديو وتنزيل الستيكر.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  const labels = {
    connected: "متصل",
    connecting: "جاري الاتصال",
    disconnected: "غير متصل",
    "server-error": "السيرفر لا يستجيب"
  };

  return (
    <main dir="rtl" style={{
      minHeight: "100vh", background: "#090914", color: "white",
      display: "flex", justifyContent: "center", alignItems: "center",
      padding: 20, fontFamily: "Arial"
    }}>
      <div style={{
        width: "100%", maxWidth: 480, background: "#17172a",
        padding: 25, borderRadius: 22, border: "1px solid #393653"
      }}>
        <h1 style={{ textAlign: "center", color: "#a78bfa" }}>
          A7MD STICKERS
        </h1>
        <p style={{ textAlign: "center", color: "#aaa" }}>
          تحويل الفيديو إلى ستيكر واتساب
        </p>
        <hr style={{ borderColor: "#393653", margin: "25px 0" }} />

        <h3>ربط واتساب</h3>
        <p style={{ color: "#aaa" }}>الحالة: {labels[status] || status}</p>

        <input
          value={phone}
          onChange={e => setPhone(e.target.value)}
          placeholder="رقم الهاتف بالمفتاح الدولي"
          style={inputStyle}
          dir="ltr"
        />

        <button onClick={pairWhatsApp} disabled={loading || !phone.trim()} style={buttonStyle}>
          طلب كود الربط
        </button>

        {code && <div style={{
          background: "#24213b", padding: 15, borderRadius: 12,
          textAlign: "center", marginTop: 15
        }}>
          <h2 dir="ltr" style={{ color: "#a78bfa", letterSpacing: 3 }}>{code}</h2>
          <p>أدخل الكود في واتساب من الأجهزة المرتبطة ثم الربط برقم الهاتف.</p>
        </div>}

        <hr style={{ borderColor: "#393653", margin: "25px 0" }} />
        <h3>تحويل الفيديو</h3>
<input
          type="file"
          accept="video/*"
          onChange={e => setVideo(e.target.files?.[0] || null)}
          style={{ ...inputStyle, padding: 12 }}
        />

        {video && <p style={{ color: "#aaa" }}>{video.name}</p>}

        <button onClick={convertVideo} disabled={loading || !video} style={buttonStyle}>
          {loading ? "جاري التحويل..." : "تحويل وتنزيل الستيكر"}
        </button>

        {message && <p style={{ textAlign: "center", color: "#c4b5fd" }}>{message}</p>}

        <p style={{ color: "#777", textAlign: "center", marginTop: 25, fontSize: 12 }}>
          © A7MD Stickers
        </p>
      </div>
    </main>
  );
}

const inputStyle = {
  width: "100%", boxSizing: "border-box", padding: 15,
  marginTop: 10, marginBottom: 12, borderRadius: 10,
  border: "1px solid #494267", background: "#090914",
  color: "white", fontSize: 16
};

const buttonStyle = {
  width: "100%", padding: 15, border: 0, borderRadius: 10,
  background: "#8b5cf6", color: "white", fontSize: 16,
  cursor: "pointer", marginTop: 10
};

