// Global değişkenler
let currentUser = null;
let currentPage = 'haberler';
let currentDers = null;
let currentSinif = null;
let currentContentSection = null;

// Sayfa yüklendiğinde çalışacak
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initModals();
    initContentForm();
    initCarousel();
    loadAllContent();
    initCountdowns();
    initAyarlarPanel();

    // Kaydedilmiş temayı uygula
    const savedTheme = localStorage.getItem('theme') || 'light';
    applyTheme(savedTheme);

    // Tema seçiciyi başlat
    initThemeToggle();

    // Aktif kullanıcı takibini başlat
    startActiveUserTracking();
});

// Navigasyon işlevleri
function initNavigation() {
    // Dropdown item'lara ve nav-link'lere tıklayınca sayfa aç
    const pageLinks = document.querySelectorAll('.dropdown-item[data-page], .nav-link[data-page]');
    pageLinks.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            showPage(page);
        });
    });

    // Ders linklerine tıklayınca ders detay sayfası aç
    const dersLinks = document.querySelectorAll('.ders-link');
    dersLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const ders = this.getAttribute('data-ders');
            const dersAdi = this.textContent.trim();
            openDersDetay(ders, dersAdi);
        });
    });

    // Geri dön butonu
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            showPage('haberler'); // Ana sayfaya dön
            currentDers = null;
            currentSinif = null;
        });
    }

    // Sınıf seçim butonları
    const sinifButtons = document.querySelectorAll('.sinif-btn');
    sinifButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // Aktif sınıfı güncelle
            sinifButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            currentSinif = this.getAttribute('data-sinif');

            // Sınıf içeriğini yükle
            if (currentDers) {
                loadDersIcerik(currentDers, currentSinif);
            }
        });
    });
}

// Sayfa göster (animasyonlu)
function showPage(pageName) {
    const allSections = document.querySelectorAll('.page-section');
    const carouselSection = document.getElementById('hero-carousel-section');

    // Carousel'i sadece haberler sayfasında göster
    if (pageName === 'haberler') {
        carouselSection.classList.remove('d-none');
    } else {
        carouselSection.classList.add('d-none');
    }

    // Aktif sayfayı bul ve fade out yap
    allSections.forEach(section => {
        if (!section.classList.contains('d-none')) {
            section.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
                section.classList.add('d-none');
                section.style.animation = '';
            }, 300);
        }
    });

    // Yeni sayfayı fade in ile göster
    setTimeout(() => {
        const newPage = document.getElementById('page-' + pageName);
        if (newPage) {
            newPage.classList.remove('d-none');
            newPage.style.animation = 'fadeIn 0.5s ease';
            currentPage = pageName;

            // İçeriği yükle
            loadPageContent(pageName);
        }
    }, 350);
}

// Ders detay sayfasını aç
function openDersDetay(ders, dersAdi) {
    currentDers = ders;

    // Sosyal Bilgiler sadece 5, 6, 7. sınıflarda var
    const sinifButtons = document.querySelectorAll('.sinif-btn');
    if (ders === 'sosyal') {
        // 8. sınıf butonunu gizle
        sinifButtons.forEach(btn => {
            if (btn.getAttribute('data-sinif') === '8') {
                btn.style.display = 'none';
            } else {
                btn.style.display = 'block';
            }
        });
    } else if (ders === 'inkilap') {
        // İnkılap sadece 8. sınıfta var
        sinifButtons.forEach(btn => {
            if (btn.getAttribute('data-sinif') !== '8') {
                btn.style.display = 'none';
            } else {
                btn.style.display = 'block';
            }
        });
    } else {
        // Diğer dersler için tüm sınıfları göster
        sinifButtons.forEach(btn => {
            btn.style.display = 'block';
        });
    }

    // Başlığı güncelle
    document.getElementById('dersBaslik').innerHTML = `<i class="bi bi-book me-2"></i>${dersAdi}`;

    // Sınıf seçimini sıfırla
    sinifButtons.forEach(btn => btn.classList.remove('active'));
    currentSinif = null;

    // İçeriği temizle
    document.getElementById('icerikler-content').innerHTML = '<p class="text-muted">Lütfen bir sınıf seçiniz.</p>';

    // Ders detay sayfasını göster
    showPage('ders-detay');
}

