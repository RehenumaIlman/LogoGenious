# file: logo_dataset.py
import torch
from torch.utils.data import Dataset
from PIL import Image
from torchvision import transforms
from datasets import load_dataset

class LogoDataset(Dataset):
    def __init__(self, split='train', image_size=224):
        self.dataset = load_dataset("logo-wizard/modern-logo-dataset", split=split)
        self.transforms = transforms.Compose([
            transforms.Resize((image_size, image_size)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.48145466, 0.4578275, 0.40821073],
                                 std=[0.26862954, 0.26130258, 0.27577711])
        ])
        # optional: map style text from description
        self.styles = ['modern', 'minimal', 'vintage', 'playful']
        
    def __len__(self):
        return len(self.dataset)
    
    def __getitem__(self, idx):
        item = self.dataset[idx]
        img = item['image'].convert("RGB")
        img = self.transforms(img)
        # for style classifier: map description to style
        text = item['text'].lower()
        label = 0  # default
        for i, style in enumerate(self.styles):
            if style in text:
                label = i
                break
        return img, label
