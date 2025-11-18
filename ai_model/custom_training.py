# ai_model/custom_training.py - Custom training functionality
import os
import uuid
from PIL import Image

class CustomLogoDataset:
    def __init__(self, upload_dir="data/uploads"):
        self.upload_dir = upload_dir
        os.makedirs(upload_dir, exist_ok=True)
        
    def process_uploaded_image(self, image_file, description):
        """Process user-uploaded image"""
        try:
            # Generate unique filename
            file_id = str(uuid.uuid4())
            filename = f"{file_id}.png"
            filepath = os.path.join(self.upload_dir, filename)
            
            # Save image
            image = Image.open(image_file)
            image = image.convert("RGB")
            image.save(filepath, "PNG")
            
            # Save metadata
            metadata = {
                "file_id": file_id,
                "filename": filename,
                "description": description,
                "filepath": filepath
            }
            
            return metadata
        except Exception as e:
            print(f"Image processing error: {e}")
            return None