// Modal işlevleri
function initModals() {
    // Login butonu - Bootstrap modal kullan
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        loginBtn.addEventListener('click', function() {
            const loginModal = new bootstrap.Modal(document.getElementById('loginModal'));
            loginModal.show();
        });
    }

    // + butonlarına event ekle
    initAddButtons();
}

// + butonlarını başlat
function initAddButtons() {
    const addButtons = document.querySelectorAll('.btn-add');

    addButtons.forEach(btn => {
        // Önce eski event'leri kaldır
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
    });

    // Yeni event'leri ekle
    document.querySelectorAll('.btn-add').forEach(btn => {
        btn.addEventListener('click', function() {
            // Hangi sayfadayız?
            const activePage = document.querySelector('.page-section:not(.d-none)');
            if (activePage) {
                currentContentSection = activePage.id.replace('page-', '');
            }

            // Modal'ı aç
            const addModal = new bootstrap.Modal(document.getElementById('addContentModal'));
            addModal.show();
        });
    });
}

// İçerik formu işlevleri
function initContentForm() {
    const contentType = document.getElementById('contentType');
    const imageGroup = document.getElementById('imageGroup');
    const videoGroup = document.getElementById('videoGroup');

    // İçerik türü değiştiğinde formı güncelle
    if (contentType) {
        contentType.addEventListener('change', function() {
            const type = this.value;

            // Tüm grupları gizle
            imageGroup.classList.add('d-none');
            videoGroup.classList.add('d-none');

            // Seçilen türe göre göster
            if (type === 'image' || type === 'mixed') {
                imageGroup.classList.remove('d-none');
            }
            if (type === 'video') {
                videoGroup.classList.remove('d-none');
            }
        });
    }

    // Form submit
    const addContentForm = document.getElementById('addContentForm');
    if (addContentForm) {
        addContentForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            await handleAddContent();
        });
    }
}

// İçerik ekleme işlemi
async function handleAddContent() {
    const contentType = document.getElementById('contentType').value;
    const title = document.getElementById('contentTitle').value;
    const desc = document.getElementById('contentDesc').value;
    const imageFile = document.getElementById('contentImage').files[0];
    const videoLink = document.getElementById('contentVideo').value;

    // Veri objesi oluştur
    const contentData = {
        type: contentType,
        title: title,
        description: desc,
        section: currentContentSection,
        timestamp: new Date().toISOString()
    };

    // Resim varsa yükle
    if (imageFile) {
        const imageUrl = await uploadImage(imageFile);
        if (imageUrl) {
            contentData.imageUrl = imageUrl;
        }
    }

    // Video linki varsa ekle
    if (videoLink) {
        contentData.videoUrl = videoLink;
    }

    // Firebase'e kaydet
    const success = await saveContent(contentData);

    if (success) {
        // Formu temizle ve modal'ı kapat
        document.getElementById('addContentForm').reset();
        const addModal = bootstrap.Modal.getInstance(document.getElementById('addContentModal'));
        if (addModal) {
            addModal.hide();
        }

        // İçeriği yeniden yükle
        if (currentContentSection === 'carousel') {
            loadCarouselSlides();
        } else if (currentContentSection === 'lgs-testler') {
            loadSectionContent('lgs-testler', 'testler-content');
        } else if (currentContentSection === 'lgs-konu') {
            loadSectionContent('lgs-konu', 'konu-content');
        } else {
            loadPageContent(currentPage);
        }
    }
}

