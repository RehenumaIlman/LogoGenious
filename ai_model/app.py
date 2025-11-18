# # ai_model/app.py
# from fastapi import FastAPI, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# from fastapi.staticfiles import StaticFiles
# from fastapi.responses import FileResponse
# from pydantic import BaseModel
# import numpy as np
# import json
# import os
# import clip
# import torch
# import torch.nn as nn
# from PIL import Image
# import io
# from logo_generator import logo_generator
# from pydantic import BaseModel

# app = FastAPI()

# # CORS configuration
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=[
#         "http://localhost:5173",
#         "http://localhost:5174", 
#         "http://127.0.0.1:5173",
#         "http://127.0.0.1:5174",
#         "http://localhost:3000",
#         "http://127.0.0.1:3000"
#     ],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # Load CLIP model
# device = "cuda" if torch.cuda.is_available() else "cpu"
# print("Loading CLIP model...")
# model, preprocess = clip.load("ViT-B/32", device=device)
# model = model.float()

# # Style Adapter
# class StyleAdapter(nn.Module):
#     def __init__(self, dim=512, hidden=None, dropout=0.1):
#         super().__init__()
#         if hidden is None:
#             self.net = nn.Sequential(nn.Linear(dim, dim))
#         else:
#             self.net = nn.Sequential(
#                 nn.Linear(dim, hidden),
#                 nn.ReLU(),
#                 nn.Dropout(dropout),
#                 nn.Linear(hidden, dim)
#             )

#     def forward(self, x):
#         return self.net(x)

# adapter = None
# adapter_path = "checkpoints/clip_style_adapter_best.pt"
# if os.path.exists(adapter_path):
#     try:
#         adapter = StyleAdapter(dim=model.visual.output_dim).to(device)
#         adapter.load_state_dict(torch.load(adapter_path, map_location=device))
#         adapter.eval()
#         print("✅ Adapter loaded successfully")
#     except Exception as e:
#         print("⚠️ Could not load adapter:", e)
#         adapter = None
# else:
#     print("No adapter found, continuing without adapter.")

# # Load precomputed embeddings
# emb_path = "data/processed/image_embeddings.npy"
# meta_path = "data/processed/meta.json"
# if os.path.exists(emb_path) and os.path.exists(meta_path):
#     image_embeddings = np.load(emb_path)
#     with open(meta_path, "r") as f:
#         meta = json.load(f)
#     image_paths = meta.get("image_paths", [])
#     texts = meta.get("texts", [])
#     if image_embeddings.ndim == 2:
#         emb_dim = image_embeddings.shape[1]
#     else:
#         image_embeddings = image_embeddings.reshape(image_embeddings.shape[0], -1)
#         emb_dim = image_embeddings.shape[1]
#     print(f"Loaded {len(image_paths)} precomputed embeddings (dim={emb_dim})")
# else:
#     print("Precomputed embeddings not found.")
#     image_embeddings = np.zeros((0, model.visual.output_dim))
#     image_paths = []
#     texts = []

# image_embeddings = image_embeddings.astype(np.float32)

# # Image directory
# images_dir = "data/processed/images"
# os.makedirs(images_dir, exist_ok=True)

# # Mount static files
# app.mount("/static", StaticFiles(directory=images_dir), name="static")
# Add new request model
# class GenerateLogoRequest(BaseModel):
#     prompt: str
#     width: int = 512
#     height: int = 512
#     steps: int = 20

# # Request models
# class SearchRequest(BaseModel):
#     query: str
#     num_results: int = 12

# # FIXED: Image endpoint that correctly handles full image names
# @app.get("/image/{image_name}")
# async def get_image(image_name: str):
#     try:
#         print(f"🔍 Image requested: {image_name}")
        
#         # The image_name should be the full filename like "image_596.png"
#         # But sometimes it might come without extension, so we need to handle both
        
#         # Check if the file exists as-is first
#         image_path = os.path.join(images_dir, image_name)
        
#         if not os.path.exists(image_path):
#             # If not found, try adding .png extension
#             if not image_name.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
#                 image_path_with_ext = os.path.join(images_dir, f"{image_name}.png")
#                 if os.path.exists(image_path_with_ext):
#                     image_path = image_path_with_ext
#                     print(f"✅ Found image with .png extension: {image_path}")
#                 else:
#                     # Try to find the actual image file from our metadata
#                     print(f"🔍 Searching for image in metadata: {image_name}")
#                     found = False
#                     for stored_path in image_paths:
#                         stored_name = os.path.basename(stored_path)
#                         if stored_name == image_name or stored_name == f"{image_name}.png":
#                             image_path = os.path.join(images_dir, stored_name)
#                             if os.path.exists(image_path):
#                                 found = True
#                                 print(f"✅ Found image in metadata: {image_path}")
#                                 break
                    
#                     if not found:
#                         # Last attempt: list files and find matching
#                         for filename in os.listdir(images_dir):
#                             if filename.startswith(image_name) or filename == image_name or filename == f"{image_name}.png":
#                                 image_path = os.path.join(images_dir, filename)
#                                 found = True
#                                 print(f"✅ Found image by pattern: {image_path}")
#                                 break
                    
#                     if not found:
#                         raise HTTPException(status_code=404, detail=f"Image {image_name} not found. Available files: {len(os.listdir(images_dir))}")

#         print(f"✅ Serving image: {image_path}")
        
#         # Return the image
#         return FileResponse(
#             image_path, 
#             media_type="image/png",
#             headers={"Access-Control-Allow-Origin": "*"}
#         )
        
#     except Exception as e:
#         print(f"❌ Error serving image {image_name}: {e}")
#         raise HTTPException(status_code=500, detail=f"Error loading image: {str(e)}")

# @app.get("/")
# def root():
#     return {"message": "LogoGenius API running"}

# @app.get("/health")
# def health():
#     return {"status": "healthy", "images_loaded": len(image_paths)}
# Add generation endpoint
# @app.post("/generate_logo")
# def generate_logo(request: GenerateLogoRequest):
#     try:
#         print(f"🎨 Generating logo for: {request.prompt}")
        
#         # Generate logo
#         logo_data_url = logo_generator.generate_logo(
#             request.prompt,
#             width=request.width,
#             height=request.height,
#             num_inference_steps=request.steps
#         )
        
#         if logo_data_url:
#             return {
#                 "success": True,
#                 "logo_url": logo_data_url,
#                 "prompt": request.prompt
#             }
#         else:
#             return {
#                 "success": False,
#                 "error": "Failed to generate logo"
#             }
            
#     except Exception as e:
#         print(f"❌ Generation error: {e}")
#         return {
#             "success": False,
#             "error": str(e)
#         }
# @app.post("/search_by_text")
# def search_by_text(req: SearchRequest):
#     try:
#         print(f"🔍 Searching for: {req.query}")
        
#         # encode text
#         tokens = clip.tokenize([req.query]).to(device)
#         with torch.no_grad():
#             text_feats = model.encode_text(tokens)
#             if adapter is not None:
#                 text_feats = adapter(text_feats)
#             text_feats = text_feats / text_feats.norm(dim=-1, keepdim=True)
#             text_vec = text_feats.cpu().numpy().astype(np.float32).reshape(-1)

#         if image_embeddings.size == 0:
#             return {"query": req.query, "results": [], "error": "no embeddings available"}
        
#         if text_vec.shape[0] != image_embeddings.shape[1]:
#             with torch.no_grad():
#                 text_feats = model.encode_text(tokens)
#                 text_feats = text_feats / text_feats.norm(dim=-1, keepdim=True)
#                 text_vec = text_feats.cpu().numpy().astype(np.float32).reshape(-1)

#         # compute similarities
#         sims = image_embeddings.dot(text_vec)
#         top_k = min(req.num_results, sims.shape[0])
#         top_idx = np.argsort(sims)[::-1][:top_k]

#         results = []
#         for i in top_idx:
#             # Use the actual image path from metadata
#             image_name = image_paths[i]  # This should be the full filename like "image_596.png"
#             results.append({
#                 "image_path": f"/image/{image_name}",  # Use full filename
#                 "similarity": float(sims[i]),
#                 "text": texts[i] if i < len(texts) else ""
#             })
        
#         print(f"✅ Found {len(results)} results")
#         return {"query": req.query, "results": results}
        
#     except Exception as e:
#         print(f"❌ Search error: {e}")
#         return {"query": req.query, "results": [], "error": str(e)}

# # Debug endpoint to check available images
# @app.get("/debug/images")
# async def debug_images():
#     """Debug endpoint to list all available images"""
#     try:
#         images = []
#         for filename in os.listdir(images_dir):
#             if filename.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
#                 file_path = os.path.join(images_dir, filename)
#                 file_size = os.path.getsize(file_path)
#                 images.append({
#                     "name": filename,
#                     "path": file_path,
#                     "size": file_size,
#                     "exists": True
#                 })
        
#         # Also check what's in our metadata
#         metadata_images = []
#         for img_path in image_paths[:10]:  # First 10 for brevity
#             metadata_images.append({
#                 "metadata_path": img_path,
#                 "exists_in_fs": os.path.exists(os.path.join(images_dir, img_path))
#             })
        
#         return {
#             "images_dir": images_dir,
#             "total_images_in_fs": len(images),
#             "total_images_in_metadata": len(image_paths),
#             "first_10_fs_images": [img["name"] for img in images[:10]],
#             "first_10_metadata_images": metadata_images
#         }
#     except Exception as e:
#         return {"error": str(e)}

# # New endpoint to get image by index (for debugging)
# @app.get("/image_by_index/{index}")
# async def get_image_by_index(index: int):
#     """Get image by its index in the metadata"""
#     try:
#         if index < 0 or index >= len(image_paths):
#             raise HTTPException(status_code=404, detail=f"Index {index} out of range. Total images: {len(image_paths)}")
        
#         image_name = image_paths[index]
#         image_path = os.path.join(images_dir, image_name)
        
#         if not os.path.exists(image_path):
#             raise HTTPException(status_code=404, detail=f"Image file not found: {image_path}")
        
#         print(f"✅ Serving image by index {index}: {image_path}")
#         return FileResponse(
#             image_path, 
#             media_type="image/png",
#             headers={"Access-Control-Allow-Origin": "*"}
#         )
        
#     except Exception as e:
#         print(f"❌ Error serving image by index {index}: {e}")
#         raise HTTPException(status_code=500, detail=f"Error loading image: {str(e)}")

# if __name__ == "__main__":
#     import uvicorn
#     uvicorn.run(app, host="0.0.0.0", port=8000)
# ai_model/app.py
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel
import numpy as np
import json
import os
import clip
import torch
import torch.nn as nn
from PIL import Image
import io
import base64
import logging
import uvicorn

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]  # Add this line
)

