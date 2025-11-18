# ai_model/logo_generator.py
import torch
from diffusers import StableDiffusionPipeline, DPMSolverMultistepScheduler
from PIL import Image, ImageDraw, ImageFont
import io
import base64
import logging
import os
import random

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AdvancedLogoGenerator:
    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model = None
        self.is_loaded = False
        logger.info(f"Initializing Logo Generator on device: {self.device}")
        
    def load_model(self):
        """Load the Stable Diffusion model for logo generation"""
        try:
            logger.info("Loading Stable Diffusion model for logo generation...")
            
            # Use a model that's good for logos
            model_id = "runwayml/stable-diffusion-v1-5"
            
            self.model = StableDiffusionPipeline.from_pretrained(
                model_id,
                torch_dtype=torch.float16 if torch.cuda.is_available() else torch.float32,
                safety_checker=None,
                requires_safety_checker=False,
                use_safetensors=True
            )
            
            # Use DPM-Solver++ scheduler for faster inference
            self.model.scheduler = DPMSolverMultistepScheduler.from_config(
                self.model.scheduler.config
            )
            
            self.model = self.model.to(self.device)
            
            # Enable memory efficient attention
            if hasattr(self.model, 'enable_attention_slicing'):
                self.model.enable_attention_slicing()
                
            self.is_loaded = True
            logger.info("✅ Advanced model loaded successfully")
            
        except Exception as e:
            logger.error(f"❌ Failed to load model: {e}")
            self.is_loaded = False

    def enhance_prompt_for_logos(self, prompt):
        """Enhance the prompt for better logo generation"""
        # Logo-specific enhancements
        logo_keywords = [
            "minimalist logo", "vector logo", "flat design", "2D vector",
            "professional branding", "clean design", "modern logo",
            "simple background", "transparent background", "high quality",
            "professional", "icon", "emblem", "badge", "symbol"
        ]
        
        # Remove any existing logo keywords to avoid duplication
        base_prompt = prompt
        for keyword in logo_keywords:
            base_prompt = base_prompt.replace(keyword, "")
        
        # Add logo-specific enhancements
        enhanced = f"{base_prompt}, {', '.join(logo_keywords[:5])}"
        
        return enhanced

    def get_negative_prompt(self):
        """Get negative prompt to avoid common issues"""
        return "text, letters, words, watermark, signature, blurry, low quality, complex, detailed, realistic, photo, 3D, shadow, reflection, gradient, busy, crowded, noise, grain, distortion, human, person, face, body, photograph"

    def generate_logo(self, prompt, width=512, height=512, steps=20):
        """Generate logo from text prompt using AI"""
        if not self.is_loaded:
            self.load_model()
            if not self.is_loaded:
                logger.error("Model not loaded, using geometric fallback")
                return self.geometric_logo_fallback(prompt, width, height)

        try:
            # Enhance the prompt for better logos
            enhanced_prompt = self.enhance_prompt_for_logos(prompt)
            negative_prompt = self.get_negative_prompt()
            
            logger.info(f"🎨 Generating logo with prompt: {enhanced_prompt}")
            
            # Generate multiple seeds and pick the best one
            best_logo = None
            for seed in [42, 123, 456]:  # Try multiple seeds
                try:
                    # Generate image
                    generator = torch.Generator(device=self.device).manual_seed(seed)
                    
                    result = self.model(
                        prompt=enhanced_prompt,
                        negative_prompt=negative_prompt,
                        width=width,
                        height=height,
                        num_inference_steps=steps,
                        guidance_scale=7.5,
                        generator=generator
                    )
                    
                    image = result.images[0]
                    
                    # Convert to base64 for API response
                    buffered = io.BytesIO()
                    image.save(buffered, format="PNG", quality=95)
                    img_str = base64.b64encode(buffered.getvalue()).decode()
                    
                    logo_data_url = f"data:image/png;base64,{img_str}"
                    best_logo = logo_data_url
                    break  # Use first successful generation
                    
                except Exception as e:
                    logger.warning(f"Seed {seed} failed: {e}")
                    continue
            
            if best_logo:
                logger.info("✅ Logo generated successfully with AI")
                return best_logo
            else:
                logger.error("All generation attempts failed, using fallback")
                return self.geometric_logo_fallback(prompt, width, height)
            
        except Exception as e:
            logger.error(f"❌ Error generating logo with AI: {e}")
            return self.geometric_logo_fallback(prompt, width, height)

    def geometric_logo_fallback(self, prompt, width=512, height=512):
        """Create geometric logos as fallback - much better than text"""
        try:
            from PIL import Image, ImageDraw
            import math
            
            # Create image with transparent background
            image = Image.new('RGBA', (width, height), (255, 255, 255, 0))
            draw = ImageDraw.Draw(image)
            
            # Analyze prompt to determine logo style
            prompt_lower = prompt.lower()
            
            # Color schemes based on prompt themes
            color_schemes = {
                'tech': ['#2563eb', '#3b82f6', '#1e40af'],  # Blues
                'nature': ['#059669', '#10b981', '#047857'],  # Greens
                'food': ['#dc2626', '#ef4444', '#b91c1c'],  # Reds
                'creative': ['#7c3aed', '#8b5cf6', '#6d28d9'],  # Purples
                'corporate': ['#374151', '#6b7280', '#4b5563'],  # Grays
                'default': ['#000000', '#374151', '#6b7280']  # Neutral
            }
            
            # Determine theme
            theme = 'default'
            for key in color_schemes:
                if key in prompt_lower:
                    theme = key
                    break
            
            colors = color_schemes[theme]
            primary_color = colors[0]
            secondary_color = colors[1] if len(colors) > 1 else primary_color
            
            center_x, center_y = width // 2, height // 2
            size = min(width, height) * 0.6
            
            # Create different geometric designs based on prompt
            if any(word in prompt_lower for word in ['circle', 'round', 'soft']):
                # Circular design
                draw.ellipse([
                    center_x - size//2, center_y - size//2,
                    center_x + size//2, center_y + size//2
                ], fill=primary_color, outline=secondary_color, width=3)
                
                # Inner circle
                draw.ellipse([
                    center_x - size//4, center_y - size//4,
                    center_x + size//4, center_y + size//4
                ], fill=secondary_color)
                
            elif any(word in prompt_lower for word in ['tech', 'digital', 'app']):
                # Tech/hexagon design
                points = []
                for i in range(6):
                    angle = math.pi / 3 * i
                    x = center_x + (size//2) * math.cos(angle)
                    y = center_y + (size//2) * math.sin(angle)
                    points.append((x, y))
                
                draw.polygon(points, fill=primary_color, outline=secondary_color, width=2)
                
            elif any(word in prompt_lower for word in ['triangle', 'pyramid']):
                # Triangle design
                points = [
                    (center_x, center_y - size//2),
                    (center_x - size//2, center_y + size//2),
                    (center_x + size//2, center_y + size//2)
                ]
                draw.polygon(points, fill=primary_color, outline=secondary_color, width=2)
                
            else:
                # Abstract geometric design (default)
                # Main shape
                draw.rectangle([
                    center_x - size//3, center_y - size//3,
                    center_x + size//3, center_y + size//3
                ], fill=primary_color, outline=secondary_color, width=2)
                
                # Accent shapes
                accent_size = size // 4
                draw.ellipse([
                    center_x - size//2, center_y - accent_size//2,
                    center_x - size//2 + accent_size, center_y + accent_size//2
                ], fill=secondary_color)
                
                draw.ellipse([
                    center_x + size//2 - accent_size, center_y - accent_size//2,
                    center_x + size//2, center_y + accent_size//2
                ], fill=secondary_color)
            
            # Convert to base64
            buffered = io.BytesIO()
            image.save(buffered, format="PNG")
            img_str = base64.b64encode(buffered.getvalue()).decode()
            
            return f"data:image/png;base64,{img_str}"
            
        except Exception as e:
            logger.error(f"❌ Geometric fallback also failed: {e}")
            # Ultimate fallback - simple colored circle
            try:
                image = Image.new('RGBA', (width, height), (255, 255, 255, 0))
                draw = ImageDraw.Draw(image)
                draw.ellipse([50, 50, width-50, height-50], fill='#2563eb')
                buffered = io.BytesIO()
                image.save(buffered, format="PNG")
                img_str = base64.b64encode(buffered.getvalue()).decode()
                return f"data:image/png;base64,{img_str}"
            except:
                return None

# Global instance
advanced_logo_generator = AdvancedLogoGenerator()