// Carousel işlevleri
function initCarousel() {
    // Carousel slaytlarını yükle
    loadCarouselSlides();

    // Carousel "Slayt Ekle" butonuna event ekle
    const addCarouselBtn = document.getElementById('addCarouselBtn');
    if (addCarouselBtn) {
        addCarouselBtn.addEventListener('click', function() {
            currentContentSection = 'carousel';
            const addModal = new bootstrap.Modal(document.getElementById('addContentModal'));
            addModal.show();
        });
    }
}

// Carousel slaytlarını Firebase'den yükle
async function loadCarouselSlides() {
    const carouselContent = document.getElementById('carouselContent');
    const carouselIndicators = document.querySelector('.carousel-indicators');

    // Firebase'den carousel verilerini al
    const slides = await getContents('carousel');

    if (slides.length === 0) {
        // Varsayılan slaytlar zaten HTML'de var
        return;
    }

    // Mevcut içeriği temizle
    carouselContent.innerHTML = '';
    carouselIndicators.innerHTML = '';

    // Slaytları ekle
    slides.forEach((slide, index) => {
        // Carousel item oluştur
        const item = document.createElement('div');
        item.className = `carousel-item ${index === 0 ? 'active' : ''}`;

        if (slide.imageUrl) {
            // Resim varsa resim göster
            item.innerHTML = `
                <img src="${slide.imageUrl}" class="d-block w-100" alt="${slide.title || 'Slayt'}">
                ${slide.title || slide.description ? `
                    <div class="carousel-caption d-md-block">
                        ${slide.title ? `<h5>${slide.title}</h5>` : ''}
                        ${slide.description ? `<p>${slide.description}</p>` : ''}
                    </div>
                ` : ''}
            `;
        } else {
            // Resim yoksa placeholder göster
            item.innerHTML = `
                <div class="carousel-placeholder">
                    <i class="bi bi-image display-1"></i>
                    <h4 class="mt-3">${slide.title || 'Slayt'}</h4>
                    ${slide.description ? `<p>${slide.description}</p>` : ''}
                </div>
            `;
        }

        carouselContent.appendChild(item);

        // Indicator ekle
        const indicator = document.createElement('button');
        indicator.type = 'button';
        indicator.setAttribute('data-bs-target', '#heroCarousel');
        indicator.setAttribute('data-bs-slide-to', index);
        if (index === 0) {
            indicator.className = 'active';
            indicator.setAttribute('aria-current', 'true');
        }
        indicator.setAttribute('aria-label', `Slayt ${index + 1}`);
        carouselIndicators.appendChild(indicator);
    });

    // Carousel'i yeniden başlat
    const carouselElement = document.getElementById('heroCarousel');
    const carousel = new bootstrap.Carousel(carouselElement, {
        interval: 4000,
        ride: 'carousel'
    });
}

// Tüm içerikleri yükle
function loadAllContent() {
    loadPageContent('haberler'); // İlk sayfa
}

// Sayfa içeriğini yükle
function loadPageContent(pageName) {
    switch(pageName) {
        case 'haberler':
            loadSectionContent('haberler', 'haberler-content');
            break;
        case 'sinav-tarihleri':
            loadSectionContent('sinav-tarihleri', 'sinav-tarihleri-content');
            break;
        case 'ogretmenler':
            loadSectionContent('ogretmenler', 'ogretmenler-content');
            break;
        case 'tanitim':
            // Tanitim sayfası statik içerikli, Firebase'den yükleme yapma
            break;
        case 'kurallar':
            loadSectionContent('kurallar', 'kurallar-content');
            break;
        case 'lgs-teknikler':
            // LGS Teknikleri sayfası statik içerikli
            break;
        case 'lgs-testler':
            loadSectionContent('lgs-testler', 'testler-content');
            break;
        case 'lgs-konu':
            loadSectionContent('lgs-konu', 'konu-content');
            break;
        case 'duyurular':
            loadSectionContent('duyurular', 'duyurular-content');
            break;
        case 'idare':
            loadSectionContent('idare', 'idare-content');
            break;
        case 'tatil-gunleri':
            // Geri sayım sayaçları otomatik çalışıyor
            break;
        case 'lgs-sayac':
            // LGS sayacı otomatik çalışıyor
            break;
        // İstiklal Marşı, Gençliğe Hitabe ve Kodlama sayfaları statik
        // içerikli olduğu için yükleme gerekmez
    }
}