# --------------------------
# Configuration
# --------------------------
device = "cuda" if torch.cuda.is_available() else "cpu"
logger.info(f"Using device: {device}")

# Image directories
images_dir = "data/processed/images"
os.makedirs(images_dir, exist_ok=True)
app.mount("/static", StaticFiles(directory=images_dir), name="static")

# --------------------------
# Load CLIP Model
# --------------------------
try:
    logger.info("Loading CLIP model...")
    model, preprocess = clip.load("ViT-B/32", device=device)
    model = model.float()
    logger.info("✅ CLIP model loaded successfully")
except Exception as e:
    logger.error(f"❌ Failed to load CLIP model: {e}")
    model, preprocess = None, None

# --------------------------
# Style Adapter (Optional)
# --------------------------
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

adapter = None
adapter_path = "checkpoints/clip_style_adapter_best.pt"
if os.path.exists(adapter_path) and model is not None:
    try:
        adapter = StyleAdapter(dim=model.visual.output_dim).to(device)
        adapter.load_state_dict(torch.load(adapter_path, map_location=device))
        adapter.eval()
        logger.info("✅ Style adapter loaded successfully")
    except Exception as e:
        logger.warning(f"⚠️ Could not load adapter: {e}")
        adapter = None

# --------------------------
# Load Precomputed Embeddings
# --------------------------
emb_path = "data/processed/image_embeddings.npy"
meta_path = "data/processed/meta.json"

