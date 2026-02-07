// Elemen DOM
const uploadOption = document.getElementById('upload-option');
const cameraOption = document.getElementById('camera-option');
const uploadArea = document.getElementById('upload-area');
const cameraArea = document.getElementById('camera-area');
const fileInput = document.getElementById('file-input');
const browseBtn = document.getElementById('browse-btn');
const startCameraBtn = document.getElementById('start-camera');
const captureBtn = document.getElementById('capture-btn');
const stopCameraBtn = document.getElementById('stop-camera');
const cameraView = document.getElementById('camera-view');
const cameraCanvas = document.getElementById('camera-canvas');
const previewImage = document.getElementById('preview-image');
const noPreview = document.getElementById('no-preview');
const removeImageBtn = document.getElementById('remove-image');
const analyzeBtn = document.getElementById('analyze-btn');
const resetBtn = document.getElementById('reset-btn');
const albuminResult = document.getElementById('albumin-result');
const albuminIndicator = document.getElementById('albumin-indicator');
const albuminInfo = document.getElementById('albumin-info');
const resultStatus = document.getElementById('result-status');
const resultName = document.getElementById('result-name');
const resultAge = document.getElementById('result-age');
const resultPressure = document.getElementById('result-pressure');
const resultAlbumin = document.getElementById('result-albumin');
const resultPressureStatus = document.getElementById('result-pressure-status');
const resultAlbuminStatus = document.getElementById('result-albumin-status');
const recommendation = document.getElementById('recommendation');

// Variabel global
let stream = null;
let currentImageData = null;

// Deklarasi fungsi dulu (hoisting)
function analyzeImage() {
    if (!currentImageData) return;
    
    // Simulasi analisis gambar strip albumin
    // Pada aplikasi nyata, ini akan menggunakan model machine learning
    // Di sini kita akan menghasilkan nilai acak berdasarkan kondisi tertentu
    
    // Nilai acak untuk simulasi (30-500 mg/dL)
    const randomValue = Math.floor(Math.random() * 471) + 30;
    albuminResult.value = randomValue;
    
    // Update indikator
    updateAlbuminIndicator(randomValue);
    
    // Tentukan status albumin
    let status, info, colorClass;
    if (randomValue < 30) {
        status = "Normal";
        info = "Kadar albumin dalam urine normal";
        colorClass = "normal";
    } else if (randomValue < 100) {
        status = "Rendah";
        info = "Kadar albumin sedikit meningkat";
        colorClass = "low";
    } else if (randomValue < 300) {
        status = "Sedang";
        info = "Kadar albumin meningkat (mikroalbuminuria)";
        colorClass = "medium";
    } else {
        status = "Tinggi";
        info = "Kadar albumin tinggi (makroalbuminuria)";
        colorClass = "high";
    }
    
    albuminInfo.textContent = info;
    albuminInfo.className = `level-info ${colorClass}`;
}

function updateAlbuminIndicator(value) {
    let percentage;
    
    if (value < 30) {
        percentage = (value / 30) * 25;
    } else if (value < 100) {
        percentage = 25 + ((value - 30) / 70) * 25;
    } else if (value < 300) {
        percentage = 50 + ((value - 100) / 200) * 25;
    } else {
        percentage = 75 + ((Math.min(value, 500) - 300) / 200) * 25;
    }
    
    albuminIndicator.style.width = `${percentage}%`;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', initApp);
uploadOption.addEventListener('click', () => switchMode('upload'));
cameraOption.addEventListener('click', () => switchMode('camera'));
browseBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileUpload);
startCameraBtn.addEventListener('click', startCamera);
captureBtn.addEventListener('click', captureImage);
stopCameraBtn.addEventListener('click', stopCamera);
removeImageBtn.addEventListener('click', removeImage);
analyzeBtn.addEventListener('click', analyzeData);
resetBtn.addEventListener('click', resetApp);

// Inisialisasi aplikasi
function initApp() {
    // Tambah event listener untuk drag & drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        if (e.dataTransfer.files.length) {
            const files = e.dataTransfer.files;
            const file = files[0];
            handleFileUpload({ target: { files: [file] } });
        }
    });
    
    // Tampilkan modal info setelah delay
    setTimeout(() => {
        const infoModal = document.getElementById('info-modal');
        if (infoModal) {
            infoModal.style.display = 'flex';
        }
    }, 1000);
    
    // Event listener untuk modal
    const closeModalBtn = document.getElementById('close-modal');
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            document.getElementById('info-modal').style.display = 'none';
        });
    }
    
    // Tutup modal jika klik di luar
    window.addEventListener('click', (e) => {
        if (e.target.id === 'info-modal') {
            document.getElementById('info-modal').style.display = 'none';
        }
    });
}