// Belirli bir bölümün içeriğini yükle
async function loadSectionContent(sectionKey, elementId) {
    const contentElement = document.getElementById(elementId);
    if (!contentElement) return;

    // Yükleniyor göster
    contentElement.innerHTML = '<div class="text-center py-5"><div class="loading"></div><p class="mt-2">Yükleniyor...</p></div>';

    // Firebase'den veriyi çek
    const contents = await getContents(sectionKey);

    // İçeriği temizle
    contentElement.innerHTML = '';

    if (contents.length === 0) {
        contentElement.innerHTML = `
            <div class="empty-message">
                <i class="bi bi-inbox"></i>
                <p>Henüz içerik eklenmemiş.</p>
            </div>
        `;
        return;
    }

    // İçeriği ekle
    contents.forEach(content => {
        const element = createContentElement(content, elementId);

        // Grid yapılar için col-md-4 ekle
        if (contentElement.classList.contains('row')) {
            const col = document.createElement('div');
            col.className = 'col-md-4';
            col.appendChild(element);
            contentElement.appendChild(col);
        } else {
            contentElement.appendChild(element);
        }
    });
}

// İçerik elementi oluştur
function createContentElement(content, parentId) {
    // Eğer parent 'row' class'ına sahipse, card yapısı kullan
    const parentElement = document.getElementById(parentId);
    const isGrid = parentElement && parentElement.classList.contains('row');
    const isList = parentElement && parentElement.classList.contains('content-list');

    const div = document.createElement('div');

    if (isList) {
        div.className = 'content-list-item';
    } else {
        div.className = 'content-item';
    }

    // İçerik tipine göre HTML oluştur
    let html = '';

    if (content.imageUrl) {
        html += `<img src="${content.imageUrl}" alt="${content.title || 'İçerik'}" class="img-fluid">`;
    }

    if (content.title) {
        html += `<h4>${content.title}</h4>`;
    }

    if (content.description) {
        html += `<p>${content.description}</p>`;
    }

    if (content.videoUrl) {
        html += `<a href="${content.videoUrl}" target="_blank" rel="noopener noreferrer">
            <i class="bi bi-play-circle me-1"></i>Video İzle
        </a>`;
    }

    div.innerHTML = html;
    return div;
}

// Ders içeriğini yükle
async function loadDersIcerik(ders, sinif) {
    const contentElement = document.getElementById('icerikler-content');

    // Yükleniyor göster
    contentElement.innerHTML = '<div class="text-center py-5"><div class="loading"></div><p class="mt-2">Yükleniyor...</p></div>';

    const sectionKey = `ders-${ders}-sinif-${sinif}`;
    const contents = await getContents(sectionKey);

    contentElement.innerHTML = '';

    if (contents.length === 0) {
        contentElement.innerHTML = `
            <div class="col-12">
                <div class="empty-message">
                    <i class="bi bi-inbox"></i>
                    <p>Bu sınıf için henüz içerik eklenmemiş.</p>
                </div>
            </div>
        `;
        return;
    }

    contents.forEach(content => {
        const element = createContentElement(content, 'icerikler-content');
        const col = document.createElement('div');
        col.className = 'col-md-4';
        col.appendChild(element);
        contentElement.appendChild(col);
    });
}

