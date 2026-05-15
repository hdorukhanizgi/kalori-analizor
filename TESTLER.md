# Test Dokümantasyonu

## Manuel Test Adımları

1. Backend sunucusunu başlatın:
   ```powershell
   cd C:\Users\Doruk\kalori-analizor
   uvicorn main:app --host 0.0.0.0 --port 8080 --reload
   ```

2. Tarayıcıda aşağıdaki adresi açın:
   ```text
   http://localhost:8080
   ```

3. Formu doldurun:
   - Yemek adı
   - Gramaj
   - Fotoğraf seçimi

4. "Analiz Et ve Hesapla" butonuna tıklayın.

## API Test

### Health kontrol

```powershell
curl http://localhost:8080/health
```

Beklenen yanıt:

```json
{"status":"healthy","message":"Kalori API çalışıyor"}
```

### Analiz endpoint

```powershell
curl -X POST "http://localhost:8080/analyze-food/" \
     -F "food_name=Pizza, Porsiyon: 200 gram" \
     -F "image=@C:\path\to\food.jpg"
```

## Hata Giderme

- Eğer `404` veya `text/html` hatası alırsanız:
  - `http://localhost:8080` adresine gidin.
  - Backend server'ın açık olduğundan emin olun.

- Eğer GCP erişim hatası alırsanız:
  - Yerel `service-account.json` dosyanızın doğru olduğundan emin olun.
  - `GOOGLE_APPLICATION_CREDENTIALS` ortam değişkeni ayarlıysa doğru dosya yolunu gösterdiğinden emin olun.
  - Gerekirse `.env` dosyanızdaki `GOOGLE_APPLICATION_CREDENTIALS`, `GOOGLE_CLOUD_PROJECT` ve `GOOGLE_CLOUD_LOCATION` değerlerini kontrol edin.

- Eğer Vertex AI yanıtı parse edilmezse:
  - Backend loglarında `AI yanıtı JSON formatında değil` hatasını kontrol edin.

## Dosya Sıralaması

1. `Dockerfile`
2. `main.py`
3. `requirements.txt`
4. `service-account.example.json` (örnek şablon)
5. `README.md`
6. `MIMARI.md`
7. `TESTLER.md`
8. `frontend/`