// Switch antara upload dan kamera
function switchMode(mode) {
    if (mode === 'upload') {
        uploadOption.classList.add('active');
        cameraOption.classList.remove('active');
        uploadArea.style.display = 'block';
        cameraArea.style.display = 'none';
        stopCamera();
    } else {
        cameraOption.classList.add('active');
        uploadOption.classList.remove('active');
        uploadArea.style.display = 'none';
        cameraArea.style.display = 'block';
    }
}

// Handle upload file
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!file.type.match('image.*')) {
        alert('Harap pilih file gambar');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        previewImage.src = e.target.result;
        previewImage.style.display = 'block';
        noPreview.style.display = 'none';
        currentImageData = e.target.result;
        
        // Analisis otomatis gambar
        analyzeImage();
    };
    reader.readAsDataURL(file);
}

// Start kamera
async function startCamera() {
    try {
        // Cek apakah browser mendukung getUserMedia
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert('Browser tidak mendukung akses kamera');
            return;
        }
        
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'environment',
                width: { ideal: 1280 },
                height: { ideal: 720 }
            } 
        });
        cameraView.srcObject = stream;
        startCameraBtn.disabled = true;
        captureBtn.disabled = false;
        stopCameraBtn.disabled = false;
        
        // Tunggu sampai video siap
        cameraView.onloadedmetadata = () => {
            console.log('Kamera siap digunakan');
        };
    } catch (err) {
        console.error('Error kamera:', err);
        alert('Tidak dapat mengakses kamera: ' + err.message);
        
        // Fallback ke upload mode
        switchMode('upload');
    }
}

// Capture gambar dari kamera
function captureImage() {
    if (!stream) {
        alert('Kamera belum dihidupkan');
        return;
    }
    
    const context = cameraCanvas.getContext('2d');
    
    // Set ukuran canvas sama dengan video
    cameraCanvas.width = cameraView.videoWidth;
    cameraCanvas.height = cameraView.videoHeight;
    
    // Gambar frame video ke canvas
    context.drawImage(cameraView, 0, 0, cameraCanvas.width, cameraCanvas.height);
    
    // Konversi ke data URL
    currentImageData = cameraCanvas.toDataURL('image/png');
    previewImage.src = currentImageData;
    previewImage.style.display = 'block';
    noPreview.style.display = 'none';
    
    // Analisis otomatis gambar
    analyzeImage();
    
    // Beri feedback visual
    captureBtn.innerHTML = '<i class="fas fa-check"></i> Foto Diambil!';
    captureBtn.style.backgroundColor = '#27ae60';
    
    setTimeout(() => {
        captureBtn.innerHTML = '<i class="fas fa-camera"></i> Ambil Foto';
        captureBtn.style.backgroundColor = '';
    }, 1500);
}

// Stop kamera
function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        cameraView.srcObject = null;
        startCameraBtn.disabled = false;
        captureBtn.disabled = true;
        stopCameraBtn.disabled = true;
        stream = null;
    }
}

// Hapus gambar
function removeImage() {
    previewImage.src = '';
    previewImage.style.display = 'none';
    noPreview.style.display = 'flex';
    currentImageData = null;
    albuminResult.value = '';
    albuminIndicator.style.width = '0%';
    albuminInfo.textContent = 'Belum ada analisis albumin';
    albuminInfo.className = 'level-info';
    
    // Reset status hasil
    const statusIcon = resultStatus.querySelector('.status-icon i');
    const statusTitle = resultStatus.querySelector('.status-text h3');
    const statusDesc = resultStatus.querySelector('.status-text p');
    
    statusIcon.className = 'fas fa-question-circle';
    statusIcon.parentElement.style.color = '';
    statusTitle.textContent = 'Menunggu Analisis';
    statusDesc.textContent = 'Silakan masukkan data tekanan darah dan upload foto strip albumin';
}