// Kullanıcı durumunu kontrol et
function checkUserAuth(user) {
    currentUser = user;

    const loginBtn = document.getElementById('loginBtn');
    const userInfo = document.getElementById('userInfo');
    const userEmail = document.getElementById('userEmail');
    const addButtons = document.querySelectorAll('.btn-add');

    if (user && user.email === 'm.eymen.gursu@gmail.com') {
        // Admin girişi yaptı
        loginBtn.classList.add('d-none');
        userInfo.classList.remove('d-none');
        userEmail.textContent = user.email;

        // + butonlarını göster (carousel butonu dahil)
        addButtons.forEach(btn => {
            btn.classList.remove('d-none');
        });

        // Carousel butonunu da göster
        const addCarouselBtn = document.getElementById('addCarouselBtn');
        if (addCarouselBtn) {
            addCarouselBtn.classList.remove('d-none');
        }
    } else {
        // Giriş yapılmamış veya yetkisiz kullanıcı
        loginBtn.classList.remove('d-none');
        userInfo.classList.add('d-none');

        // + butonlarını gizle
        addButtons.forEach(btn => {
            btn.classList.add('d-none');
        });

        // Carousel butonunu da gizle
        const addCarouselBtn = document.getElementById('addCarouselBtn');
        if (addCarouselBtn) {
            addCarouselBtn.classList.add('d-none');
        }
    }
}

// Çıkış yap
document.getElementById('logoutBtn')?.addEventListener('click', function() {
    signOutUser();
});

// ========== YENİ ÖZELLİKLER ==========

// Geri Sayım Sayaçları
function initCountdowns() {
    const countdowns = [
        { id: 'somestr-countdown', date: new Date('2026-01-19') },
        { id: 'ara-tatil-countdown', date: new Date('2026-03-16') },
        { id: 'yaz-tatil-countdown', date: new Date('2026-06-21') },
        { id: 'lgs-countdown', date: new Date('2026-06-14') },
        { id: 'lgs-sayac-countdown', date: new Date('2026-06-14') }
    ];

    countdowns.forEach(countdown => {
        updateCountdown(countdown.id, countdown.date);
    });

    // Her saniye güncelle
    setInterval(() => {
        countdowns.forEach(countdown => {
            updateCountdown(countdown.id, countdown.date);
        });
    }, 1000);
}

function updateCountdown(elementId, targetDate) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const now = new Date().getTime();
    const distance = targetDate.getTime() - now;

    if (distance < 0) {
        element.innerHTML = '<p class="text-success">Başladı!</p>';
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    element.innerHTML = `
        <div class="countdown">
            <div class="countdown-item">
                <span class="countdown-value">${days}</span>
                <span class="countdown-label">Gün</span>
            </div>
            <div class="countdown-item">
                <span class="countdown-value">${hours}</span>
                <span class="countdown-label">Saat</span>
            </div>
            <div class="countdown-item">
                <span class="countdown-value">${minutes}</span>
                <span class="countdown-label">Dakika</span>
            </div>
            <div class="countdown-item">
                <span class="countdown-value">${seconds}</span>
                <span class="countdown-label">Saniye</span>
            </div>
        </div>
    `;
}

// Ayarlar Paneli İşlevleri
function initAyarlarPanel() {
    const ayarlarToggle = document.getElementById('ayarlarToggle');
    const ayarlarPanel = document.getElementById('ayarlarPanel');
    const ayarlarOverlay = document.getElementById('ayarlarOverlay');
    const closeAyarlar = document.getElementById('closeAyarlar');

    // Ayarlar butonuna tıklanınca paneli aç
    if (ayarlarToggle) {
        ayarlarToggle.addEventListener('click', function(e) {
            e.preventDefault();
            openAyarlarPanel();
        });
    }

    // Kapat butonuna tıklanınca paneli kapat
    if (closeAyarlar) {
        closeAyarlar.addEventListener('click', function() {
            closeAyarlarPanel();
        });
    }

    // Overlay'e tıklanınca paneli kapat
    if (ayarlarOverlay) {
        ayarlarOverlay.addEventListener('click', function() {
            closeAyarlarPanel();
        });
    }
}

