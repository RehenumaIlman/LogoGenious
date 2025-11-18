# file: test_dataset.py
from datasets import load_dataset
from PIL import Image
import matplotlib.pyplot as plt
ds = load_dataset("logo-wizard/modern-logo-dataset")
print(ds)
for i in range(3):
    sample = ds["train"][i]
    img = sample["image"].convert("RGB")
    text = sample["text"]
    print("Text:", text)
    print("Image size:", img.size)
    plt.imshow(img)
    plt.axis("off")
    plt.show()
