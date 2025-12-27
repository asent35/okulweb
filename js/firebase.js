// Firebase yapılandırması
// NOT: Bu bilgileri kendi Firebase projenizle değiştirmelisiniz!
const firebaseConfig = {
    apiKey: "BURAYA_KENDI_API_KEY_GELECEK",
    authDomain: "BURAYA_KENDI_AUTH_DOMAIN_GELECEK",
    projectId: "BURAYA_KENDI_PROJECT_ID_GELECEK",
    storageBucket: "BURAYA_KENDI_STORAGE_BUCKET_GELECEK",
    messagingSenderId: "BURAYA_KENDI_MESSAGING_SENDER_ID_GELECEK",
    appId: "BURAYA_KENDI_APP_ID_GELECEK"
};

// Firebase'i başlat
firebase.initializeApp(firebaseConfig);

// Servisleri başlat
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// Auth durumunu dinle
auth.onAuthStateChanged(function(user) {
    checkUserAuth(user);
});

// Giriş yap fonksiyonu
document.getElementById('loginForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        await auth.signInWithEmailAndPassword(email, password);

        // Bootstrap modal'ı kapat
        const loginModal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
        if (loginModal) {
            loginModal.hide();
        }

        // Formu temizle
        document.getElementById('loginForm').reset();

        // Başarı mesajı göster
        showToast('Giriş başarılı!', 'success');
    } catch (error) {
        console.error('Giriş hatası:', error);
        showToast('Giriş başarısız: ' + getErrorMessage(error), 'danger');
    }
});

// Çıkış yap fonksiyonu
async function signOutUser() {
    try {
        await auth.signOut();
        showToast('Çıkış yapıldı!', 'info');
    } catch (error) {
        console.error('Çıkış hatası:', error);
        showToast('Çıkış yapılırken hata oluştu', 'danger');
    }
}

// İçerik kaydet
async function saveContent(contentData) {
    try {
        await db.collection('contents').add(contentData);
        showToast('İçerik başarıyla eklendi!', 'success');
        return true;
    } catch (error) {
        console.error('İçerik kaydetme hatası:', error);
        showToast('İçerik eklenirken hata oluştu', 'danger');
        return false;
    }
}

// İçerikleri getir
async function getContents(sectionId) {
    try {
        const snapshot = await db.collection('contents')
            .where('section', '==', sectionId)
            .orderBy('timestamp', 'desc')
            .get();

        const contents = [];
        snapshot.forEach(doc => {
            contents.push({
                id: doc.id,
                ...doc.data()
            });
        });

        return contents;
    } catch (error) {
        console.error('İçerik getirme hatası:', error);
        return [];
    }
}

// Resim yükle
async function uploadImage(file) {
    try {
        // Dosya adını benzersiz yap
        const fileName = Date.now() + '_' + file.name;
        const storageRef = storage.ref('images/' + fileName);

        // Resmi yükle
        const snapshot = await storageRef.put(file);

        // İndirme URL'ini al
        const downloadURL = await snapshot.ref.getDownloadURL();

        return downloadURL;
    } catch (error) {
        console.error('Resim yükleme hatası:', error);
        showToast('Resim yüklenirken hata oluştu', 'danger');
        return null;
    }
}

// İçerik sil (admin için)
async function deleteContent(contentId) {
    try {
        await db.collection('contents').doc(contentId).delete();
        showToast('İçerik silindi!', 'success');
        return true;
    } catch (error) {
        console.error('İçerik silme hatası:', error);
        showToast('İçerik silinirken hata oluştu', 'danger');
        return false;
    }
}

// İlk kullanıcı oluşturma fonksiyonu (sadece bir kez kullanılacak)
// Bu fonksiyonu tarayıcı konsolundan çalıştırarak admin hesabı oluşturabilirsiniz
async function createAdminUser(email, password) {
    try {
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        console.log('Admin kullanıcı oluşturuldu:', userCredential.user.email);
        showToast('Admin kullanıcı başarıyla oluşturuldu!', 'success');
        return userCredential.user;
    } catch (error) {
        console.error('Kullanıcı oluşturma hatası:', error);
        showToast('Kullanıcı oluşturulurken hata oluştu', 'danger');
        return null;
    }
}

// Yardımcı Fonksiyonlar