function openAyarlarPanel() {
    const ayarlarPanel = document.getElementById('ayarlarPanel');
    const ayarlarOverlay = document.getElementById('ayarlarOverlay');

    ayarlarPanel.classList.add('active');
    ayarlarOverlay.classList.add('active');
}

function closeAyarlarPanel() {
    const ayarlarPanel = document.getElementById('ayarlarPanel');
    const ayarlarOverlay = document.getElementById('ayarlarOverlay');

    ayarlarPanel.classList.remove('active');
    ayarlarOverlay.classList.remove('active');
}

// Tema Değiştirme (Yeni Dairesel Tasarım)
function initThemeToggle() {
    const themeOptions = document.querySelectorAll('.theme-circle-option');

    if (themeOptions.length === 0) {
        return;
    }

    // Kaydedilmiş temayı yükle
    const savedTheme = localStorage.getItem('theme') || 'light';

    // Aktif temayı işaretle
    themeOptions.forEach(option => {
        const theme = option.getAttribute('data-theme');
        option.classList.remove('active');

        if (theme === savedTheme) {
            option.classList.add('active');
        }

        // Click event ekle
        option.addEventListener('click', function() {
            const selectedTheme = this.getAttribute('data-theme');

            // Temayı uygula
            applyTheme(selectedTheme);

            // Aktif durumu güncelle
            themeOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');

            // LocalStorage'a kaydet
            localStorage.setItem('theme', selectedTheme);

            // Toast mesajı göster
            showToast(`${selectedTheme === 'light' ? 'Açık' : 'Karanlık'} tema aktif edildi`, 'success');
        });
    });
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

// ========== CHAT SİSTEMİ ==========

let chatUser = null;
let chatUnsubscribe = null;

// Chat başlatma
document.addEventListener('DOMContentLoaded', function() {
    initChat();
});

function initChat() {
    const chatToggleBtn = document.getElementById('chatToggleBtn');
    const chatCloseBtn = document.getElementById('chatCloseBtn');
    const chatPanel = document.getElementById('chatPanel');
    const chatSendBtn = document.getElementById('chatSendBtn');
    const chatMessageInput = document.getElementById('chatMessageInput');
    const chatUserForm = document.getElementById('chatUserForm');

    // LocalStorage'dan kullanıcı bilgisini yükle
    const savedUser = localStorage.getItem('chatUser');
    if (savedUser) {
        chatUser = JSON.parse(savedUser);
        updateChatUserInfo();
    }

    // Chat aç/kapat
    chatToggleBtn.addEventListener('click', function() {
        if (!chatUser) {
            showChatUserModal();
        } else {
            chatPanel.classList.add('active');
            chatToggleBtn.style.display = 'none';
            loadChatMessages();
        }
    });

    chatCloseBtn.addEventListener('click', function() {
        chatPanel.classList.remove('active');
        chatToggleBtn.style.display = 'flex';
        if (chatUnsubscribe) {
            chatUnsubscribe();
        }
    });

    // Kullanıcı bilgisi formu
    chatUserForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('chatUserName').value.trim();
        const userClass = document.getElementById('chatUserClass').value;

        if (name && userClass) {
            chatUser = {
                name: name,
                class: userClass,
                id: Date.now().toString()
            };
            localStorage.setItem('chatUser', JSON.stringify(chatUser));

            const modal = bootstrap.Modal.getInstance(document.getElementById('chatUserModal'));
            modal.hide();

            updateChatUserInfo();
            chatPanel.classList.add('active');
            chatToggleBtn.style.display = 'none';
            loadChatMessages();
        }
    });

    // Mesaj gönderme
    chatSendBtn.addEventListener('click', sendChatMessage);
    chatMessageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendChatMessage();
        }
    });
}

function showChatUserModal() {
    const modal = new bootstrap.Modal(document.getElementById('chatUserModal'));
    modal.show();
}

function updateChatUserInfo() {
    if (chatUser) {
        document.getElementById('chatUserInfo').textContent =
            `${chatUser.name} (${chatUser.class}) olarak sohbet ediyorsunuz`;
    }
}

