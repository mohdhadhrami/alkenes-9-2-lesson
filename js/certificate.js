/* ============================================================
   توليد الشهادة الرقمية PDF
   - يستخدم html2canvas لتحويل عنصر #certificate إلى صورة
   - يستخدم jsPDF لتوليد ملف PDF بحجم A4 أفقي
   ============================================================ */

const CertificateModule = (() => {

  function $(id) { return document.getElementById(id); }

  /* ---------- تنسيق التواريخ ---------- */
  function formatGregorian(d = new Date()) {
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }
  function formatHijri(d = new Date()) {
    try {
      return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',
        { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (_) {
      // تقدير تقريبي
      const hYear = Math.floor((d.getFullYear() - 622) * 33 / 32);
      return `${hYear} هـ`;
    }
  }

  /* ---------- توليد رقم تسلسلي ---------- */
  function generateSerial(name, score) {
    const seed = `${name}|${score}|${Date.now()}|alkenes`;
    let h = 5381;
    for (let i = 0; i < seed.length; i++) {
      h = ((h << 5) + h) + seed.charCodeAt(i);
      h |= 0;
    }
    const hex = Math.abs(h).toString(16).toUpperCase().padStart(8, '0');
    return `ALK-9.2-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
  }

  /* ---------- ملء الشهادة بالبيانات ---------- */
  function populate(name, scorePct) {
    if (!$('certificateDoc')) return null;
    const safeName = (name && name.trim()) || 'الطالب/ة';
    const today = new Date();
    const serial = generateSerial(safeName, scorePct);

    $('cert-name').textContent = safeName;
    $('cert-score').textContent = `${scorePct}%`;
    $('cert-date-g').textContent = formatGregorian(today);
    $('cert-date-h').textContent = formatHijri(today);
    $('cert-serial').textContent = serial;

    // QR للتحقق
    const verifyData = `https://alkenes-cert.local/v?s=${encodeURIComponent(serial)}&n=${encodeURIComponent(safeName)}&p=${scorePct}`;
    const qr = $('cert-qr');
    qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(verifyData)}&color=006d77&bgcolor=ffffff`;
    qr.alt = `رمز QR للتحقق من الشهادة رقم ${serial}`;

    return { serial, name: safeName, scorePct };
  }

  /* ---------- تحميل PDF ---------- */
  async function downloadPDF() {
    const cert = $('certificateDoc');
    if (!cert) return;

    if (typeof html2canvas !== 'function' || typeof window.jspdf === 'undefined') {
      alert('مكتبات توليد PDF لم تُحمَّل بعد. حاول مرة أخرى بعد لحظات.');
      return;
    }

    const btn = $('downloadCertBtn');
    const originalText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ جاري التوليد...'; }

    try {
      // وضّح القياسات لجودة أعلى
      const canvas = await html2canvas(cert, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#fffaf0',
        logging: false,
        windowWidth: cert.scrollWidth,
        windowHeight: cert.scrollHeight
      });
      const imgData = canvas.toDataURL('image/png');

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const ratio = canvas.width / canvas.height;
      let imgW = pageW - 10;
      let imgH = imgW / ratio;
      if (imgH > pageH - 10) {
        imgH = pageH - 10;
        imgW = imgH * ratio;
      }
      const x = (pageW - imgW) / 2;
      const y = (pageH - imgH) / 2;
      pdf.addImage(imgData, 'PNG', x, y, imgW, imgH);

      const name = ($('cert-name').textContent || 'student').replace(/\s+/g, '_');
      pdf.save(`certificate_${name}_alkenes.pdf`);

      // شارة "خبير الألكينات"
      try { localStorage.setItem('alkenes_cert_downloaded', '1'); } catch (_) {}
      window.dispatchEvent(new CustomEvent('badge:earned', { detail: 'expert' }));
    } catch (e) {
      console.error('فشل توليد الشهادة', e);
      alert('تعذّر توليد الشهادة. ' + (e.message || ''));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = originalText; }
    }
  }

  /* ---------- الطباعة ---------- */
  function printCert() {
    window.print();
  }

  /* ---------- Init ---------- */
  function init() {
    if (!$('certificateDoc')) return;

    // اربط الأزرار
    const dl = $('downloadCertBtn');
    if (dl) dl.addEventListener('click', downloadPDF);
    const pr = $('printCertBtn');
    if (pr) pr.addEventListener('click', printCert);

    // اعرض شهادة سابقة إن وُجدت
    refresh();

    // حدّث عند انتهاء الاختبار
    window.addEventListener('quiz:done', refresh);
    window.addEventListener('cert:show', () => {
      refresh();
      if (window.SlidesModule) {
        window.SlidesModule.goToId('certificate');
      } else {
        const sec = document.getElementById('certificate');
        if (sec) sec.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  function refresh() {
    const result = JSON.parse(localStorage.getItem('alkenes_quiz_result') || 'null');
    const name = localStorage.getItem('alkenes_student_name') || '';

    if (result && result.passed) {
      populate(name, result.pct);
      const dl = $('downloadCertBtn');
      const pr = $('printCertBtn');
      if (dl) dl.disabled = false;
      if (pr) pr.disabled = false;
    } else {
      // عرض شهادة "قفل" بدون بيانات
      $('cert-name').textContent = '— اجتز التقييم 80% فأكثر —';
      $('cert-score').textContent = '—%';
      $('cert-date-g').textContent = '—';
      $('cert-date-h').textContent = '—';
      $('cert-serial').textContent = '—';
      const qr = $('cert-qr');
      qr.removeAttribute('src');
      qr.alt = 'لم تُصدَر الشهادة بعد';
      const dl = $('downloadCertBtn');
      const pr = $('printCertBtn');
      if (dl) dl.disabled = true;
      if (pr) pr.disabled = true;
    }
  }

  return { init, refresh, downloadPDF, printCert, populate };
})();

document.addEventListener('DOMContentLoaded', CertificateModule.init);
window.CertificateModule = CertificateModule;
