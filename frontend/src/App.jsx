import { useState } from 'react';

function App() {
  const [foodName, setFoodName] = useState('');
  const [weight, setWeight] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
    
    // Resim önizlemesi için URL oluştur
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleSubmit = async () => {
    // Validasyon
    if (!image || !foodName || !weight) {
      alert("⚠️ Lütfen tüm alanları doldur ve bir fotoğraf yükle!");
      return;
    }

    // Yemek adı ve gramajı birleştir
    const birlesikYemekAdi = `${foodName}, Porsiyon: ${weight} gram`;

    // FormData hazırla
    const formData = new FormData();
    formData.append("food_name", birlesikYemekAdi);
    formData.append("image", image);

    setLoading(true);
    setResult(null);

    try {
      // Backend'e istek gönder
      const response = await fetch(
        "/analyze-food/",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Sunucu Hatası: ${response.status}`);
      }

      // JSON cevabı oku
      const data = await response.json();
      console.log("✅ Backend'den Gelen Cevap:", data);
      
      // Sonucu state'e kaydet
      setResult(data);
      
    } catch (error) {
      console.error("❌ Hata:", error);
      alert(`❌ Hata: ${error.message}\n\nLütfen tekrar dene.`);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFoodName('');
    setWeight('');
    setImage(null);
    setResult(null);
    setPreviewUrl(null);
  };

  return (
    <div style={styles.pageBackground}>
      <div style={styles.container}>
        {/* Sol Panel - Form */}
        <div style={styles.card}>
          <div style={styles.header}>
            <div style={styles.iconWrapper}>🔥</div>
            <h1 style={styles.title}>Kalori Analizörü</h1>
            <p style={styles.subtitle}>
              Yemeğinin fotoğrafını ve detaylarını gir, yapay zeka senin için makroları ve kaloriyi hesaplasın.
            </p>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>📸 Yemek Görseli</label>
            <div style={styles.fileInputWrapper}>
              <input 
                type="file" 
                accept="image/*"
                onChange={handleImageChange} 
                style={styles.fileInput}
                disabled={loading}
              />
              {image && (
                <p style={styles.fileName}>✓ {image.name}</p>
              )}
            </div>
            {previewUrl && (
              <div style={styles.imagePreview}>
                <img src={previewUrl} alt="Preview" style={styles.previewImage} />
              </div>
            )}
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>📝 Yemek Adı</label>
            <input
              type="text"
              placeholder="Örn: Izgara Tavuk ve Pilav"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              style={styles.input}
              disabled={loading}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>⚖️ Gramaj (gram)</label>
            <input
              type="number"
              placeholder="Örn: 250"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              style={styles.input}
              disabled={loading}
            />
          </div>

          <button 
            onClick={handleSubmit}
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
            onMouseOver={(e) => !loading && (e.target.style.transform = 'translateY(-2px)')}
            onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
            disabled={loading}
          >
            {loading ? '⏳ Analiz Ediliyor...' : '🚀 Analiz Et ve Hesapla'}
          </button>

          {result && (
            <button 
              onClick={handleReset}
              style={styles.resetButton}
            >
              🔄 Yeni Analiz
            </button>
          )}
        </div>

        {/* Sağ Panel - Sonuçlar */}
        {result && (
          <div style={styles.resultCard}>
            <div style={styles.resultHeader}>
              <h2 style={styles.resultTitle}>📊 Analiz Sonuçları</h2>
              <div style={styles.foodInfo}>
                <p style={styles.foodNameResult}>{foodName}</p>
                <p style={styles.weightResult}>{weight}g porsiyon</p>
              </div>
            </div>

            <div style={styles.macroGrid}>
              {/* Kalori */}
              <div style={{...styles.macroCard, background: 'linear-gradient(135deg, #ff6b6b 0%, #ff4757 100%)'}}>
                <div style={styles.macroIcon}>🔥</div>
                <div style={styles.macroValue}>{result.calories}</div>
                <div style={styles.macroLabel}>Kalori</div>
                <div style={styles.macroUnit}>kcal</div>
              </div>

              {/* Protein */}
              <div style={{...styles.macroCard, background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'}}>
                <div style={styles.macroIcon}>🥩</div>
                <div style={styles.macroValue}>{result.protein_g}</div>
                <div style={styles.macroLabel}>Protein</div>
                <div style={styles.macroUnit}>gram</div>
              </div>

              {/* Karbonhidrat */}
              <div style={{...styles.macroCard, background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'}}>
                <div style={styles.macroIcon}>🍞</div>
                <div style={styles.macroValue}>{result.carbs_g}</div>
                <div style={styles.macroLabel}>Karbonhidrat</div>
                <div style={styles.macroUnit}>gram</div>
              </div>

              {/* Yağ */}
              <div style={{...styles.macroCard, background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'}}>
                <div style={styles.macroIcon}>🧈</div>
                <div style={styles.macroValue}>{result.fat_g}</div>
                <div style={styles.macroLabel}>Yağ</div>
                <div style={styles.macroUnit}>gram</div>
              </div>
            </div>

            {/* Makro Dağılımı */}
            <div style={styles.macroDistribution}>
              <h3 style={styles.distributionTitle}>Makro Dağılımı</h3>
              <div style={styles.progressBarContainer}>
                <div style={styles.progressBar}>
                  <div style={{
                    ...styles.progressSegment,
                    width: `${(result.protein_g * 4 / result.calories * 100)}%`,
                    background: '#4facfe'
                  }} />
                  <div style={{
                    ...styles.progressSegment,
                    width: `${(result.carbs_g * 4 / result.calories * 100)}%`,
                    background: '#fa709a'
                  }} />
                  <div style={{
                    ...styles.progressSegment,
                    width: `${(result.fat_g * 9 / result.calories * 100)}%`,
                    background: '#a8edea'
                  }} />
                </div>
              </div>
              <div style={styles.distributionLegend}>
                <div style={styles.legendItem}>
                  <div style={{...styles.legendDot, background: '#4facfe'}} />
                  <span>Protein {Math.round(result.protein_g * 4 / result.calories * 100)}%</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={{...styles.legendDot, background: '#fa709a'}} />
                  <span>Karb {Math.round(result.carbs_g * 4 / result.calories * 100)}%</span>
                </div>
                <div style={styles.legendItem}>
                  <div style={{...styles.legendDot, background: '#a8edea'}} />
                  <span>Yağ {Math.round(result.fat_g * 9 / result.calories * 100)}%</span>
                </div>
              </div>
            </div>

            {/* AI Notu */}
            <div style={styles.notesSection}>
              <div style={styles.notesIcon}>💡</div>
              <div>
                <h3 style={styles.notesTitle}>Uzman Notu</h3>
                <p style={styles.notesText}>{result.analysis_notes}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Modern UI/UX Stilleri
const styles = {
  pageBackground: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)',
    fontFamily: '"Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    padding: '20px',
    boxSizing: 'border-box',
  },
  container: {
    display: 'flex',
    gap: '30px',
    maxWidth: '1200px',
    width: '100%',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  card: {
    background: '#ffffff',
    width: '100%',
    maxWidth: '420px',
    borderRadius: '24px',
    padding: '40px 30px',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.08)',
    boxSizing: 'border-box',
  },
  header: {
    textAlign: 'center',
    marginBottom: '35px',
  },
  iconWrapper: {
    fontSize: '48px',
    marginBottom: '10px',
  },
  title: {
    margin: '0 0 10px 0',
    color: '#1a202c',
    fontSize: '24px',
    fontWeight: '800',
    letterSpacing: '-0.5px',
  },
  subtitle: {
    margin: '0',
    color: '#718096',
    fontSize: '14px',
    lineHeight: '1.5',
  },
  formGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    color: '#4a5568',
    fontSize: '14px',
    fontWeight: '600',
  },
  input: {
    width: '100%',
    padding: '14px 16px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    backgroundColor: '#f8fafc',
    fontSize: '15px',
    color: '#2d3748',
    outline: 'none',
    transition: 'all 0.3s ease',
    boxSizing: 'border-box',
  },
  fileInputWrapper: {
    background: '#f8fafc',
    border: '2px dashed #cbd5e1',
    borderRadius: '12px',
    padding: '10px',
    textAlign: 'center',
    transition: 'all 0.3s ease',
  },
  fileInput: {
    width: '100%',
    fontSize: '14px',
    color: '#64748b',
    cursor: 'pointer',
  },
  fileName: {
    marginTop: '8px',
    fontSize: '12px',
    color: '#10b981',
    fontWeight: '600',
  },
  imagePreview: {
    marginTop: '15px',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '200px',
    objectFit: 'cover',
  },
  button: {
    width: '100%',
    marginTop: '15px',
    padding: '16px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #ff6b6b 0%, #ff4757 100%)',
    color: '#ffffff',
    border: 'none',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    boxShadow: '0 10px 20px rgba(255, 71, 87, 0.3)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  },
  resetButton: {
    width: '100%',
    marginTop: '10px',
    padding: '14px',
    borderRadius: '12px',
    background: '#f1f5f9',
    color: '#475569',
    border: 'none',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  resultCard: {
    background: '#ffffff',
    width: '100%',
    maxWidth: '650px',
    borderRadius: '24px',
    padding: '40px 30px',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.08)',
    boxSizing: 'border-box',
    animation: 'slideIn 0.5s ease',
  },
  resultHeader: {
    marginBottom: '30px',
    borderBottom: '2px solid #f1f5f9',
    paddingBottom: '20px',
  },
  resultTitle: {
    margin: '0 0 15px 0',
    color: '#1a202c',
    fontSize: '24px',
    fontWeight: '800',
  },
  foodInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  foodNameResult: {
    margin: 0,
    color: '#475569',
    fontSize: '18px',
    fontWeight: '600',
  },
  weightResult: {
    margin: 0,
    color: '#94a3b8',
    fontSize: '14px',
    fontWeight: '500',
  },
  macroGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '15px',
    marginBottom: '30px',
  },
  macroCard: {
    padding: '25px 20px',
    borderRadius: '16px',
    textAlign: 'center',
    color: '#ffffff',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
  },
  macroIcon: {
    fontSize: '32px',
    marginBottom: '10px',
  },
  macroValue: {
    fontSize: '36px',
    fontWeight: '800',
    marginBottom: '5px',
  },
  macroLabel: {
    fontSize: '14px',
    fontWeight: '600',
    opacity: 0.9,
  },
  macroUnit: {
    fontSize: '12px',
    opacity: 0.7,
    marginTop: '2px',
  },
  macroDistribution: {
    background: '#f8fafc',
    padding: '25px',
    borderRadius: '16px',
    marginBottom: '20px',
  },
  distributionTitle: {
    margin: '0 0 15px 0',
    fontSize: '16px',
    fontWeight: '700',
    color: '#1a202c',
  },
  progressBarContainer: {
    marginBottom: '15px',
  },
  progressBar: {
    display: 'flex',
    height: '12px',
    borderRadius: '20px',
    overflow: 'hidden',
    background: '#e2e8f0',
  },
  progressSegment: {
    height: '100%',
    transition: 'width 0.5s ease',
  },
  distributionLegend: {
    display: 'flex',
    justifyContent: 'space-around',
    gap: '10px',
    fontSize: '13px',
    color: '#475569',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  legendDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  notesSection: {
    display: 'flex',
    gap: '15px',
    background: '#fef3c7',
    padding: '20px',
    borderRadius: '16px',
    border: '2px solid #fde68a',
  },
  notesIcon: {
    fontSize: '28px',
  },
  notesTitle: {
    margin: '0 0 8px 0',
    fontSize: '16px',
    fontWeight: '700',
    color: '#92400e',
  },
  notesText: {
    margin: 0,
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#78350f',
  },
};

export default App;