async function sendChatMessage() {
    const input = document.getElementById('chatMessageInput');
    const message = input.value.trim();

    if (!message || !chatUser) return;

    try {
        await db.collection('chat').add({
            message: message,
            userName: chatUser.name,
            userClass: chatUser.class,
            userId: chatUser.id,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });

        input.value = '';
    } catch (error) {
        console.error('Mesaj gönderme hatası:', error);
        showToast('Mesaj gönderilemedi', 'error');
    }
}

function loadChatMessages() {
    const chatMessages = document.getElementById('chatMessages');

    // Önceki listener'ı temizle
    if (chatUnsubscribe) {
        chatUnsubscribe();
    }

    // Gerçek zamanlı mesaj dinleyici
    chatUnsubscribe = db.collection('chat')
        .orderBy('timestamp', 'asc')
        .onSnapshot((snapshot) => {
            chatMessages.innerHTML = '';

            snapshot.forEach((doc) => {
                const data = doc.data();
                const messageEl = createChatMessage(doc.id, data);
                chatMessages.appendChild(messageEl);
            });

            // En sona scroll
            chatMessages.scrollTop = chatMessages.scrollHeight;
        });
}

function createChatMessage(messageId, data) {
    const messageDiv = document.createElement('div');
    const isOwnMessage = chatUser && data.userId === chatUser.id;
    const isAdmin = currentUser && currentUser.email === 'm.eymen.gursu@gmail.com';

    messageDiv.className = `chat-message ${isOwnMessage ? 'own-message' : 'other-message'}`;

    const time = data.timestamp ?
        new Date(data.timestamp.toDate()).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) :
        'Şimdi';

    let deleteButton = '';
    if (isOwnMessage || isAdmin) {
        deleteButton = `
            <div class="message-actions">
                <button class="message-delete-btn" onclick="deleteChatMessage('${messageId}')">
                    <i class="bi bi-trash"></i> Sil
                </button>
            </div>
        `;
    }

    messageDiv.innerHTML = `
        <div class="message-header">
            <span class="message-username">${data.userName}</span>
            <span class="message-class">${data.userClass}</span>
            <span class="message-time">${time}</span>
        </div>
        <div class="message-bubble">
            <div class="message-content">${escapeHtml(data.message)}</div>
            ${deleteButton}
        </div>
    `;

    return messageDiv;
}

