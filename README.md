# ثبات · Thabat

تطبيق إنتاجية يُنظّم اليوم حول الصلوات الخمس: المواقيت والأذان، والمصحف، والورد والحفظ والمراجعة، والمؤقّت، والمهام، والتقويم، والملاحظات.
من صنع **jake750_** (فرات بوشاعة). الشيفرة معروضة للاطلاع، والاستخدام والتعديل وإعادة النشر وفق [LICENSE.txt](LICENSE.txt): أي تعديل أو نشر يحتاج إذناً كتابياً من المؤلّف.

## التحميل

| الجهاز | الطريقة |
|---|---|
| **ويندوز** | نزّل [Thabat-Setup.exe](https://github.com/jake750/Thabat/releases/latest/download/Thabat-Setup.exe) وافتحه ثم اضغط «ثبّت»: ينزّل آخر إصدار ويضع اختصارًا على سطح المكتب وفي قائمة ابدأ. أول مرة فقط يظهر تحذير «Windows protected your PC»: اضغط «More info» ثم «Run anyway». |
| **ماك** | افتح Terminal والصق: `curl -fsSL https://raw.githubusercontent.com/jake750/Thabat/main/dev/mac/install.sh \| bash` |
| **لينكس** (Fedora و Ubuntu وغيرهما) | افتح Terminal والصق: `curl -fsSL https://raw.githubusercontent.com/jake750/Thabat/main/dev/linux/install.sh \| bash` (يثبّت في ~/Thabat ويضيف ثبات إلى قائمة التطبيقات)، أو في Fedora: `Thabat.rpm` من [آخر إصدار](https://github.com/jake750/Thabat/releases/latest) |
| **أندرويد** | نزّل [Thabat.apk](https://github.com/jake750/Thabat/releases/latest/download/Thabat.apk) وثبّته. |

التحديثات بعد ذلك من داخل التطبيق.

## البنية

- `dev/src.html`: **مصدر الحقيقة**. التطبيق كله ملف HTML واحد، وفيه مواضع تُملأ عند البناء من `dev/placeholders.json`.
- `dev/build.py`: يبني `Thabat/Thabat.html` من المصدر.
- `dev/lib.py`: أداة التعديل `P`. التعديلات تُطبَّق على `src.html` بسكربت بايثون صغير، ولا يُعدَّل الملف المبني يدوياً.
- `dev/modules/`: الوحدات التي دُمجت في المصدر، محفوظة للمرجع.
- `dev/android/`: غلاف أندرويد (Java) وسكربتات بناء APK وAAB.
- `dev/mac/`: ملف التشغيل وملف «اقرأني» لنسخة الماك.
- `dev/linux/`: ملفات التشغيل والتثبيت والمكتبة وملف «اقرأني» لنسخة لينكس، و`topbar/` (الصلاة القادمة في الشريط العلوي لـ GNOME و KDE)، و`rpm/` (حزمة Fedora التي يبنيها `.github/workflows/rpm.yml` مع كل إصدار).
- `dev/mac/thabat-helper.py`: مساعد لينكس والماك (Mawaqit، التحديث، روابط يوتيوب، النقل عبر الشبكة، التشغيل عند الدخول).
- `CLAUDE.md`: دليل المشروع المفصّل (طريقة التعديل، الفحوص، الأخطاء المعروفة).

## البناء

```bash
python dev/build.py
```

ينتج `Thabat/Thabat.html`. لتشغيله كاملاً تحتاج مجلدَي `mushaf/` و`tafsir/` وملفات الأذان: خذها من ملف `Thabat-Windows.zip` في صفحة Releases وضعها بجانب `Thabat.html`.

النسخ الجاهزة (APK وويندوز وماك) تُنشر في صفحة **Releases**، ولا تُرفع إلى الشيفرة.

لتجهيز الإصدار كاملاً (بناء وفحص وحزم ويندوز وماك والـ APK الموقّع): `python dev/release.py` بعد ضبط `THABAT_KS_PASS`، أو `python dev/release.py --no-apk` دون توقيع.

## التوقيع

مفتاح توقيع أندرويد **ليس في المستودع** ولا يُرفع أبداً. السكربتات تقرأ كلمة السر من المتغيّر `THABAT_KS_PASS`.

## طريقة العمل

1. اسحب آخر نسخة: `git pull`
2. أنشئ فرعاً لتعديلك: `git switch -c اسم-التعديل`
3. عدّل `dev/src.html` (عبر `dev/lib.py`)، ثم ابنِ وافحص.
4. ارفع الفرع وافتح Pull Request ليراجعه صاحب المشروع.
