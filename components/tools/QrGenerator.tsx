"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { contrastRatio, normalizeHex, wifiPayload } from "../../lib/tools/qr";
import { btnPrimary, fieldClass, useToolTracking } from "./ui";

type Kind = "text" | "wifi";

function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function QrGenerator({ slug }: { slug: string }) {
  const [kind, setKind] = useState<Kind>("text");
  const [text, setText] = useState("");
  const [wifi, setWifi] = useState({ ssid: "", password: "", security: "WPA" as "WPA" | "WEP" | "nopass", hidden: false });
  const [size, setSize] = useState(512);
  const [level, setLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [margin, setMargin] = useState(2);
  const [dark, setDark] = useState("#000000");
  const [light, setLight] = useState("#ffffff");
  const [error, setError] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const track = useToolTracking(slug);

  const payload = useMemo(() => (kind === "text" ? text.trim() : wifi.ssid.trim() ? wifiPayload(wifi.ssid, wifi.password, wifi.security, wifi.hidden) : ""), [kind, text, wifi]);
  const darkHex = normalizeHex(dark) ?? "#000000";
  const lightHex = normalizeHex(light) ?? "#ffffff";
  const contrast = contrastRatio(darkHex, lightHex);
  const options = { width: size, margin, errorCorrectionLevel: level, color: { dark: darkHex, light: lightHex } } as const;

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!payload) {
      canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
      setError("");
      return;
    }
    import("qrcode")
      .then((QR) => QR.toCanvas(canvas, payload, options))
      .then(() => { if (!cancelled) { setError(""); track(); } })
      .catch(() => { if (!cancelled) setError("This is too much data for one QR code. Shorten the text or use a lower error correction level."); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payload, size, level, margin, darkHex, lightHex]);

  function downloadPng() {
    canvasRef.current?.toBlob((b) => b && download(b, "qr-code.png"), "image/png");
  }
  async function downloadSvg() {
    const QR = await import("qrcode");
    const svg = await QR.toString(payload, { type: "svg", margin, errorCorrectionLevel: level, color: { dark: darkHex, light: lightHex } });
    download(new Blob([svg], { type: "image/svg+xml" }), "qr-code.svg");
  }

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_20rem]">
      <div className="space-y-5">
        <div role="group" aria-label="What should the QR code contain?" className="flex gap-2">
          {([["text", "Link or text"], ["wifi", "Wi-Fi network"]] as const).map(([k, l]) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${kind === k ? "bg-navy-900 text-white" : "border border-line bg-white hover:bg-slate-50"}`}>{l}</button>
          ))}
        </div>

        {kind === "text" ? (
          <div>
            <label htmlFor="qr-text" className="mb-2 block text-sm font-bold">Link or text</label>
            <textarea id="qr-text" value={text} onChange={(e) => setText(e.target.value)} rows={3} className={fieldClass} placeholder="https://yourwebsite.com" />
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label htmlFor="qr-ssid" className="mb-2 block text-sm font-bold">Network name</label>
              <input id="qr-ssid" value={wifi.ssid} onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })} className={fieldClass} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="qr-pass" className="mb-2 block text-sm font-bold">Password</label>
                <input id="qr-pass" value={wifi.password} onChange={(e) => setWifi({ ...wifi, password: e.target.value })} disabled={wifi.security === "nopass"} className={fieldClass} autoComplete="off" />
              </div>
              <div>
                <label htmlFor="qr-sec" className="mb-2 block text-sm font-bold">Security</label>
                <select id="qr-sec" value={wifi.security} onChange={(e) => setWifi({ ...wifi, security: e.target.value as typeof wifi.security })} className={fieldClass}>
                  <option value="WPA">WPA / WPA2 / WPA3</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">No password</option>
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={wifi.hidden} onChange={(e) => setWifi({ ...wifi, hidden: e.target.checked })} /> Hidden network</label>
            <p className="text-xs text-muted">The password stays in your browser. It is used only to draw the code.</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="qr-size" className="mb-2 block text-sm font-bold">Size: {size} px</label>
            <input id="qr-size" type="range" min={200} max={1000} step={50} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label htmlFor="qr-margin" className="mb-2 block text-sm font-bold">Quiet border: {margin}</label>
            <input id="qr-margin" type="range" min={0} max={8} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label htmlFor="qr-level" className="mb-2 block text-sm font-bold">Error correction</label>
            <select id="qr-level" value={level} onChange={(e) => setLevel(e.target.value as typeof level)} className={fieldClass}>
              <option value="L">Low (smallest code)</option>
              <option value="M">Medium (recommended)</option>
              <option value="Q">Quartile</option>
              <option value="H">High (most damage-proof)</option>
            </select>
          </div>
          <div className="flex gap-4">
            <div>
              <label htmlFor="qr-dark" className="mb-2 block text-sm font-bold">Code colour</label>
              <input id="qr-dark" type="color" value={darkHex} onChange={(e) => setDark(e.target.value)} className="h-11 w-16 cursor-pointer rounded-lg border border-line" />
            </div>
            <div>
              <label htmlFor="qr-light" className="mb-2 block text-sm font-bold">Background</label>
              <input id="qr-light" type="color" value={lightHex} onChange={(e) => setLight(e.target.value)} className="h-11 w-16 cursor-pointer rounded-lg border border-line" />
            </div>
          </div>
        </div>
        {contrast < 4 && <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">These colours are too similar. The code may not scan. Use a dark code on a light background.</p>}
      </div>

      <div>
        <div className="flex aspect-square items-center justify-center rounded-2xl border border-line bg-white p-3">
          {!payload && <p className="px-6 text-center text-muted">Your QR code will appear here.</p>}
          <canvas ref={canvasRef} className={`max-h-full max-w-full ${payload && !error ? "" : "hidden"}`} aria-label="Your QR code" role="img" />
          {error && <p role="alert" className="px-4 text-center text-sm font-semibold text-red-700">{error}</p>}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={downloadPng} disabled={!payload || !!error} className={`${btnPrimary} disabled:cursor-not-allowed disabled:bg-slate-300`}>Download PNG</button>
          <button type="button" onClick={downloadSvg} disabled={!payload || !!error} className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-bold text-white hover:bg-navy-800 disabled:cursor-not-allowed disabled:bg-slate-300">Download SVG</button>
        </div>
        <p className="mt-3 text-xs text-muted">Always scan a test print with your phone before you use the code.</p>
      </div>
    </div>
  );
}
