import os
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import vertexai
from vertexai.generative_models import GenerativeModel, Part
from dotenv import load_dotenv
import json

load_dotenv()

app = FastAPI()

# --- Static Files for Frontend ---
app.mount("/static", StaticFiles(directory="frontend/dist"), name="static")

# --- CORS AYARLARI (Production + Development) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
        "*"  # Geliştirme için - production'da kaldırabilirsin
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=3600,  # Preflight cache süresi
)

# --- GCP AYARLARI ---
PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT", "yemekkalorianaliz")
LOCATION = os.getenv("GOOGLE_CLOUD_LOCATION", "us-central1")

service_account_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
if service_account_path:
    os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = service_account_path

vertexai.init(project=PROJECT_ID, location=LOCATION)
model = GenerativeModel("gemini-2.5-flash")


@app.get("/")
async def root():
    """Serve the frontend"""
    return FileResponse("frontend/dist/index.html")

@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy", "message": "Kalori API çalışıyor"}

@app.get("/{path:path}")
async def serve_frontend(path: str):
    """Serve frontend for SPA routes"""
    if path.startswith("api/") or path in ["analyze-food/"]:
        raise HTTPException(status_code=404, detail="Not found")
    return FileResponse("frontend/dist/index.html")


@app.post("/analyze-food/")
async def analyze_food(
    food_name: str = Form(...),
    image: UploadFile = File(...)
):
    try:
        # Dosya uzantısını al
        file_extension = image.filename.split(".")[-1] if "." in image.filename else "jpg"
        file_content = await image.read()
        
        # Vertex AI ile analiz
        image_part = Part.from_data(file_content, mime_type=image.content_type or "image/jpeg")
        
        prompt = f"""
        Sen uzman bir sporcu diyetisyenisin. Kullanıcı sana bir yemek fotoğrafı ve adını veriyor.
        Yemek Adı: {food_name}
        
        Bu yemeğin porsiyonunu görselden tahmin ederek tahmini makro ve kalori değerlerini çıkar.
        Yanıtını SADECE aşağıdaki JSON formatında ver, başına veya sonuna markdown (```json vb.) veya açıklama metni ekleme:
        {{
            "calories": 0,
            "protein_g": 0,
            "fat_g": 0,
            "carbs_g": 0,
            "analysis_notes": "Kısa yorum."
        }}
        """

        responses = model.generate_content(
            [image_part, prompt],
            generation_config={"temperature": 0.2}
        )

        # Response temizleme
        raw_text = responses.text.strip()
        if raw_text.startswith("```json"):
            raw_text = raw_text[7:]
        if raw_text.startswith("```"):
            raw_text = raw_text[3:]
        if raw_text.endswith("```"):
            raw_text = raw_text[:-3]
            
        result_json = json.loads(raw_text.strip())
        
        # Opsiyonel: Yüklenen resmi sil (maliyetten tasarruf)
        # blob.delete()

        return result_json

    except json.JSONDecodeError as e:
        raise HTTPException(
            status_code=500, 
            detail=f"AI yanıtı JSON formatında değil: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500, 
            detail=f"Hata oluştu: {str(e)}"
        )


@app.options("/analyze-food/")
async def options_analyze_food():
    """CORS preflight handler"""
    return {"message": "OK"}