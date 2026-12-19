document.addEventListener('DOMContentLoaded', () => {
  // ===== Fade-in halaman =====
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.4s ease';
  requestAnimationFrame(() => {
    document.body.style.opacity = '1';
  });

  // ===== Dark / Light mode =====
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
    if (themeToggle) themeToggle.textContent = '☀️';
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('light-mode');
      const isLight = document.body.classList.contains('light-mode');
      themeToggle.textContent = isLight ? '☀️' : '🌙';
      localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });
  }

  // ===== FAQ accordion =====
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        faqItems.forEach(other => {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  // ===== Galeri lightbox =====
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lbIcon = document.getElementById('lightbox-icon');
    const lbJudul = document.getElementById('lightbox-judul');
    const lbDesc = document.getElementById('lightbox-desc');
    const lbClose = lightbox.querySelector('.lightbox-close');

    document.querySelectorAll('.galeri-item').forEach(item => {
      item.addEventListener('click', () => {
        const thumb = item.querySelector('.galeri-thumb');
        lbIcon.textContent = thumb.textContent.trim();
        lbIcon.style.background = thumb.style.background;
        lbJudul.textContent = item.dataset.judul;
        lbDesc.textContent = item.dataset.desc;
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
      });
    });

    const tutupLightbox = () => {
      lightbox.hidden = true;
      document.body.style.overflow = '';
    };

    lbClose.addEventListener('click', tutupLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) tutupLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') tutupLightbox();
    });
  }

  // ===== Sistem komentar (localStorage) =====
  const komentarSection = document.querySelector('.komentar-section');
  if (komentarSection) {
    const artikelId = komentarSection.dataset.artikel;
    const storageKey = 'komentar_' + artikelId;
    const form = komentarSection.querySelector('.komentar-form');
    const list = komentarSection.querySelector('.komentar-list');

    const escapeHTML = (str) => {
      const div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    };

    const renderKomentar = () => {
      const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (data.length === 0) {
        list.innerHTML = '<p class="komentar-kosong">Belum ada komentar. Jadi yang pertama!</p>';
        return;
      }
      list.innerHTML = data.map((k, i) => `
        <div class="komentar-item">
          <div class="komentar-header">
            <strong>${escapeHTML(k.nama)}</strong>
            <span class="komentar-waktu">${k.waktu}</span>
          </div>
          <p>${escapeHTML(k.isi)}</p>
          <button class="komentar-hapus" data-index="${i}">Hapus</button>
        </div>
      `).join('');

      list.querySelectorAll('.komentar-hapus').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.index);
          const current = JSON.parse(localStorage.getItem(storageKey) || '[]');
          current.splice(idx, 1);
          localStorage.setItem(storageKey, JSON.stringify(current));
          renderKomentar();
        });
      });
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nama = form.querySelector('.komentar-nama').value.trim();
      const isi = form.querySelector('.komentar-isi').value.trim();
      if (!nama || !isi) return;

      const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
      data.push({
        nama,
        isi,
        waktu: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
      });
      localStorage.setItem(storageKey, JSON.stringify(data));
      form.reset();
      renderKomentar();
    });

    renderKomentar();
  }

  // ===== Blog search =====
  const blogSearch = document.getElementById('blog-search');
  const blogList = document.getElementById('blog-list');
  const blogEmpty = document.getElementById('blog-empty');

  if (blogSearch && blogList) {
    const cards = Array.from(blogList.querySelectorAll('.proyek-card'));

    blogSearch.addEventListener('input', () => {
      const q = blogSearch.value.trim().toLowerCase();
      let tampil = 0;

      cards.forEach(card => {
        const judul = (card.dataset.judul || '').toLowerCase();
        const tag = (card.dataset.tag || '').toLowerCase();
        const cocok = judul.includes(q) || tag.includes(q);
        card.style.display = cocok ? '' : 'none';
        if (cocok) tampil++;
      });

      if (blogEmpty) blogEmpty.hidden = tampil !== 0;
    });
  }

  // ===== Scroll reveal =====
  const revealTargets = document.querySelectorAll('section, .layanan-card, .proyek-card, .harga-card, .galeri-item');
  revealTargets.forEach(el => el.classList.add('reveal'));

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    revealTargets.forEach(el => observer.observe(el));
  } else {
    revealTargets.forEach(el => el.classList.add('visible'));
  }

  // ===== WhatsApp Popup =====
  const waPopup = document.getElementById('wa-popup');
  if (waPopup) {
    const waClose = waPopup.querySelector('.wa-popup-close');
    const waSkip = waPopup.querySelector('.wa-popup-skip');
    const KEY = 'wa_popup_closed';
    const COOLDOWN_MS = 3 * 24 * 60 * 60 * 1000; // 3 hari

    const lastClosed = parseInt(localStorage.getItem(KEY) || '0', 10);
    const now = Date.now();

    if (now - lastClosed > COOLDOWN_MS) {
      setTimeout(() => {
        waPopup.hidden = false;
        document.body.style.overflow = 'hidden';
      }, 1200);
    }

    const tutupWaPopup = () => {
      waPopup.hidden = true;
      document.body.style.overflow = '';
      localStorage.setItem(KEY, Date.now().toString());
    };

    waClose.addEventListener('click', tutupWaPopup);
    waSkip.addEventListener('click', tutupWaPopup);
    waPopup.addEventListener('click', (e) => {
      if (e.target === waPopup) tutupWaPopup();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !waPopup.hidden) tutupWaPopup();
    });
  }
});