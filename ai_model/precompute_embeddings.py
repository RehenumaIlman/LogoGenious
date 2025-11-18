"""
Compute and save image embeddings (normalized) using
the CLIP model + best style adapter if available.
Saves:
 - data/processed/image_embeddings.npy   -> shape [N, D]
 - data/processed/meta.json              -> contains image_paths and texts
 - data/processed/images/  -> saved images for static serving
"""

import os
import json
import numpy as np
from tqdm import tqdm
import clip
import torch
from datasets import load_dataset
from PIL import Image

# -------------------------
# Config
# -------------------------
device = "cuda" if torch.cuda.is_available() else "cpu"
DATASET_NAME = "logo-wizard/modern-logo-dataset"
ADAPTER_PATH = "checkpoints/clip_style_adapter_best.pt"
OUT_DIR = "data/processed"
os.makedirs(f"{OUT_DIR}/images", exist_ok=True)

# -------------------------
# Model + Adapter setup
# -------------------------
print("🚀 Loading CLIP model...")
model, preprocess = clip.load("ViT-B/32", device=device)
model = model.float()

# Define same adapter class as during training
class StyleAdapter(torch.nn.Module):
    def __init__(self, dim=512, hidden=None, dropout=0.1):
        super().__init__()
        if hidden is None:
            self.net = torch.nn.Sequential(torch.nn.Linear(dim, dim))
        else:
            self.net = torch.nn.Sequential(
                torch.nn.Linear(dim, hidden),
                torch.nn.ReLU(),
                torch.nn.Dropout(dropout),
                torch.nn.Linear(hidden, dim)
            )

    def forward(self, x):
        return self.net(x)

adapter = None
if os.path.exists(ADAPTER_PATH):
    print(f"💾 Loading style adapter from {ADAPTER_PATH}")
    adapter = StyleAdapter(dim=model.visual.output_dim).to(device)
    state = torch.load(ADAPTER_PATH, map_location=device)
    adapter.load_state_dict(state)
    adapter.eval()
else:
    print("⚠️ No adapter found — using base CLIP embeddings only.")

# -------------------------
# Dataset
# -------------------------
print(f"📦 Loading dataset: {DATASET_NAME}")
dataset = load_dataset(DATASET_NAME, split="train")

image_embeddings = []
image_paths = []
texts = []

LIMIT = None  # set to e.g., 500 for testing

# -------------------------
# Embedding computation
# -------------------------
print("🔍 Computing embeddings...")
for i, example in enumerate(tqdm(dataset)):
    if LIMIT is not None and i >= LIMIT:
        break

    try:
        image = example["image"].convert("RGB")
        text = example.get("text", "")

        # save image for serving
        fname = f"image_{i}.png"
        out_path = os.path.join(f"{OUT_DIR}/images", fname)
        image.save(out_path)

        # preprocess
        image_input = preprocess(image).unsqueeze(0).to(device)

        with torch.no_grad():
            img_feats = model.encode_image(image_input)
            if adapter is not None:
                img_feats = adapter(img_feats)
            img_feats = img_feats / img_feats.norm(dim=-1, keepdim=True)
            emb = img_feats.cpu().numpy().flatten()

        image_embeddings.append(emb)
        image_paths.append(fname)
        texts.append(text)

    except Exception as e:
        print(f"⚠️ Error processing {i}: {e}")
        continue

# -------------------------
# Save outputs
# -------------------------
image_embeddings = np.array(image_embeddings)
np.save(f"{OUT_DIR}/image_embeddings.npy", image_embeddings)

meta = {"image_paths": image_paths, "texts": texts}
with open(f"{OUT_DIR}/meta.json", "w") as f:
    json.dump(meta, f, indent=2)

print(f"✅ Saved embeddings: {image_embeddings.shape}")
print("🎯 Done.")
