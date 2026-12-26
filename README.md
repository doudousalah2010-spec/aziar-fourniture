# AZIAR FOURNITURE — Dressing Cost DZ PWA v0.8

إصدار مطوّر مباشرة من v0.7 للعمل على المتصفح و **GitHub Pages** دون الحاجة إلى Flutter أو Visual Studio C++.

## ما الجديد في v0.8
- **ترقية Service Worker إلى v0.8** مع الحفاظ على سياسة `Network-first` لصفحات التنقل وتنظيف الكاش القديم تلقائياً.
- **توسعة `cost-engine.js` بإضافة `calculateBoardsNeeded`** لحساب عدد ألواح MDF / Egger (افتراضياً `2800 × 2070 mm` مع مراعاة `kerf` ونسبة الهدر).
- **تصدير CSV جاهز (`window.aziarExportCSV`)** بترميز UTF-8 BOM لفتحه مباشرة في Excel مع الحفاظ على العربية.
- **الحفاظ الكامل على التخزين المحلي** (`localStorage: aziar-v1` و `IndexedDB: aziar-files-v1`).

## طريقة الرفع على GitHub
1. افتح مستودعك `doudousalah2010-spec/aziar-fourniture`.
2. ارفع الملفات التالية إلى **جذر المستودع** (واستبدل الملفات القديمة):
   - `index.html`
   - `cost-engine.js`
   - `sw.js`
   - `manifest.webmanifest`
   - `icon.svg`
   - `README.md`
3. انتظر انتهاء GitHub Pages ثم افتح الرابط واضغط **Ctrl + F5**.