image_embeddings = np.zeros((0, 512))
image_paths = []
texts = []

if os.path.exists(emb_path) and os.path.exists(meta_path):
    try:
        image_embeddings = np.load(emb_path)
        with open(meta_path, "r") as f:
            meta = json.load(f)
        image_paths = meta.get("image_paths", [])
        texts = meta.get("texts", [])
        
        if image_embeddings.ndim != 2:
            image_embeddings = image_embeddings.reshape(image_embeddings.shape[0], -1)
            
        logger.info(f"✅ Loaded {len(image_paths)} precomputed embeddings")
    except Exception as e:
        logger.error(f"❌ Error loading embeddings: {e}")
else:
    logger.warning("⚠️ Precomputed embeddings not found")

image_embeddings = image_embeddings.astype(np.float32)

# --------------------------
# Simple Logo Generator (Fallback)
# --------------------------
# class SimpleLogoGenerator:
#     def __init__(self):
#         self.is_available = False
#         # We'll implement a proper generator later
#         pass
    
#     def generate_logo(self, prompt, width=512, height=512, steps=20):
#         """Simple fallback logo generator"""
#         try:
#             # Create a simple text-based logo as fallback
#             from PIL import Image, ImageDraw, ImageFont
#             import random
            
#             # Create image with random background
#             bg_color = (random.randint(200, 255), random.randint(200, 255), random.randint(200, 255))
#             image = Image.new('RGB', (width, height), bg_color)
#             draw = ImageDraw.Draw(image)
            