// Toast mesajı göster (Bootstrap Toast)
function showToast(message, type = 'info') {
    // Toast container'ı oluştur (yoksa)
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '9999';
        document.body.appendChild(toastContainer);
    }

    // Toast elementi oluştur
    const toastId = 'toast-' + Date.now();
    const toastHTML = `
        <div id="${toastId}" class="toast align-items-center text-white bg-${type} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;

    toastContainer.insertAdjacentHTML('beforeend', toastHTML);

    // Toast'u göster
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement, {
        autohide: true,
        delay: 3000
    });

    toast.show();

    // Toast kapandıktan sonra DOM'dan kaldır
    toastElement.addEventListener('hidden.bs.toast', function() {
        toastElement.remove();
    });
}

// Hata mesajlarını Türkçeleştir
function getErrorMessage(error) {
    const errorMessages = {
        'auth/user-not-found': 'Kullanıcı bulunamadı',
        'auth/wrong-password': 'Hatalı şifre',
        'auth/email-already-in-use': 'Bu e-posta adresi zaten kullanımda',
        'auth/weak-password': 'Şifre çok zayıf',
        'auth/invalid-email': 'Geçersiz e-posta adresi',
        'auth/too-many-requests': 'Çok fazla deneme. Lütfen daha sonra tekrar deneyin'
    };

    return errorMessages[error.code] || error.message;
}

// Kullanım: Tarayıcı konsolunda şunu çalıştırın:
// createAdminUser('m.eymen.gursu@gmail.com', 'güçlü_bir_şifre')

// ==========================================
// AKTİF KULLANICI TAKİBİ
// ==========================================

let activeUserSessionId = null;
let heartbeatInterval = null;
let activeUsersUnsubscribe = null;

// Session ID oluştur veya al
function getSessionId() {
    if (!activeUserSessionId) {
        // LocalStorage'dan kontrol et
        let sessionId = localStorage.getItem('activeUserSessionId');
        if (!sessionId) {
            // Yeni session ID oluştur
            sessionId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('activeUserSessionId', sessionId);
        }
        activeUserSessionId = sessionId;
    }
    return activeUserSessionId;
}

// Aktif kullanıcı kaydını oluştur veya güncelle
async function updateActiveUser() {
    try {
        const sessionId = getSessionId();
        await db.collection('active_users').doc(sessionId).set({
            sessionId: sessionId,
            lastActive: firebase.firestore.FieldValue.serverTimestamp()
        });
    } catch (error) {
        console.error('Aktif kullanıcı güncelleme hatası:', error);
    }
}

// Eski kullanıcı kayıtlarını temizle (2 dakikadan eski olanları)
async function cleanupInactiveUsers() {
    try {
        const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
        const snapshot = await db.collection('active_users')
            .where('lastActive', '<', twoMinutesAgo)
            .get();

        const batch = db.batch();
        snapshot.forEach(doc => {
            batch.delete(doc.ref);
        });

        if (!snapshot.empty) {
            await batch.commit();
        }
    } catch (error) {
        console.error('Pasif kullanıcı temizleme hatası:', error);
    }
}

// Aktif kullanıcı sayısını dinle ve güncelle
function listenToActiveUsers() {
    // Önceki listener'ı kaldır
    if (activeUsersUnsubscribe) {
        activeUsersUnsubscribe();
    }

    // Aktif kullanıcıları dinle
    activeUsersUnsubscribe = db.collection('active_users').onSnapshot(snapshot => {
        const activeCount = snapshot.size;

        // Sayacı güncelle
        const countElement = document.getElementById('activeUsersCount');
        if (countElement) {
            countElement.textContent = activeCount;
        }

        // Her güncelleme sırasında eski kayıtları temizle
        cleanupInactiveUsers();
    }, error => {
        console.error('Aktif kullanıcı dinleme hatası:', error);
    });
}

// Aktif kullanıcı kaydını sil
async function removeActiveUser() {
    try {
        if (activeUserSessionId) {
            await db.collection('active_users').doc(activeUserSessionId).delete();
        }
    } catch (error) {
        console.error('Aktif kullanıcı silme hatası:', error);
    }
}

// Aktif kullanıcı takibini başlat
function startActiveUserTracking() {
    // İlk kaydı oluştur
    updateActiveUser();

    // Aktif kullanıcıları dinlemeye başla
    listenToActiveUsers();

    // Her 60 saniyede bir heartbeat gönder
    heartbeatInterval = setInterval(() => {
        updateActiveUser();
    }, 60000); // 60 saniye

    // Sayfa kapatıldığında kullanıcıyı sil
    window.addEventListener('beforeunload', () => {
        // Senkron silme için sendBeacon kullan (daha güvenilir)
        if (activeUserSessionId) {
            // Not: sendBeacon ile Firestore direkt çalışmaz, bu yüzden normal delete kullanıyoruz
            // Tarayıcı izin verirse çalışacak
            removeActiveUser();
        }
    });

    // Visibility API ile sekme değişikliklerini takip et
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            // Sekme gizlendiğinde heartbeat durdur
            if (heartbeatInterval) {
                clearInterval(heartbeatInterval);
                heartbeatInterval = null;
            }
        } else {
            // Sekme tekrar görünür olduğunda heartbeat başlat
            updateActiveUser();
            if (!heartbeatInterval) {
                heartbeatInterval = setInterval(() => {
                    updateActiveUser();
                }, 60000);
            }
        }
    });
}

// Aktif kullanıcı takibini durdur
function stopActiveUserTracking() {
    // Heartbeat interval'ı durdur
    if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
    }

    // Listener'ı kaldır
    if (activeUsersUnsubscribe) {
        activeUsersUnsubscribe();
        activeUsersUnsubscribe = null;
    }

    // Kullanıcı kaydını sil
    removeActiveUser();
}