async function deleteChatMessage(messageId) {
    if (!confirm('Bu mesajı silmek istediğinizden emin misiniz?')) return;

    try {
        await db.collection('chat').doc(messageId).delete();
        showToast('Mesaj silindi', 'success');
    } catch (error) {
        console.error('Mesaj silme hatası:', error);
        showToast('Mesaj silinemedi', 'error');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Toast mesajı gösterme
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 10px;
        color: white;
        font-weight: 600;
        z-index: 9999;
        animation: slideInRight 0.3s ease;
        background: ${type === 'success' ? 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' :
                     type === 'error' ? 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)' :
                     'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==========================================
// HESAP MAKİNESİ FONKSİYONLARI
// ==========================================

let calculatorState = {
    currentValue: '0',
    previousValue: null,
    operation: null,
    waitingForOperand: false
};

// Ekranı güncelle
function updateCalculatorDisplay() {
    const resultElement = document.getElementById('calcResult');
    const historyElement = document.getElementById('calcHistory');

    if (resultElement) {
        resultElement.textContent = calculatorState.currentValue;
    }

    if (historyElement) {
        if (calculatorState.previousValue !== null && calculatorState.operation) {
            const operatorSymbol = {
                '+': '+',
                '-': '-',
                '*': '×',
                '/': '÷'
            }[calculatorState.operation] || calculatorState.operation;

            historyElement.textContent = `${calculatorState.previousValue} ${operatorSymbol}`;
        } else {
            historyElement.textContent = '';
        }
    }
}

// Sayı girişi
function calculatorNumber(num) {
    if (calculatorState.waitingForOperand) {
        calculatorState.currentValue = String(num);
        calculatorState.waitingForOperand = false;
    } else {
        calculatorState.currentValue = calculatorState.currentValue === '0'
            ? String(num)
            : calculatorState.currentValue + num;
    }
    updateCalculatorDisplay();
}

// Ondalık nokta
function calculatorDecimal() {
    if (calculatorState.waitingForOperand) {
        calculatorState.currentValue = '0.';
        calculatorState.waitingForOperand = false;
    } else if (calculatorState.currentValue.indexOf('.') === -1) {
        calculatorState.currentValue += '.';
    }
    updateCalculatorDisplay();
}

// Temizle
function calculatorClear() {
    calculatorState.currentValue = '0';
    calculatorState.previousValue = null;
    calculatorState.operation = null;
    calculatorState.waitingForOperand = false;
    updateCalculatorDisplay();
}

// Geri sil
function calculatorBackspace() {
    if (calculatorState.currentValue.length > 1) {
        calculatorState.currentValue = calculatorState.currentValue.slice(0, -1);
    } else {
        calculatorState.currentValue = '0';
    }
    updateCalculatorDisplay();
}

// Yüzde
function calculatorPercent() {
    const current = parseFloat(calculatorState.currentValue);
    calculatorState.currentValue = String(current / 100);
    updateCalculatorDisplay();
}

// İşlem seç
function calculatorOperation(nextOperation) {
    const inputValue = parseFloat(calculatorState.currentValue);

    if (calculatorState.previousValue === null) {
        calculatorState.previousValue = inputValue;
    } else if (calculatorState.operation) {
        const result = performCalculation();
        calculatorState.currentValue = String(result);
        calculatorState.previousValue = result;
    }

    calculatorState.waitingForOperand = true;
    calculatorState.operation = nextOperation;
    updateCalculatorDisplay();
}

// Hesaplama yap
function performCalculation() {
    const prev = parseFloat(calculatorState.previousValue);
    const current = parseFloat(calculatorState.currentValue);

    switch (calculatorState.operation) {
        case '+':
            return prev + current;
        case '-':
            return prev - current;
        case '*':
            return prev * current;
        case '/':
            if (current === 0) {
                showToast('Sıfıra bölme hatası!', 'error');
                return 0;
            }
            return prev / current;
        default:
            return current;
    }
}

// Eşittir
function calculatorEquals() {
    if (calculatorState.operation && calculatorState.previousValue !== null) {
        const result = performCalculation();
        calculatorState.currentValue = String(result);
        calculatorState.previousValue = null;
        calculatorState.operation = null;
        calculatorState.waitingForOperand = true;
        updateCalculatorDisplay();
    }
}

// Klavye desteği
document.addEventListener('keydown', function(event) {
    // Sadece hesap makinesi sayfası açıksa çalışsın
    const calcPage = document.getElementById('page-hesap-makinesi');
    if (!calcPage || calcPage.classList.contains('d-none')) {
        return;
    }

    const key = event.key;

    // Sayılar
    if (key >= '0' && key <= '9') {
        event.preventDefault();
        calculatorNumber(key);
    }
    // Operatörler
    else if (key === '+' || key === '-' || key === '*' || key === '/') {
        event.preventDefault();
        calculatorOperation(key);
    }
    // Ondalık nokta
    else if (key === '.' || key === ',') {
        event.preventDefault();
        calculatorDecimal();
    }
    // Enter (Eşittir)
    else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        calculatorEquals();
    }
    // Backspace
    else if (key === 'Backspace') {
        event.preventDefault();
        calculatorBackspace();
    }
    // Escape veya C (Temizle)
    else if (key === 'Escape' || key.toLowerCase() === 'c') {
        event.preventDefault();
        calculatorClear();
    }
    // Yüzde
    else if (key === '%') {
        event.preventDefault();
        calculatorPercent();
    }
});