#             # Try to use a font (fallback to default)
#             try:
#                 font = ImageFont.truetype("Arial", 40)
#             except:
#                 font = ImageFont.load_default()
            
#             # Draw text
#             text_color = (random.randint(0, 100), random.randint(0, 100), random.randint(0, 100))
#             text_bbox = draw.textbbox((0, 0), prompt, font=font)
#             text_width = text_bbox[2] - text_bbox[0]
#             text_height = text_bbox[3] - text_bbox[1]
            
#             x = (width - text_width) // 2
#             y = (height - text_height) // 2
            
#             draw.text((x, y), prompt, fill=text_color, font=font)
            
#             # Convert to base64
#             buffered = io.BytesIO()
#             image.save(buffered, format="PNG")
#             img_str = base64.b64encode(buffered.getvalue()).decode()
            
#             return f"data:image/png;base64,{img_str}"
            
#         except Exception as e:
#             logger.error(f"❌ Fallback generator error: {e}")
#             return None

# logo_generator = SimpleLogoGenerator()
# --------------------------
# Advanced Logo Generator
# --------------------------
try:
    from logo_generator import advanced_logo_generator
    logger.info("✅ Advanced logo generator imported successfully")
    
    # Test the generator
    test_logo = advanced_logo_generator.generate_logo("test", 64, 64, 5)
    if test_logo:
        logger.info("✅ Logo generator test passed")
    else:
        logger.error("❌ Logo generator test failed")
        
except Exception as e:
    logger.error(f"❌ Failed to import advanced logo generator: {e}")
    # Fallback to simple generator
    class SimpleLogoGenerator:
        def generate_logo(self, prompt, width=512, height=512, steps=20):
            from PIL import Image, ImageDraw
            import random
            
            image = Image.new('RGBA', (width, height), (255, 255, 255, 0))
            draw = ImageDraw.Draw(image)
            
            # Simple geometric fallback
            colors = ['#2563eb', '#059669', '#dc2626', '#7c3aed']
            color = random.choice(colors)
            
            draw.ellipse([50, 50, width-50, height-50], fill=color)
            
            import io
            import base64
            buffered = io.BytesIO()
            image.save(buffered, format="PNG")
            img_str = base64.b64encode(buffered.getvalue()).decode()
            return f"data:image/png;base64,{img_str}"
    
    advanced_logo_generator = SimpleLogoGenerator()
# --------------------------
# Request Models
# --------------------------
class SearchRequest(BaseModel):
    query: str
    num_results: int = 12

class GenerateLogoRequest(BaseModel):
    prompt: str
    width: int = 512
    height: int = 512
    steps: int = 20

class EditLogoRequest(BaseModel):
    image_data: str  # base64 encoded image
    operations: dict  # editing operations

# --------------------------
# API Routes
# --------------------------
@app.get("/")
async def root():
    return {"message": "LogoGenius AI API", "status": "running"}

