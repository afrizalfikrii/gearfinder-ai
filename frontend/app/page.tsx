"use client";
import { useState } from "react";
import { Search, Sparkles, SlidersHorizontal, ArrowRight, Laptop, CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";

// Kurs konversi USD → IDR (tetap, bisa diupdate sesuai kondisi pasar)
const USD_TO_IDR = 16_000;

// Helper: format angka ke format Rupiah
function formatRupiah(usd: number): string {
  const idr = Math.round(usd * USD_TO_IDR);
  return "Rp " + idr.toLocaleString("id-ID");
}

// Helper: encode judul laptop untuk URL search
function encodeSearch(title: string): string {
  return encodeURIComponent(title.trim());
}

// Tipe data hasil rekomendasi dari backend
interface LaptopResult {
  brand: string;
  title: string;
  price: number;
  stars: number;
  score: number;
}

export default function Home() {
  const [budget, setBudget] = useState<number>(32_000_000);
  const [kriteria, setKriteria] = useState("");
  const [limit, setLimit] = useState<number>(5);
  const [hasil, setHasil] = useState<LaptopResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const quickHacks = [
    "Kebutuhan Coding & Web Dev",
    "Render 3D & Video Editing",
    "Gaming AAA Mentok Kanan"
  ];

  const cariRekomendasi = async () => {
    if (!kriteria.trim()) {
      setError("Silakan deskripsikan kebutuhan laptop Anda terlebih dahulu.");
      return;
    }
    setLoading(true);
    setHasil(null);
    setError(null);

    try {
      const budgetUSD = budget / USD_TO_IDR;
      const response = await fetch("http://localhost:8000/rekomendasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kriteria, budget: budgetUSD, limit }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.detail?.[0]?.msg ?? `Server error ${response.status}`);
      }

      const data = await response.json();
      setHasil(data.rekomendasi);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan tak dikenal.";
      setError(
        msg.includes("fetch")
          ? "Tidak dapat terhubung ke server. Pastikan backend FastAPI sedang berjalan."
          : msg
      );
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#000000] text-neutral-300 font-sans selection:bg-neutral-800 p-4 sm:p-8 md:p-12 flex justify-center">

      {/* Background Glow */}
      <div className="fixed top-0 inset-x-0 h-[500px] bg-linear-to-b from-neutral-900/50 to-transparent pointer-events-none"></div>

      <div className="w-full max-w-5xl relative z-10 flex flex-col gap-10 mt-8">

        {/* HEADER */}
        <div className="space-y-4">
          <h1 className="text-4xl sm:text-6xl font-medium tracking-tighter text-white">
            Temukan <span className="text-neutral-600">mesinmu.</span>
          </h1>
          <p className="text-neutral-400 text-lg max-w-xl font-light tracking-wide">
            Sistem kurasi cerdas bertenaga AI. Dirancang untuk menemukan perangkat keras yang presisi dengan alokasi dana Anda.
          </p>
        </div>

        {/* BENTO GRID */}
        <div className="grid md:grid-cols-3 gap-4">

          {/* Box Teks Input */}
          <div className="md:col-span-2 bg-[#0A0A0A] border border-white/10 hover:border-white/20 rounded-4xl p-8 transition-colors flex flex-col justify-between">
            <div>
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-widest flex items-center gap-2 mb-4">
                <Search className="w-4 h-4 text-neutral-400" /> Deskripsi Kebutuhan
              </label>
              <textarea
                rows={3}
                value={kriteria}
                onChange={(e) => { setKriteria(e.target.value); if (error) setError(null); }}
                placeholder="Contoh: Saya butuh laptop ringan untuk nugas, tapi kuat untuk render video..."
                className="w-full bg-transparent border-none text-white placeholder:text-neutral-700 outline-none resize-none font-light text-xl sm:text-2xl leading-relaxed"
              ></textarea>
            </div>
            <div className="flex flex-wrap gap-2 mt-6">
              {quickHacks.map((hack, idx) => (
                <button key={idx} onClick={() => { setKriteria(hack); setError(null); }}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 text-neutral-400 hover:text-white text-xs rounded-full transition-all"
                >
                  {hack}
                </button>
              ))}
            </div>
          </div>

          {/* Kolom Kanan */}
          <div className="flex flex-col gap-4">

            {/* Box Budget + Limit */}
            <div className="flex-1 bg-[#0A0A0A] border border-white/10 hover:border-white/20 rounded-4xl p-8 transition-colors flex flex-col justify-center">
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-widest flex items-center gap-2 mb-6">
                <SlidersHorizontal className="w-4 h-4 text-neutral-400" /> Alokasi Dana
              </label>
              <div className="text-3xl font-light text-white tracking-tighter mb-1">
                {formatRupiah(budget / USD_TO_IDR)}
              </div>
              <p className="text-[10px] text-neutral-600 font-mono mb-5">
                ≈ ${(budget / USD_TO_IDR).toLocaleString("en-US")} USD
              </p>
              <input
                type="range" min="8000000" max="65000000" step="500000" value={budget}
                onChange={(e) => setBudget(+e.target.value)}
                className="w-full h-1 bg-neutral-800 rounded-full appearance-none cursor-pointer accent-white"
              />
              <div className="flex justify-between text-[10px] text-neutral-700 font-mono mt-2">
                <span>Rp 8 jt</span>
                <span>Rp 65 jt</span>
              </div>

              {/* Limit Selector */}
              <div className="mt-6 pt-6 border-t border-white/5">
                <p className="text-xs font-medium text-neutral-500 uppercase tracking-widest mb-3">Jumlah Hasil</p>
                <div className="flex gap-2">
                  {[3, 5, 10].map((n) => (
                    <button
                      key={n}
                      onClick={() => setLimit(n)}
                      className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                        limit === n
                          ? "bg-white text-black"
                          : "bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white border border-white/5"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Tombol Submit */}
            <button
              onClick={cariRekomendasi} disabled={loading}
              className="h-24 bg-white hover:bg-neutral-200 text-black rounded-4xl flex items-center justify-between px-8 transition-all disabled:opacity-50 active:scale-[0.98]"
            >
              <span className="font-medium text-lg">
                {loading ? "Menganalisis..." : "Kurasi Sekarang"}
              </span>
              <div className={`w-10 h-10 rounded-full bg-black/10 flex items-center justify-center ${loading ? "animate-spin" : ""}`}>
                {loading ? <Sparkles className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
              </div>
            </button>

          </div>
        </div>

        {/* ERROR STATE */}
        {error && (
          <div className="flex items-start gap-4 bg-red-950/30 border border-red-900/50 rounded-3xl p-6 animate-[slideUp_0.4s_ease-out]">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-300">Terjadi Kesalahan</p>
              <p className="text-sm text-red-400/80 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* RESULTS AREA */}
        {hasil && (
          <div className="mt-2 animate-[slideUp_0.6s_ease-out]">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 uppercase tracking-widest mb-6 pl-2">
              <CheckCircle2 className="w-4 h-4 text-neutral-400" />
              Ditemukan {hasil.length} dari {limit} hasil yang diminta
            </div>

            {hasil.length === 0 ? (
              <div className="bg-[#0A0A0A] border border-white/10 rounded-4xl p-12 text-center text-neutral-500">
                Tidak ada laptop yang ditemukan di bawah {formatRupiah(budget / USD_TO_IDR)}. Coba naikkan anggaran.
              </div>
            ) : (
              <div className="grid gap-4">
                {hasil.map((laptop, index) => (
                  <div key={index} className="bg-[#0A0A0A] border border-white/10 hover:border-white/20 rounded-4xl p-4 sm:p-6 transition-all flex flex-col sm:flex-row gap-6 items-center group">

                    {/* Visual Box */}
                    <div className="w-full sm:w-24 h-24 rounded-2xl bg-neutral-900 flex flex-col items-center justify-center shrink-0">
                      <Laptop className="w-8 h-8 text-neutral-600 mb-1 group-hover:text-neutral-400 transition-colors" />
                      <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">{laptop.brand}</span>
                    </div>

                    {/* Spesifikasi */}
                    <div className="flex-1 text-center sm:text-left">
                      <div className="flex justify-center sm:justify-start gap-2 mb-2">
                        {index === 0 && (
                          <span className="px-3 py-1 rounded-full bg-white text-black text-[10px] font-bold tracking-widest uppercase">
                            Top Match
                          </span>
                        )}
                        <span className="px-3 py-1 rounded-full bg-neutral-900 text-neutral-400 text-[10px] font-medium border border-white/5">
                          ⭐ {laptop.stars}
                        </span>
                      </div>
                      <h3 className="text-base font-medium text-neutral-200 leading-snug mb-3">
                        {laptop.title}
                      </h3>

                      {/* Bar Akurasi */}
                      <div className="flex items-center justify-center sm:justify-start gap-3 mb-4">
                        <span className="text-[10px] text-neutral-500 font-medium uppercase tracking-widest">Akurasi AI</span>
                        <div className="w-32 h-1 bg-neutral-900 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-neutral-400 rounded-full"
                            style={{ width: `${laptop.score}%` }}
                          ></div>
                        </div>
                        <span className="text-[10px] text-neutral-400">{laptop.score}%</span>
                      </div>

                      {/* Marketplace Links */}
                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        <a
                          href={`https://www.tokopedia.com/search?st=product&q=${encodeSearch(laptop.title)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-950/40 hover:bg-green-900/50 border border-green-900/50 text-green-400 text-[10px] font-medium rounded-full transition-all"
                        >
                          <ExternalLink className="w-3 h-3" /> Tokopedia
                        </a>
                        <a
                          href={`https://shopee.co.id/search?keyword=${encodeSearch(laptop.title)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-950/40 hover:bg-orange-900/50 border border-orange-900/50 text-orange-400 text-[10px] font-medium rounded-full transition-all"
                        >
                          <ExternalLink className="w-3 h-3" /> Shopee
                        </a>
                      </div>
                    </div>

                    {/* Harga */}
                    <div className="sm:text-right shrink-0">
                      <p className="text-2xl font-light text-white tracking-tight">
                        {formatRupiah(laptop.price)}
                      </p>
                      <p className="text-[11px] text-neutral-600 font-mono mt-1">
                        ≈ ${laptop.price.toLocaleString("en-US")} USD
                      </p>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}