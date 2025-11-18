# ai_model/fine_tune_clip.py
"""
Fine-tune (adapt) CLIP for logo-text matching / style adaptation.

Fixes:
 - Handles long text (>77 tokens) safely via truncation.
 - Stable multiprocessing for macOS.
 - Clear console logging.

Usage:
    python fine_tune_clip.py
"""

import os
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from datasets import load_dataset
from sklearn.model_selection import train_test_split
from tqdm import tqdm
import clip
from PIL import Image

# -------------------------
# Config
# -------------------------
device = "cuda" if torch.cuda.is_available() else "cpu"
DATASET_NAME = "logo-wizard/modern-logo-dataset"
OUTPUT_DIR = "checkpoints"
os.makedirs(OUTPUT_DIR, exist_ok=True)

BATCH_SIZE = 16
EPOCHS = 8
LR = 1e-4
WEIGHT_DECAY = 1e-5
PATIENCE = 3

# -------------------------
# Dataset wrapper
# -------------------------
class LogoPairDataset(Dataset):
    def __init__(self, examples, preprocess):
        self.examples = examples
        self.preprocess = preprocess

    def __len__(self):
        return len(self.examples)

    def __getitem__(self, idx):
        item = self.examples[idx]
        img = item["image"].convert("RGB")
        img = self.preprocess(img)
        txt = item["text"]
        return img, txt


# -------------------------
# Top-1 accuracy utility
# -------------------------
def compute_image_to_text_top1(image_feats, text_feats):
    sims = image_feats @ text_feats.t()
    preds = sims.argmax(dim=1)
    labels = torch.arange(len(preds), device=sims.device)
    correct = (preds == labels).sum().item()
    return correct, len(preds)


# -------------------------
# Safe tokenization for long texts
# -------------------------
def safe_tokenize(text_list, tokenizer, context_length=77):
    """
    Truncate texts that exceed CLIP's token limit (77 tokens).
    """
    safe_texts = []
    for t in text_list:
        if len(t) > 300:  # roughly ~4 chars/token
            t = t[:300]  # truncate long text
        safe_texts.append(t)
    return tokenizer(safe_texts)


# -------------------------
# Model setup
# -------------------------
print("🚀 Loading CLIP model...")
model, preprocess = clip.load("ViT-B/32", device=device)
model = model.float()

# Freeze CLIP base params
for p in model.parameters():
    p.requires_grad = False


class StyleAdapter(nn.Module):
    def __init__(self, dim=512, hidden=None, dropout=0.1):
        super().__init__()
        if hidden is None:
            self.net = nn.Sequential(nn.Linear(dim, dim))
        else:
            self.net = nn.Sequential(
                nn.Linear(dim, hidden),
                nn.ReLU(),
                nn.Dropout(dropout),
                nn.Linear(hidden, dim)
            )

    def forward(self, x):
        return self.net(x)


style_adapter = StyleAdapter(dim=model.visual.output_dim, hidden=None, dropout=0.1).to(device)

# -------------------------
# Dataset
# -------------------------
print("📦 Loading dataset (this may take some time)...")
dataset = load_dataset(DATASET_NAME, split="train")
examples = [dataset[i] for i in range(len(dataset))]

train_examples, val_examples = train_test_split(examples, test_size=0.2, random_state=42)
print(f"✅ Dataset loaded: Total={len(examples)} | Train={len(train_examples)} | Val={len(val_examples)}")

train_ds = LogoPairDataset(train_examples, preprocess)
val_ds = LogoPairDataset(val_examples, preprocess)

train_loader = DataLoader(train_ds, batch_size=BATCH_SIZE, shuffle=True, num_workers=0, pin_memory=False)
val_loader = DataLoader(val_ds, batch_size=BATCH_SIZE, shuffle=False, num_workers=0, pin_memory=False)

# -------------------------
# Optimizer & Scheduler
# -------------------------
optimizer = torch.optim.AdamW(style_adapter.parameters(), lr=LR, weight_decay=WEIGHT_DECAY)
scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="max", factor=0.5, patience=1)

# -------------------------
# Training loop
# -------------------------
best_val_acc = 0.0
epochs_without_improve = 0

for epoch in range(1, EPOCHS + 1):
    style_adapter.train()
    total_loss = 0.0
    count = 0

    loop = tqdm(train_loader, desc=f"Train Epoch {epoch}/{EPOCHS}")
    for images, texts in loop:
        images = images.to(device)

        # ✅ Safe tokenization fix here
        text_tokens = safe_tokenize(list(texts), clip.tokenize).to(device)

        with torch.no_grad():
            img_feats = model.encode_image(images)
            txt_feats = model.encode_text(text_tokens)

        adapted_img = style_adapter(img_feats)
        adapted_txt = style_adapter(txt_feats)

        adapted_img = adapted_img / adapted_img.norm(dim=-1, keepdim=True)
        adapted_txt = adapted_txt / adapted_txt.norm(dim=-1, keepdim=True)

        logit_scale = model.logit_scale.exp()
        logits_per_image = logit_scale * adapted_img @ adapted_txt.t()
        logits_per_text = logits_per_image.t()

        labels = torch.arange(images.size(0), device=device)
        loss_i = nn.functional.cross_entropy(logits_per_image, labels)
        loss_t = nn.functional.cross_entropy(logits_per_text, labels)
        loss = (loss_i + loss_t) / 2.0

        optimizer.zero_grad()
        loss.backward()
        optimizer.step()

        total_loss += loss.item()
        count += 1
        loop.set_postfix(loss=total_loss / count)

    avg_train_loss = total_loss / max(1, count)
    print(f"📉 Epoch {epoch} — Avg Train Loss: {avg_train_loss:.4f}")

    # -------------------------
    # Validation
    # -------------------------
    style_adapter.eval()
    val_correct, val_total = 0, 0

    with torch.no_grad():
        for images, texts in tqdm(val_loader, desc="Validation"):
            images = images.to(device)
            text_tokens = safe_tokenize(list(texts), clip.tokenize).to(device)

            img_feats = model.encode_image(images)
            txt_feats = model.encode_text(text_tokens)

            adapted_img = style_adapter(img_feats)
            adapted_txt = style_adapter(txt_feats)

            adapted_img = adapted_img / adapted_img.norm(dim=-1, keepdim=True)
            adapted_txt = adapted_txt / adapted_txt.norm(dim=-1, keepdim=True)

            correct, total = compute_image_to_text_top1(adapted_img, adapted_txt)
            val_correct += correct
            val_total += total

    val_acc = val_correct / max(1, val_total)
    print(f"✅ Validation Top-1 accuracy: {val_acc:.4f}")

    scheduler.step(val_acc)

    if val_acc > best_val_acc:
        best_val_acc = val_acc
        best_path = os.path.join(OUTPUT_DIR, "clip_style_adapter_best.pt")
        torch.save(style_adapter.state_dict(), best_path)
        print(f"💾 Saved new best model: {best_path} (val_acc={best_val_acc:.4f})")
        epochs_without_improve = 0
    else:
        epochs_without_improve += 1
        print(f"No improvement for {epochs_without_improve} epoch(s)")

    if epochs_without_improve >= PATIENCE:
        print("⏹️ Early stopping triggered.")
        break

print("🎯 Training finished.")
print(f"Best validation accuracy: {best_val_acc:.4f}")