@app.get("/health")
async def health():
    return {
        "status": "healthy", 
        "images_loaded": len(image_paths),
        "model_loaded": model is not None,
        "adapter_loaded": adapter is not None
    }

@app.post("/search_by_text")
async def search_by_text(request: SearchRequest):
    """Search for logos by text description"""
    if model is None:
        return JSONResponse(
            status_code=503,
            content={"error": "AI model not available", "results": []}
        )
    
    try:
        logger.info(f"🔍 Searching for: {request.query}")
        
        # Encode text query
        tokens = clip.tokenize([request.query]).to(device)
        with torch.no_grad():
            text_feats = model.encode_text(tokens)
            if adapter is not None:
                text_feats = adapter(text_feats)
            text_feats = text_feats / text_feats.norm(dim=-1, keepdim=True)
            text_vec = text_feats.cpu().numpy().astype(np.float32).reshape(-1)

        if image_embeddings.size == 0 or len(image_paths) == 0:
            return {
                "query": request.query, 
                "results": [], 
                "warning": "No logo database available"
            }

        # Compute similarities
        similarities = image_embeddings @ text_vec
        top_k = min(request.num_results, len(similarities))
        top_indices = np.argsort(similarities)[::-1][:top_k]

        results = []
        for idx in top_indices:
            if idx < len(image_paths):
                image_name = image_paths[idx]
                results.append({
                    "image_path": f"/image/{image_name}",
                    "similarity": float(similarities[idx]),
                    "text": texts[idx] if idx < len(texts) else "",
                    "id": f"logo_{idx}"
                })

        logger.info(f"✅ Found {len(results)} results")
        return {
            "query": request.query,
            "results": results,
            "total_matches": len(results)
        }
        
    except Exception as e:
        logger.error(f"❌ Search error: {e}")
        return JSONResponse(
            status_code=500,
            content={"error": f"Search failed: {str(e)}", "results": []}
        )

# @app.post("/generate_logo")
# async def generate_logo(request: GenerateLogoRequest):
#     """Generate logo from text prompt"""
#     try:
#         logger.info(f"🎨 Generating logo for: {request.prompt}")
        
#         # Use fallback generator for now
#         logo_data_url = logo_generator.generate_logo(
#             request.prompt,
#             width=request.width,
#             height=request.height
#         )
        
#         if logo_data_url:
#             return {
#                 "success": True,
#                 "logo_url": logo_data_url,
#                 "prompt": request.prompt,
#                 "type": "generated"
#             }
#         else:
#             return {
#                 "success": False,
#                 "error": "Logo generation failed"
#             }
            
#     except Exception as e:
#         logger.error(f"❌ Generation error: {e}")
#         return {
#             "success": False,
#             "error": str(e)
#         }
@app.post("/generate_logo")
async def generate_logo(request: GenerateLogoRequest):
    """Generate logo from text prompt using advanced AI"""
    try:
        logger.info(f"🎨 Generating logo for: {request.prompt}")
        
        # Use advanced logo generator
        logo_data_url = advanced_logo_generator.generate_logo(
            request.prompt,
            width=request.width,
            height=request.height,
            steps=request.steps
        )
        
        if logo_data_url:
            return {
                "success": True,
                "logo_url": logo_data_url,
                "prompt": request.prompt,
                "type": "ai_generated"
            }
        else:
            return {
                "success": False,
                "error": "Logo generation failed"
            }
            
    except Exception as e:
        logger.error(f"❌ Generation error: {e}")
        return {
            "success": False,
            "error": str(e)
        }
