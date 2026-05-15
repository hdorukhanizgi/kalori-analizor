# Mimari Dokümantasyon

Bu proje, tek bir backend uygulaması içinde statik frontend dosyalarını sunan bir monolit olarak düzenlenmiştir.

## Bileşenler

- `main.py`
  - `FastAPI` uygulaması.
  - `/` route'u frontend statik dosyalarını servis eder.
  - `/health` route'u sağlık kontrolü sağlar.
  - `/analyze-food/` route'u kullanıcıdan gelen yemek adı ve görseli alır, Vertex AI ile analiz eder.

- `frontend/`
  - `src/` içinde React komponentleri.
  - `dist/` build edilmiş statik içerikler.
  - `package.json` frontend bağımlılıklarını tanımlar.

- `Dockerfile`
  - Hem frontend hem backend için tek bir container oluşturur.
  - Node.js ile frontend build edilir, sonra Python backend çalıştırılır.

## Veri Akışı

1. Kullanıcı tarayıcıdan `http://localhost:8080` adresine gider.
2. Backend `frontend/dist/index.html` dosyasını döndürür.
3. Kullanıcı yemek bilgilerini girip resim yükleyerek `POST /analyze-food/` isteği gönderir.
4. Backend, resim verisini `Part.from_data(...)` ile Vertex AI modeline gönderir.
5. Vertex AI yanıtı JSON olarak parse edilir ve frontend'e döndürülür.

## Monolitik Yapı

- Backend ve frontend kodu aynı repository içinde tek ana klasörde toplanmıştır.
- Frontend artık ayrı bir sunucuya ihtiyaç duymadan backend tarafından servis edilir.
- GCP Storage erişimi, uygulama akışını basitleştirmek için kaldırılmıştır.
