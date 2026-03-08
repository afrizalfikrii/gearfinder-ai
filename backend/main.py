from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, field_validator
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from sentence_transformers import SentenceTransformer, util
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import sys

# 1. Inisialisasi Aplikasi API
app = FastAPI(title="Smart Laptop Recommender API (Hybrid Search)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# PERSIAPAN DATA & AI DEEP LEARNING
# ==========================================
print("📥 Memuat Dataset Laptop...")
try:
    df = pd.read_csv("gaming_laptops_2026_q1.csv")
    df['description'] = df['description'].fillna('')
    df['brand'] = df['brand'].fillna('Unknown')
    df['title'] = df['title'].fillna('Unknown Laptop')
    
    # Membuat "Profil Super"
    df['profil_spesifikasi'] = df['brand'] + " " + df['title'] + " " + df['description']
    
    # --- BAGIAN AJAIB (DEEP LEARNING) ---
    print("🧠 Mengunduh/Memuat Model Deep Learning (MiniLM)...")
    print("⏳ (Jika ini pertama kali, akan memakan waktu 1-2 menit untuk download file 80MB)")
    # Model ini akan otomatis didownload dan disimpan di cache laptop Anda
    model = SentenceTransformer('paraphrase-multilingual-MiniLM-L12-v2')
    
    print("🔄 AI sedang membaca dan memahami 600+ spesifikasi laptop (Embedding)...")
    laptop_embeddings = model.encode(df['profil_spesifikasi'].tolist(), convert_to_tensor=True)

    # --- TF-IDF untuk pencocokan kata kunci spesifik (RTX 4090, 240Hz, dsb) ---
    print("📊 Membangun Indeks TF-IDF untuk Hybrid Search...")
    vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2))
    tfidf_matrix = vectorizer.fit_transform(df['profil_spesifikasi'])

    print("✅ Hybrid Search Siap! (TF-IDF 40% + Semantic 60%)")
except Exception as e:
    print(f"❌ ERROR KRITIS saat startup: {e}")
    print("🛑 Server tidak dapat berjalan tanpa model dan data. Periksa file CSV dan koneksi internet.")
    sys.exit(1)

# ==========================================
# STRUKTUR DATA REQUEST
# ==========================================
class RequestRekomendasi(BaseModel):
    kriteria: str
    budget: float
    limit: int = 5  # Default 5 hasil, bisa dipilih user

    @field_validator('budget')
    @classmethod
    def budget_harus_positif(cls, v):
        if v <= 0:
            raise ValueError('Budget harus lebih dari $0')
        return v

    @field_validator('kriteria')
    @classmethod
    def kriteria_tidak_boleh_kosong(cls, v):
        if not v.strip():
            raise ValueError('Deskripsi kebutuhan tidak boleh kosong')
        return v.strip()

    @field_validator('limit')
    @classmethod
    def limit_valid(cls, v):
        if not (1 <= v <= 10):
            raise ValueError('Limit harus antara 1 sampai 10')
        return v

# ==========================================
# ENDPOINT API UNTUK REKOMENDASI NLP
# ==========================================
@app.post("/rekomendasi")
def get_rekomendasi(req: RequestRekomendasi):
    # 1. Ubah teks input pengguna menjadi Vektor Makna (Embedding)
    user_embedding = model.encode(req.kriteria, convert_to_tensor=True)
    
    # 2. Hitung Semantic Score (Sentence Transformer — memahami makna & konteks)
    cos_scores = util.cos_sim(user_embedding, laptop_embeddings)[0].cpu().numpy()

    # 3. Hitung TF-IDF Score (mencocokkan kata kunci spesifik: RTX, Hz, RAM, dll)
    tfidf_query = vectorizer.transform([req.kriteria])
    tfidf_scores = cosine_similarity(tfidf_query, tfidf_matrix).flatten()

    # 4. Gabungkan kedua skor: 60% Semantic + 40% TF-IDF (Hybrid Search)
    skor_hybrid = (0.6 * cos_scores) + (0.4 * tfidf_scores)
    
    # 5. Masukkan skor hybrid ke dataframe
    df_hasil = df.copy()
    df_hasil['skor_kecocokan'] = skor_hybrid
    
    # 4. Filter budget
    df_hasil = df_hasil[df_hasil['price'] <= req.budget]
    
    # 5. Urutkan dari yang skor maknanya paling tinggi
    df_hasil = df_hasil.sort_values(by='skor_kecocokan', ascending=False)
    
    # 6. Ambil sejumlah hasil sesuai pilihan user
    top_n = df_hasil.head(req.limit)
    
    # 7. Format hasil
    hasil_rekomendasi = []
    for _, row in top_n.iterrows():
        # Karena ini Deep Learning, skor kecocokan jarang sekali persis 0
        if row['skor_kecocokan'] > 0.1: # Pasang ambang batas minimal 10% kemiripan
            stars = row['stars'] if not pd.isna(row['stars']) else 0.0
            
            hasil_rekomendasi.append({
                "brand": row['brand'],
                "title": row['title'],
                "price": row['price'],
                "stars": stars,
                # Skor biasanya berupa desimal kecil, kita kalikan 100 agar jadi persentase
                "score": round(float(row['skor_kecocokan']) * 100, 1) 
            })
            
    return {"rekomendasi": hasil_rekomendasi}