@app.post("/edit_logo")
async def edit_logo(request: EditLogoRequest):
    """Apply edits to a logo"""
    try:
        # This would handle various editing operations
        # For now, just return the original image
        return {
            "success": True,
            "edited_logo_url": request.image_data,
            "operations_applied": list(request.operations.keys())
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

# @app.get("/image/{image_name}")
# async def get_image(image_name: str):
#     """Serve logo images with proper CORS headers"""
#     try:
#         logger.info(f"🔍 Image requested: {image_name}")
        
#         # Clean the image name
#         image_name = os.path.basename(image_name)
        
#         # Check various possible locations
#         image_path = None
#         possible_paths = [
#             os.path.join(images_dir, image_name),
#             os.path.join(images_dir, f"{image_name}.png"),
#             os.path.join(images_dir, f"{image_name}.jpg"),
#         ]
        
#         # Also check in our metadata
#         for stored_path in image_paths:
#             stored_name = os.path.basename(stored_path)
#             if stored_name == image_name:
#                 possible_paths.append(os.path.join(images_dir, stored_name))
#                 break
        
#         # Find existing file
#         for path in possible_paths:
#             if os.path.exists(path):
#                 image_path = path
#                 break
        
#         if not image_path:
#             logger.error(f"❌ Image not found: {image_name}")
#             raise HTTPException(status_code=404, detail=f"Image {image_name} not found")
        
#         # Determine media type
#         ext = os.path.splitext(image_path)[1].lower()
#         media_type = "image/png"  # default
        
#         if ext in ['.jpg', '.jpeg']:
#             media_type = "image/jpeg"
#         elif ext == '.webp':
#             media_type = "image/webp"
        
#         logger.info(f"✅ Serving image: {image_path}")
        
#         # Return with CORS headers
#         return FileResponse(
#             image_path, 
#             media_type=media_type,
#             headers={
#                 "Access-Control-Allow-Origin": "*",
#                 "Access-Control-Allow-Methods": "GET, OPTIONS",
#                 "Access-Control-Allow-Headers": "*"
#             }
#         )
        
#     except HTTPException:
#         raise
#     except Exception as e:
#         logger.error(f"❌ Error serving image {image_name}: {e}")
#         raise HTTPException(status_code=500, detail=f"Error loading image: {str(e)}")
# Add this to your backend app.py
@app.get("/image/{image_name}")
async def get_image(image_name: str):
    """Serve logo images with improved error handling"""
    try:
        logger.info(f"🔍 Image requested: {image_name}")
        
        # Security: ensure we're only dealing with the filename, not paths
        image_name = os.path.basename(image_name)
        
        # Check various possible locations and extensions
        possible_paths = [
            os.path.join(images_dir, image_name),
            os.path.join(images_dir, f"{image_name}.png"),
            os.path.join(images_dir, f"{image_name}.jpg"),
            os.path.join(images_dir, f"{image_name}.jpeg"),
            os.path.join(images_dir, f"{image_name}.webp"),
        ]
        
        image_path = None
        for path in possible_paths:
            if os.path.exists(path):
                image_path = path
                break
        
        if not image_path:
            # Try to find in metadata
            for stored_path in image_paths:
                stored_name = os.path.basename(stored_path)
                if stored_name == image_name:
                    potential_path = os.path.join(images_dir, stored_name)
                    if os.path.exists(potential_path):
                        image_path = potential_path
                        break
        
        if not image_path:
            logger.error(f"❌ Image not found: {image_name}")
            # List available images for debugging
            available_images = []
            if os.path.exists(images_dir):
                available_images = os.listdir(images_dir)
            raise HTTPException(
                status_code=404, 
                detail=f"Image {image_name} not found. Available: {len(available_images)} images"
            )
        
        # Determine media type
        ext = os.path.splitext(image_path)[1].lower()
        media_type = "image/png"  # default
        
        if ext in ['.jpg', '.jpeg']:
            media_type = "image/jpeg"
        elif ext == '.webp':
            media_type = "image/webp"
        
        logger.info(f"✅ Serving image: {image_path}")
        
        return FileResponse(
            image_path, 
            media_type=media_type,
            headers={
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, OPTIONS",
                "Access-Control-Allow-Headers": "*"
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Error serving image {image_name}: {e}")
        raise HTTPException(status_code=500, detail=f"Error loading image: {str(e)}")
@app.get("/debug/images")
async def debug_images():
    """Debug endpoint to check image availability"""
    try:
        available_images = []
        if os.path.exists(images_dir):
            available_images = [
                f for f in os.listdir(images_dir) 
                if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))
            ]
        
        return {
            "images_directory": images_dir,
            "exists": os.path.exists(images_dir),
            "total_images_available": len(available_images),
            "available_images_sample": available_images[:10],
            "total_images_in_metadata": len(image_paths),
            "metadata_images_sample": image_paths[:10] if image_paths else []
        }
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)