// Analisis data lengkap
function analyzeData() {
    // Validasi input
    const patientName = document.getElementById('patient-name').value.trim() || "Anonim";
    const gestationalAge = document.getElementById('patient-age').value || "0";
    const systolic = parseInt(document.getElementById('systolic').value) || 0;
    const diastolic = parseInt(document.getElementById('diastolic').value) || 0;
    const albuminValue = parseInt(albuminResult.value) || 0;
    
    if (systolic === 0 || diastolic === 0) {
        alert("Harap masukkan nilai tekanan darah yang valid");
        return;
    }
    
    if (systolic < 50 || systolic > 250) {
        alert("Nilai sistolik harus antara 50-250 mmHg");
        return;
    }
    
    if (diastolic < 30 || diastolic > 150) {
        alert("Nilai diastolik harus antara 30-150 mmHg");
        return;
    }
    
    if (diastolic > systolic) {
        alert("Nilai diastolik tidak boleh lebih tinggi dari sistolik");
        return;
    }
    
    if (!currentImageData) {
        alert("Harap upload atau ambil foto strip albumin terlebih dahulu");
        return;
    }
    
    // Update detail hasil
    resultName.textContent = patientName;
    resultAge.textContent = `${gestationalAge} minggu`;
    resultPressure.textContent = `${systolic}/${diastolic} mmHg`;
    resultAlbumin.textContent = `${albuminValue} mg/dL`;
    
    // Analisis tekanan darah
    let pressureStatus, pressureColor;
    if (systolic >= 140 || diastolic >= 90) {
        pressureStatus = "Tinggi (Hipertensi)";
        pressureColor = "high";
    } else {
        pressureStatus = "Normal";
        pressureColor = "normal";
    }
    
    resultPressureStatus.textContent = pressureStatus;
    resultPressureStatus.className = pressureColor;
    
    // Analisis albumin
    let albuminStatus, albuminColor;
    if (albuminValue < 30) {
        albuminStatus = "Normal";
        albuminColor = "normal";
    } else if (albuminValue < 100) {
        albuminStatus = "Rendah";
        albuminColor = "low";
    } else if (albuminValue < 300) {
        albuminStatus = "Sedang (Mikroalbuminuria)";
        albuminColor = "medium";
    } else {
        albuminStatus = "Tinggi (Makroalbuminuria)";
        albuminColor = "high";
    }
    
    resultAlbuminStatus.textContent = albuminStatus;
    resultAlbuminStatus.className = albuminColor;
    
    // Tentukan preeklampsia
    const hasHypertension = systolic >= 140 || diastolic >= 90;
    const hasAlbuminuria = albuminValue >= 300;
    
    let diagnosis, recommendationText, statusIcon, statusColor;
    
    if (hasHypertension && hasAlbuminuria) {
        diagnosis = "Kemungkinan Preeklampsia";
        recommendationText = "Pasien menunjukkan tanda-tanda preeklampsia dengan hipertensi dan albuminuria. Segera konsultasikan dengan dokter kandungan untuk evaluasi lebih lanjut dan penanganan yang tepat. Monitor tekanan darah secara teratur dan pertimbangkan rawat inap untuk observasi.";
        statusIcon = "fas fa-exclamation-triangle";
        statusColor = "#e74c3c";
    } else if (hasHypertension && !hasAlbuminuria) {
        diagnosis = "Hipertensi Gestasional";
        recommendationText = "Pasien mengalami hipertensi tanpa albuminuria. Ini mungkin merupakan hipertensi gestasional. Monitor tekanan darah secara ketat dan lakukan pemeriksaan urine berkala untuk mendeteksi munculnya albuminuria. Konsultasikan dengan dokter untuk penanganan yang tepat.";
        statusIcon = "fas fa-exclamation-circle";
        statusColor = "#e67e22";
    } else if (!hasHypertension && hasAlbuminuria) {
        diagnosis = "Albuminuria Isolated";
        recommendationText = "Pasien mengalami peningkatan albumin tanpa hipertensi. Perlu evaluasi lebih lanjut untuk menentukan penyebab albuminuria. Monitor tekanan darah dan kadar albumin secara berkala. Konsultasikan dengan dokter untuk pemeriksaan tambahan.";
        statusIcon = "fas fa-info-circle";
        statusColor = "#f1c40f";
    } else {
        diagnosis = "Normal";
        recommendationText = "Tekanan darah dan kadar albumin dalam batas normal. Lanjutkan perawatan kehamilan rutin dan kontrol teratur sesuai jadwal. Tetap waspada terhadap gejala preeklampsia seperti sakit kepala, gangguan penglihatan, atau nyeri perut bagian atas.";
        statusIcon = "fas fa-check-circle";
        statusColor = "#27ae60";
    }
    
    // Update status hasil
    const statusIconElem = resultStatus.querySelector('.status-icon i');
    const statusTitle = resultStatus.querySelector('.status-text h3');
    const statusDesc = resultStatus.querySelector('.status-text p');
    
    statusIconElem.className = statusIcon;
    statusIconElem.parentElement.style.color = statusColor;
    statusTitle.textContent = diagnosis;
    statusDesc.textContent = `Hasil analisis berdasarkan tekanan darah ${systolic}/${diastolic} mmHg dan albumin ${albuminValue} mg/dL`;
    
    // Update rekomendasi
    recommendation.innerHTML = `
        <h4><i class="fas fa-lightbulb"></i> Rekomendasi</h4>
        <p>${recommendationText}</p>
        <div style="margin-top: 15px; padding: 12px; background-color: #f8f9fa; border-radius: 8px;">
            <p style="margin-bottom: 5px;"><strong>Kriteria Diagnosis:</strong></p>
            <ul style="margin: 0;">
                <li>Tekanan darah: ${hasHypertension ? '≥140/90 mmHg' : '<140/90 mmHg'}</li>
                <li>Albumin urine: ${hasAlbuminuria ? '≥300 mg/dL' : '<300 mg/dL'}</li>
            </ul>
        </div>
    `;
    
    // Beri feedback sukses
    analyzeBtn.innerHTML = '<i class="fas fa-check"></i> Analisis Selesai!';
    analyzeBtn.style.backgroundColor = '#27ae60';
    
    setTimeout(() => {
        analyzeBtn.innerHTML = '<i class="fas fa-play"></i> Analisis Sekarang';
        analyzeBtn.style.backgroundColor = '';
    }, 2000);
}

