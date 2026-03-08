# 🎮 GearFinder AI — Gaming Laptop Recommender

Sistem rekomendasi laptop gaming berbasis **AI Hybrid Search** yang menggabungkan *Semantic Search* (Sentence Transformers) dan *Keyword Matching* (TF-IDF) untuk hasil yang akurat dan relevan.

> Ketik kebutuhan Anda dalam bahasa natural — AI akan menemukan laptop gaming terbaik sesuai budget.

---

## ✨ Fitur Utama

- 🧠 **Hybrid AI Search** — 60% Semantic (makna) + 40% TF-IDF (kata kunci spesifik)
- 💬 **Natural Language Input** — Dukung Bahasa Indonesia & Inggris
- 💰 **Filter Budget Rupiah** — Slider Rp 8 juta hingga Rp 65 juta
- 🔢 **Pilihan Jumlah Hasil** — Tampilkan 3, 5, atau 10 laptop
- 🛒 **Link Marketplace** — Tombol langsung ke Tokopedia & Shopee
- ⚠️ **Error UI yang Proper** — Tidak ada `alert()`, semua error tampil elegan

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | Next.js 16, TypeScript, Tailwind CSS v4 |
| Backend | FastAPI, Python |
| AI / NLP | Sentence Transformers (`paraphrase-multilingual-MiniLM-L12-v2`), scikit-learn TF-IDF |
| Data | Dataset 600+ Gaming Laptops 2026 Q1 (CSV) |

---

## 🚀 Cara Menjalankan

### Prasyarat
- Python 3.10+
- Node.js 18+

### 1. Clone Repository
```bash
git clone https://github.com/USERNAME/laptop_recommender.git
cd laptop_recommender
```

### 2. Jalankan Backend
```bash
cd backend
python -m venv env
env\Scripts\activate        # Windows
# source env/bin/activate   # Mac/Linux

pip install -r requirements.txt
uvicorn main:app --reload
```

> ⏳ Pertama kali berjalan, model Sentence Transformer (~80MB) akan didownload otomatis.

Backend berjalan di: `http://localhost:8000`

### 3. Jalankan Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend berjalan di: `http://localhost:3000`

---

## 🧠 Cara Kerja AI

```
Input User: "laptop gaming RTX 4080 layar 240Hz untuk competitive"
      │
      ├── Sentence Transformer ──► Semantic Vector  (60%)
      │    └─ Memahami makna & konteks kalimat
      │
      └── TF-IDF ─────────────────► Keyword Score   (40%)
           └─ Mencocokkan kata kunci spesifik (RTX, Hz, RAM)
                            │
                            ▼
                    Skor Hybrid Gabungan
                            │
                            ▼
               Filter Budget + Urutkan + Tampilkan
```

---

## 📁 Struktur Proyek

```
laptop_recommender/
├── backend/
│   ├── main.py                    # FastAPI server + Hybrid AI logic
│   ├── requirements.txt           # Python dependencies
│   └── gaming_laptops_2026_q1.csv # Dataset laptop gaming
└── frontend/
    ├── app/
    │   ├── page.tsx               # Main UI component
    │   ├── layout.tsx             # Root layout + metadata
    │   └── globals.css            # Global styles + animasi
    └── package.json
```

---

## 📝 Contoh Query

```
✅ "Laptop gaming RTX 4090 untuk main game AAA mentok kanan"
✅ "Laptop tipis buat gaming casual dan streaming ringan"
✅ "High refresh rate 240Hz competitive FPS gaming"
✅ "Laptop gaming yang bisa untuk content creator juga"
```

---

*Dibuat untuk tugas Machine Learning — Semester 6*
