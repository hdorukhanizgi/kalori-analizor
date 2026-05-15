# Kalori Analizör

Bu proje, FastAPI backend ile React/Vite frontend'i tek bir monolitik uygulama altında birleştirir. Backend, yüklenen yemek görsellerini ve yemek adı bilgilerini Vertex AI üzerinden analiz eder. Frontend ise kullanıcıdan alınan verileri backend'e gönderip sonuçları gösterir.

## Proje Yapısı

- `Dockerfile` - Docker imajı oluşturma ve uygulamayı çalıştırma adımlarını içerir.
- `main.py` - FastAPI tabanlı backend uygulaması.
- `requirements.txt` - Python backend bağımlılıkları.
- `service-account.example.json` - Google Cloud servis hesabı için örnek yapılandırma.
- `frontend/` - React/Vite frontend uygulaması.
  - `frontend/src/` - React bileşenleri ve uygulama kodu.
  - `frontend/package.json` - Frontend bağımlılıkları.
  - `frontend/vite.config.js` - Vite yapılandırması.
  - `frontend/README.md` - Vite şablonuna ait varsayılan frontend dokümantasyonu.

## Önemli Notlar

- `service-account.json` dosyasını public repository'e eklemeyin.
- `service-account.example.json` dosyasını çoğaltıp kendi kimlik bilgilerinizi `service-account.json` olarak yerel makinenize kaydedin.
- `GOOGLE_APPLICATION_CREDENTIALS`, `GOOGLE_CLOUD_PROJECT` ve `GOOGLE_CLOUD_LOCATION` değerlerini `.env` dosyasında tutun.
- `.env` dosyası asla repoya eklenmemelidir.
- `frontend/dist/` klasörü build çıktısıdır ve kaynak kontrolüne dahil edilmemelidir.
- `frontend/node_modules/` veya `__pycache__/` gibi üretim dışı klasörler repoya dahil edilmemelidir.

## Ortam Değişkenleri (.env)

Proje kök dizinine bir `.env` dosyası ekleyin ve aşağıdaki değerleri ayarlayın:

```env
GOOGLE_APPLICATION_CREDENTIALS=service-account.json
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1
```

Ardından `.env.example` dosyasına bakarak gerçek değerlerinizi girin.

## Geliştirme Ortamında Çalıştırma

1. Backend için gerekli Python paketlerini yükleyin:
   ```powershell
   python -m pip install -r requirements.txt
   ```

2. Frontend bağımlılıklarını yükleyin:
   ```powershell
   cd frontend
   npm install
   ```

3. Backend'i başlatın:
   ```powershell
   uvicorn main:app --host 0.0.0.0 --port 8080 --reload
   ```

4. Tarayıcıdan uygulamayı açın:
   ```text
   http://localhost:8080
   ```

## Docker ile Çalıştırma

1. Docker imajı oluşturun:
   ```powershell
   docker build -t kalori-analizor .
   ```

2. Docker konteynerini başlatın:
   ```powershell
   docker run -p 8080:8080 kalori-analizor
   ```

## API Uç Noktaları

- `GET /health` - Sağlık kontrolü.
- `GET /` - Frontend uygulamasını döner.
- `POST /analyze-food/` - Yemek adı ve görsel ile analiz isteği alır.

## Nasıl Test Edilir

1. Backend çalışırken `http://localhost:8080/health` adresine gidin.
2. `curl` ile test etmek için:
   ```powershell
   curl http://localhost:8080/health
   ```

3. Analiz endpoint'i test etmek için:
   ```powershell
   curl -X POST "http://localhost:8080/analyze-food/" ^
     -F "food_name=Pizza, Porsiyon: 200 gram" ^
     -F "image=@C:\path\to\food.jpg"
   ```

## Paylaşım İçin Uyarılar

- Public bir GitHub deposunda gerçek kimlik bilgileri veya servis hesabı dosyaları olmamalıdır.
- Gerekli gizli bilgileri `service-account.example.json` üzerinden açıkça belirtin.
- `README.md` dosyası projeyi anlamak için yeterli belge sağlar.