// Reset aplikasi
function resetApp() {
    // Reset form
    document.getElementById('patient-name').value = '';
    document.getElementById('patient-age').value = '';
    document.getElementById('systolic').value = '';
    document.getElementById('diastolic').value = '';
    
    // Reset gambar
    removeImage();
    
    // Reset hasil
    resultName.textContent = '-';
    resultAge.textContent = '- minggu';
    resultPressure.textContent = '-/- mmHg';
    resultAlbumin.textContent = '- mg/dL';
    resultPressureStatus.textContent = '-';
    resultPressureStatus.className = '';
    resultAlbuminStatus.textContent = '-';
    resultAlbuminStatus.className = '';
    
    // Reset status
    const statusIcon = resultStatus.querySelector('.status-icon i');
    const statusTitle = resultStatus.querySelector('.status-text h3');
    const statusDesc = resultStatus.querySelector('.status-text p');
    
    statusIcon.className = 'fas fa-question-circle';
    statusIcon.parentElement.style.color = '';
    statusTitle.textContent = 'Menunggu Analisis';
    statusDesc.textContent = 'Silakan masukkan data tekanan darah dan upload foto strip albumin';
    
    // Reset rekomendasi
    recommendation.innerHTML = `
        <h4><i class="fas fa-lightbulb"></i> Rekomendasi</h4>
        <p>Setelah data dimasukkan, sistem akan memberikan rekomendasi berdasarkan hasil analisis.</p>
    `;
    
    // Kembali ke mode upload
    switchMode('upload');
    
    // Beri feedback
    alert('Aplikasi telah direset. Silakan mulai analisis baru.');
}

// Konfigurasi Apps Script
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw5aky4x-MUXkF6RoI12E58isOyM4eRXQGJIyka05GckAGI2E4yvO5hZC5-N8P2ygY1/exec'; // Ganti dengan URL web app Anda

// Fungsi untuk menyimpan data via Apps Script
async function saveToGoogleSheetsViaAppsScript(data) {
    try {
        const response = await fetch(APPS_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // Mode no-cors untuk menghindari CORS issues
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        // Karena no-cors, kita tidak bisa membaca response
        // Tapi data akan tetap dikirim
        console.log('Data dikirim ke Apps Script');
        
        // Simpan juga ke localStorage sebagai backup
        saveToLocalStorage(data);
        
        return true;
    } catch (error) {
        console.error('Error sending to Apps Script:', error);
        
        // Fallback ke localStorage
        saveToLocalStorage(data);
        return false;
    }
}

// Modifikasi analyzeData untuk format data
async function analyzeData() {
    // ... (kode analisis sebelumnya) ...
    
    // Format data untuk dikirim
    const dataToSave = {
        timestamp: new Date().toISOString(),
        name: patientName,
        age: gestationalAge,
        systolic: systolic,
        diastolic: diastolic,
        albumin: albuminValue,
        diagnosis: diagnosis,
        pressureStatus: pressureStatus,
        albuminStatus: albuminStatus,
        hasHypertension: hasHypertension,
        hasAlbuminuria: hasAlbuminuria
    };
    
    // Kirim ke Google Sheets via Apps Script
    await saveToGoogleSheetsViaAppsScript(dataToSave);
    
    showNotification('Data berhasil disimpan ke database!', 'success');
}