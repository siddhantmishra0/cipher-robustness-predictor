# 🔐 Cipher Robustness Predictor

> **ML + Cryptography Research Tool** — Predict the robustness of classical ciphers using statistical feature analysis and a trained Random Forest classifier.

---

## Overview

The Cipher Robustness Predictor analyzes ciphertext and classifies it as **Weak**, **Moderate**, or **Strong** based on 9 statistical features — without needing to know which cipher was used.

**Supported Ciphers:**
| Cipher | Label | Typical IC | Entropy |
|--------|-------|------------|---------|
| Caesar | Weak | ~0.065 | ~3.5 |
| Rail Fence | Moderate | ~0.055 | ~3.8 |
| Vigenère (long key) | Strong | ~0.042 | ~4.4 |

---

## Test Examples

You can copy and paste the following ciphertexts into the Cipher Analyzer to test the model. All three encrypt the same underlying plaintext using different ciphers.

### 1. Caesar Cipher (Predicted: `Weak`)
```text
Znpuvar yrneavat vf n fhosvryq bs negvsvpvny vagryyvtrapr gung sbphfrf ba gur qrirybczrag bs nytbevguzf naq fgngvfgvpny zbqryf gung ranoyr pbzchgref gb cresbez gnfxf jvgubhg rkcyvpvg vafgehpgvbaf. Vafgrnq, gurl eryl ba cnggreaf naq vasrerapr. Pelcgbtencul vf gur cenpgvpr naq fghql bs grpuavdhrf sbe frpher pbzzhavpngvba va gur cerfrapr bs nqirefnevny orunivbe.
```

### 2. Rail Fence Cipher (Predicted: `Moderate`)
```text
Mensb taenaundpoosstm e toosteiton, otafepp resohss note vih.an rii ufdoriiltlechtcso  eom fgrm  tsi ost necuet frakih xctsrinIsd yr nte nnec.ytahstpac  t fcne  eecuiin hrseoderaearcilan asilfafc nlget oe tevlet lihadaicldlhtalopr prmtswotpi nuts tateey arsdirn roryih ciaduy eiufrcromct nepecfaralbvoheg e iii fshenatntaeabmse  ulic.ehlpn eCg etndtqoumai n s i
```

### 3. Vigenère Cipher (Predicted: `Strong`)
```text
Ooowcgi cwczrvpk kj y hnphwqax hj rjvqjvemcc gcmsnzuvyggv ljix sqgwjch hb vvq syoicgruiav sh rjvhfkhtbm tru kvixvuxktya fcfsxh naek wpifyg gqdnjmstg fd jxvwgtu xnuou ngiacwh qmjemtav qrfvvwtrxhbu. Wzhnxeu, ljmc egpa fl ethvsdcm tru apniegrev. Agrdvcsguilp au blr rvctrxvs cbp hnnhp gh bipjrkhstl tqf etwnvv uquqhpmerrxhb kb fwy ivvkgvgr qj cuttkgcfupf uiysxqse.
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS + Framer Motion + Recharts |
| Backend | FastAPI + Python 3.11 |
| ML | scikit-learn (Random Forest) + pandas + numpy |
| Database | SQLite (async) — PostgreSQL-ready |
| Container | Docker + Docker Compose |

---

## Features

1. **🔍 Cipher Analyzer** — Paste or upload ciphertext, get features + prediction + insights
2. **📊 Dashboard** — Entropy gauge, frequency histogram, radar chart, confidence meter
3. **🧠 Cryptanalysis Engine** — Infers cipher type, lists attack vectors, rates difficulty
4. **📦 Dataset Explorer** — Class/cipher distributions, correlation heatmap, per-class stats
5. **⚙️ Model Trainer** — Retrain RF from UI with CSV upload or existing data
6. **📚 Educational Mode** — Learn about each feature with what/why/attack explanations

---

## Quick Start (Development)

### 1. Backend Setup

```bash
cd backend
pip install -r requirements.txt

# Generate dataset + train model (takes ~60s)
python train_model.py

# Start API server
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

---

## Docker (Production)

```bash
docker-compose up --build
```

Frontend → http://localhost:80  
Backend API → http://localhost:8000  
API Docs → http://localhost:8000/docs

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/analyze` | Analyze ciphertext (JSON body) |
| POST | `/api/analyze/upload` | Analyze .txt file upload |
| GET | `/api/dataset` | Dataset statistics |
| GET | `/api/dataset/sample` | Sample dataset rows |
| POST | `/api/train` | Retrain model (CSV upload or existing) |

---

## Extracted Features

| Feature | Description |
|---------|-------------|
| `entropy` | Shannon entropy (bits) |
| `index_of_coincidence` | IC — letter frequency uniformity |
| `char_freq_variance` | Variance of character frequencies |
| `repetition_ratio` | Fraction of repeated chars |
| `bigram_repetition` | Fraction of repeated bigrams |
| `trigram_repetition` | Fraction of repeated trigrams |
| `compression_ratio` | DEFLATE compression ratio |
| `ciphertext_length` | Total character count |
| `unique_char_ratio` | Unique chars / total chars |

---

## Project Structure

```
ml_capstone/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── config.py            # Settings
│   │   ├── api/                 # Route handlers
│   │   ├── core/                # Feature extraction, ML, ciphers, explainer
│   │   └── db/                  # SQLAlchemy models + database
│   ├── data/                    # dataset.csv, model.pkl, scaler.pkl
│   ├── train_model.py           # Training script
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/               # Route-level pages
│   │   ├── components/          # Charts + UI components
│   │   ├── services/            # API layer
│   │   └── store/               # Zustand state
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## Model Performance

Expected performance on 3000-sample balanced dataset:

| Metric | Expected |
|--------|----------|
| Accuracy | ~95–99% |
| Precision | ~95–99% |
| Recall | ~95–99% |
| F1 Score | ~95–99% |

> The 3 classical ciphers are statistically very distinct, making classification highly accurate.

---

## Retrain from Custom CSV

Your CSV must contain these columns:

```
entropy, index_of_coincidence, char_freq_variance, repetition_ratio,
bigram_repetition, trigram_repetition, compression_ratio,
ciphertext_length, unique_char_ratio, label
```

Valid labels: `Weak`, `Moderate`, `Strong`

Upload via the Trainer page or `POST /api/train`.
