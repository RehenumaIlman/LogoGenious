# LogoGenius — AI-Powered Logo Search, Generation & Editing

![React](https://img.shields.io/badge/React-18-20232A?logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![.NET](https://img.shields.io/badge/.NET-6.0-512BD4?logo=dotnet&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688?logo=fastapi&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-CLIP%20%2B%20Stable%20Diffusion-EE4C2C?logo=pytorch&logoColor=white)

**LogoGenius** is a full-stack logo design studio that combines **semantic logo search**, **text-to-logo generation**, and an **in-browser canvas editor**. You describe a brand in plain language, and LogoGenius finds stylistically matching logos with a fine-tuned **CLIP** model, generates new concepts with **Stable Diffusion**, and lets you refine the result with colour palettes, gradients, and typography.

---

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Model Training Pipeline](#model-training-pipeline)
- [Configuration](#configuration)
- [Known Issues](#known-issues)
- [Roadmap](#roadmap)
- [License & Font Attribution](#license--font-attribution)

---

## Features

| Module | Description |
|---|---|
| 🔎 **Semantic logo search** | Natural-language queries ("minimal blue fintech logo") are embedded with CLIP ViT-B/32 and an optional fine-tuned *style adapter*, then ranked by cosine similarity against a precomputed logo index |
| 🎨 **AI logo generation** | Text-to-image with Stable Diffusion v1.5 and the DPM-Solver++ scheduler. Falls back to a procedural generator when no GPU or model is available. |
| ✍️ **Text logo maker** | Builds typographic logos from a brand name with curated display fonts |
| 🌈 **Colour & gradient templates** | Palette generator and gradient presets for quick brand exploration |
| 🛠️ **Universal logo editor** | Canvas editor built on Fabric.js. Any searched, generated, or text logo can be edited. |
| 🩺 **Health monitoring** | Health endpoints on both the API gateway and the AI service report model and index status |

---

## Architecture

```text
┌──────────────────────────────┐
│  Frontend (React + Vite)     │  :5173
│  Search · Generate · Text ·  │
│  Colours · Gradients · Editor│
└──────────────┬───────────────┘
               │ REST/JSON
               ▼
┌──────────────────────────────┐        ┌──────────────────────────────────┐
│  API gateway (.NET 6)        │  ───▶  │  AI service (FastAPI + PyTorch)  │ :8000
│  LogoGenius.API              │        │  • CLIP ViT-B/32 + style adapter │
│  /api/logo/{search,generate, │        │  • Precomputed embedding index   │
│              edit,health}    │        │  • Stable Diffusion v1.5         │
│  Swagger UI in development   │        │  • Static logo image serving     │
└──────────────────────────────┘        └──────────────────────────────────┘
          :5096 / :7267                               ▲
                                                      │ offline
                                     ┌────────────────┴───────────────┐
                                     │ Training & indexing scripts     │
                                     │ fine_tune_clip.py               │
                                     │ precompute_embeddings.py        │
                                     │ dataset: logo-wizard/           │
                                     │          modern-logo-dataset    │
                                     └─────────────────────────────────┘
```

The .NET gateway proxies requests to the Python service and adds a single public API surface, timeouts, and aggregated health. In local development the frontend can also call the AI service directly on `:8000`.

### How semantic search works

1. **Offline.** `precompute_embeddings.py` encodes every logo in the dataset with the CLIP image encoder, passes it through the style adapter when one is available, L2-normalises it, and writes `data/processed/image_embeddings.npy` and `meta.json`.
2. **Online.** A text query is tokenised, encoded with the CLIP text encoder and adapter, and normalised. The service then computes a dot product against the index and returns the top-k results.
3. Matching images are served from `/image/{name}` (also exposed under `/static`).

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite 7, Tailwind CSS 3, Fabric.js, `color-scheme`, ESLint |
| Gateway | ASP.NET Core 6 Web API, `IHttpClientFactory`, Swashbuckle (Swagger) |
| AI service | FastAPI, Uvicorn, PyTorch, OpenAI CLIP, 🤗 Diffusers, 🤗 Datasets, NumPy, Pillow |
| Data | [`logo-wizard/modern-logo-dataset`](https://huggingface.co/datasets/logo-wizard/modern-logo-dataset) (Hugging Face) |

---

## Repository Structure

```text
LogoGenious/
├── Frontend/                       # React + Vite + Tailwind client
│   ├── public/                     # Display fonts (personal-use licences, see below)
│   └── src/
│       ├── App.jsx                 # Tabbed shell: search / text / colours / gradients / AI generate
│       ├── components/
│       │   ├── logo/               # Palette, fonts, typography, logo views
│       │   └── newComponents/      # LogoSearch, AILogoGenerator, UniversalLogoEditor, ...
│       ├── services/api.js         # REST client
│       ├── static/                 # Colour & font catalogues
│       └── utils/                  # Concept & palette generators
├── Backend/
│   └── LogoGenius.API/             # ASP.NET Core 6 gateway
│       ├── Controllers/LogoController.cs
│       └── Program.cs
├── ai_model/                       # Python AI service & ML scripts
│   ├── app.py                      # FastAPI service (search / generate / edit / health)
│   ├── logo_generator.py           # Stable Diffusion generator + procedural fallback
│   ├── fine_tune_clip.py           # Train the CLIP style adapter
│   ├── precompute_embeddings.py    # Build the search index
│   ├── logo_dataset.py             # PyTorch Dataset wrapper
│   ├── test_*.py                   # Smoke tests for CLIP, dataset, generation
│   └── requirements.txt
├── logo-genius.sln                 # Visual Studio solution
└── setup_ai_generation.sh          # Starts all three services
```

---

## Getting Started

### Prerequisites

| Tool | Version |
|---|---|
| Node.js | ≥ 18 (Vite 7 requires 20.19+ or 22.12+) |
| .NET SDK | 6.0 |
| Python | 3.10–3.11 |
| GPU *(optional)* | CUDA GPU with ≥ 8 GB memory for Stable Diffusion. Without one, the service uses the CPU and procedural fallback. |

### 1. AI service

```bash
cd ai_model
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
pip install git+https://github.com/openai/CLIP.git diffusers transformers accelerate

# (Optional) fine-tune the style adapter → checkpoints/clip_style_adapter_best.pt
python fine_tune_clip.py

# Build the logo search index → data/processed/
python precompute_embeddings.py

uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```

### 2. API gateway

```bash
cd Backend/LogoGenius.API
dotnet restore
dotnet run            # http://localhost:5096 · Swagger at /swagger
```

### 3. Frontend

```bash
cd Frontend
npm install
npm run dev           # http://localhost:5173
```

### All at once

After the Python virtual environment exists:

```bash
chmod +x setup_ai_generation.sh
./setup_ai_generation.sh     # Ctrl+C stops all three services
```

---

## API Reference

### AI service (`http://localhost:8000`)

| Method | Endpoint | Body | Description |
|---|---|---|---|
| `GET` | `/health` | — | Model, adapter, and index status |
| `POST` | `/search_by_text` | `{ "query": str, "num_results": int = 12 }` | Top-k semantically similar logos |
| `POST` | `/generate_logo` | `{ "prompt": str, "width": 512, "height": 512, "steps": 20 }` | Returns a base64 data URL for the generated logo |
| `POST` | `/edit_logo` | `{ "image_data": base64, "operations": {...} }` | Applies edit operations (stub, see Known Issues) |
| `GET` | `/image/{image_name}` | — | Serves an indexed logo image (the path returned by search) |
| `GET` | `/static/{file}` | — | Static mount of `data/processed/images` |
| `GET` | `/debug/images` | — | Lists indexed images, for troubleshooting |

Example:

```bash
curl -X POST http://localhost:8000/search_by_text \
     -H "Content-Type: application/json" \
     -d '{"query": "minimal geometric coffee shop logo", "num_results": 6}'
```

```json
{
  "query": "minimal geometric coffee shop logo",
  "results": [
    { "id": "logo_142", "image_path": "/image/142.png", "similarity": 0.31, "text": "..." }
  ],
  "total_matches": 6
}
```

### Gateway (`http://localhost:5096`)

| Method | Endpoint | Proxies to |
|---|---|---|
| `POST` | `/api/logo/search` | `/search_by_text` |
| `POST` | `/api/logo/generate` | `/generate_logo` |
| `POST` | `/api/logo/edit` | `/edit_logo` |
| `GET` | `/api/logo/health` | `/health`, combined with the gateway's own status |

---

## Model Training Pipeline

| Step | Script | Output |
|---|---|---|
| Load dataset | `logo_dataset.py` | `logo-wizard/modern-logo-dataset` (image, text) pairs |
| Style adaptation | `fine_tune_clip.py` | `checkpoints/clip_style_adapter_best.pt`. A linear adapter on top of frozen CLIP, trained with a symmetric CLIP contrastive loss (batch 16, 8 epochs, LR 1e-4, early stopping with patience 3) |
| Indexing | `precompute_embeddings.py` | `data/processed/image_embeddings.npy`, `meta.json`, `images/` |
| Validation | `test_clip.py`, `test_dataset.py`, `test_generation.py` | Smoke tests |

---

## Configuration

| Setting | Location | Default |
|---|---|---|
| AI service URL (gateway) | `LogoController._pythonServiceUrl` | `http://localhost:8000` |
| AI service URL (frontend) | `Frontend/src/services/api.js` → `API_BASE` | `http://localhost:8000` |
| Adapter checkpoint | `ai_model/app.py` → `adapter_path` | `checkpoints/clip_style_adapter_best.pt` |
| Embedding index | `ai_model/app.py` → `emb_path`, `meta_path` | `data/processed/` |
| Diffusion model | `ai_model/logo_generator.py` → `model_id` | `runwayml/stable-diffusion-v1-5` |
| CORS | `ai_model/app.py` | `*` (development only, restrict this in production) |

---

## Known Issues

- `Frontend/src/App.jsx` imports from `./components/new/…`, but the folder is named `components/newComponents/`. Rename the folder or update the imports before `npm run build`.
- `/edit_logo` is a stub that returns the input image unchanged. Editing currently happens client-side in the Fabric.js editor.
- `diffusers`, `transformers`, and `accelerate` are imported but not listed in `ai_model/requirements.txt`. Install them as shown above.

---

## Roadmap

- [ ] Move the service URLs into environment configuration (`VITE_API_BASE`, `appsettings.json`)
- [ ] Serve the CLIP index from a vector database (FAISS or pgvector) for larger catalogues
- [ ] Add SVG export and vectorisation of generated logos
- [ ] Add LoRA fine-tuning of Stable Diffusion on the logo dataset
- [ ] Add a Docker Compose stack and CI for all three tiers

---

## License & Font Attribution

Several display fonts in `Frontend/public/` (Campana Script, Devil Candle, Pervitina Dex, and others) are licensed **for personal use only**. See the `READ_BEFORE_ANY_USE.txt` or `readme.txt` file in each font folder. Replace or license these fonts before any commercial use.
