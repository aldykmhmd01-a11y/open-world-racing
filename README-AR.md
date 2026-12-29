# لعبة سباق العالم المفتوح — نسخة أولية قابلة للبناء

## البناء على GitHub
1. أنشئ مستودعاً جديداً وارفع محتويات هذا المجلد إلى الفرع `main`.
2. افتح تبويب Actions وشغّل `Build Android APK` أو انتظر البناء التلقائي.
3. افتح نتيجة التشغيل الناجح ونزّل Artifact باسم `open-world-racing-debug-apk`.

## الرفع من Termux
بعد وضع ZIP في مجلد Download:
```bash
pkg update -y && pkg install git unzip -y
cd ~
rm -rf open-world-racing
unzip -o /sdcard/Download/open-world-racing.zip
cd open-world-racing
git init
git branch -M main
git add .
git commit -m "Initial open world racing game"
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```
استبدل `USERNAME/REPOSITORY` بعنوان مستودعك. إذا كان المستودع موجوداً بالفعل، استخدم `git remote set-url origin ...`.

## ملاحظات مهمة
- هذه نسخة تأسيسية ثلاثية الأبعاد: مدينة مولّدة، طرق، مبانٍ، سيارة قابلة للقيادة، كاميرا مطاردة وتحكم لمس.
- Three.js يُحمّل من jsDelivr عند تشغيل اللعبة؛ يلزم اتصال إنترنت أول مرة. هذه ليست لعبة AAA ولا تحتوي حالياً على موديلات سيارات/مدينة عالية الدقة أو لعب شبكي.
- APK الناتج Debug للتجربة. لا تنشره كإصدار نهائي قبل إضافة أصول مرخّصة واختبار الأداء والأمان.
