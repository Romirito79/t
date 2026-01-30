from fastapi import FastAPI, APIRouter, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict, Optional
import uuid
from datetime import datetime
import base64
import requests
from PIL import Image
import io
import google.generativeai as genai
import shutil

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configure Google AI
GEMINI_API_KEY = "AIzaSyA43WHvwthmChiKWZmafDvp7RRxXZWlkZI"
REMOVE_BG_API_KEY = "T6cQ4yn8BZw13GMLs7mQsVjy"

genai.configure(api_key=GEMINI_API_KEY)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create uploads directory
UPLOADS_DIR = ROOT_DIR / 'uploads'
UPLOADS_DIR.mkdir(exist_ok=True)

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Models
class ImageUploadResponse(BaseModel):
    url: str
    filename: str

class ImageGenerationRequest(BaseModel):
    prompt: str

class ImageGenerationResponse(BaseModel):
    image_url: str

class StylizedTextRequest(BaseModel):
    text: str
    style: str

class DesignSaveRequest(BaseModel):
    canvas_json: str
    style: str
    preview: str

class DesignSaveResponse(BaseModel):
    design_code: str
    design_id: str

class CartItem(BaseModel):
    design_preview: str
    canvas_json: str
    style: str
    sizes: Dict
    price: float

class CartResponse(BaseModel):
    cart_id: str
    items: List
    total: float

@api_router.get("/")
async def root():
    return {"message": "Custom Tee Designer API"}

@api_router.post("/upload-image", response_model=ImageUploadResponse)
async def upload_image(file: UploadFile = File(...), remove_background: bool = True):
    """Upload image and optionally remove background using remove.bg API"""
    try:
        # Read file
        contents = await file.read()
        
        # Generate unique filename
        file_extension = file.filename.split('.')[-1]
        unique_filename = f"{uuid.uuid4()}.{file_extension}"
        file_path = UPLOADS_DIR / unique_filename
        
        if remove_background:
            # Use remove.bg API
            response = requests.post(
                'https://api.remove.bg/v1.0/removebg',
                files={'image_file': contents},
                data={'size': 'auto'},
                headers={'X-Api-Key': REMOVE_BG_API_KEY},
            )
            
            if response.status_code == 200:
                # Save the processed image
                with open(file_path, 'wb') as out:
                    out.write(response.content)
            else:
                logger.error(f"remove.bg API error: {response.text}")
                # Fallback: save original
                with open(file_path, 'wb') as out:
                    out.write(contents)
        else:
            # Save original image
            with open(file_path, 'wb') as out:
                out.write(contents)
        
        return ImageUploadResponse(
            url=f"/uploads/{unique_filename}",
            filename=unique_filename
        )
        
    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/generate-image", response_model=ImageGenerationResponse)
async def generate_image(request: ImageGenerationRequest):
    """Generate image using Google's Gemini Nano Banana Pro (Imagen 3)"""
    try:
        # Use Gemini's imagen-3.0-generate-001 model
        model = genai.GenerativeModel('imagen-3.0-generate-001')
        
        response = model.generate_images(
            prompt=request.prompt,
            number_of_images=1,
            safety_filter_level="block_only_high",
            person_generation="allow_adult"
        )
        
        if response.images:
            # Save the generated image
            image_data = response.images[0]
            unique_filename = f"{uuid.uuid4()}.png"
            file_path = UPLOADS_DIR / unique_filename
            
            # Save image
            image_data.save(str(file_path))
            
            return ImageGenerationResponse(
                image_url=f"/uploads/{unique_filename}"
            )
        else:
            raise HTTPException(status_code=500, detail="No image generated")
            
    except Exception as e:
        logger.error(f"Image generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate image: {str(e)}")

@api_router.post("/generate-stylized-text", response_model=ImageGenerationResponse)
async def generate_stylized_text(request: StylizedTextRequest):
    """Generate stylized text using AI"""
    try:
        # Map style to prompts
        style_prompts = {
            'silver': 'metallic silver chrome text effect with reflections',
            'roman': 'ancient roman carved stone text with red accents',
            'stranger': 'retro 80s neon text style with red glow',
            'classic': 'shiny gold metallic text with elegant highlights',
            'street': 'urban graffiti style colorful text art',
            'gradient': 'white gradient text with modern clean look',
            'blue-white': 'blue and white gradient text effect',
            'blade': 'sharp metallic blade-style text',
            'thrasher': 'gothic bold black and red text style',
            'country': 'western rustic wooden text effect'
        }
        
        style_desc = style_prompts.get(request.style, 'bold stylized text effect')
        prompt = f"Create a {style_desc} that says '{request.text}' on transparent background, high quality, professional design"
        
        model = genai.GenerativeModel('imagen-3.0-generate-001')
        response = model.generate_images(
            prompt=prompt,
            number_of_images=1,
            safety_filter_level="block_only_high"
        )
        
        if response.images:
            unique_filename = f"{uuid.uuid4()}.png"
            file_path = UPLOADS_DIR / unique_filename
            response.images[0].save(str(file_path))
            
            return ImageGenerationResponse(
                image_url=f"/uploads/{unique_filename}"
            )
        else:
            raise HTTPException(status_code=500, detail="No image generated")
            
    except Exception as e:
        logger.error(f"Text generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate text: {str(e)}")

@api_router.post("/save-design", response_model=DesignSaveResponse)
async def save_design(request: DesignSaveRequest):
    """Save custom design to database"""
    try:
        design_code = str(uuid.uuid4())[:8].upper()
        design_id = str(uuid.uuid4())
        
        design_doc = {
            "_id": design_id,
            "design_code": design_code,
            "canvas_json": request.canvas_json,
            "style": request.style,
            "preview": request.preview,
            "created_at": datetime.utcnow()
        }
        
        await db.designs.insert_one(design_doc)
        
        return DesignSaveResponse(
            design_code=design_code,
            design_id=design_id
        )
        
    except Exception as e:
        logger.error(f"Save design error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/load-design/{design_code}")
async def load_design(design_code: str):
    """Load design by code"""
    try:
        design = await db.designs.find_one({"design_code": design_code.upper()})
        if not design:
            raise HTTPException(status_code=404, detail="Design not found")
        
        return {
            "canvas_json": design["canvas_json"],
            "style": design["style"],
            "preview": design["preview"]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Load design error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/cart/add")
async def add_to_cart(item: CartItem):
    """Add item to cart"""
    try:
        cart_id = str(uuid.uuid4())
        
        # Calculate total based on sizes
        adult_count = sum(1 for v in item.sizes.get('adult', {}).values() if v)
        kids_count = sum(1 for v in item.sizes.get('kids', {}).values() if v)
        
        total = (adult_count * 49.95) + (kids_count * 39.95)
        
        cart_doc = {
            "_id": cart_id,
            "design_preview": item.design_preview,
            "canvas_json": item.canvas_json,
            "style": item.style,
            "sizes": item.sizes,
            "adult_count": adult_count,
            "kids_count": kids_count,
            "total": total,
            "created_at": datetime.utcnow()
        }
        
        await db.cart.insert_one(cart_doc)
        
        return {
            "cart_id": cart_id,
            "total": total,
            "items_count": adult_count + kids_count
        }
        
    except Exception as e:
        logger.error(f"Add to cart error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/cart/{cart_id}")
async def get_cart(cart_id: str):
    """Get cart details"""
    try:
        cart = await db.cart.find_one({"_id": cart_id})
        if not cart:
            raise HTTPException(status_code=404, detail="Cart not found")
        
        return cart
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get cart error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for uploads
from fastapi.staticfiles import StaticFiles
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()