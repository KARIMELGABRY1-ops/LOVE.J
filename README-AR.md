# طريقة الرفع على جيت هب (موقع جيت هب بيقبل أقل من ١٠٠ ملف في المرة، عشان كده اتقسّم لـ ٣ دفعات)

**مهم:** افتح كل مجلد، حدّد كل اللي جواه (index.html / css / js / assets...) واسحبه، **مش المجلد نفسه**. الملفات هتتجمع في نفس الأماكن لوحدها.

1. على جيت هب اعمل Repository جديد (Public)، مثلاً `for-jenny`.
2. اضغط **uploading an existing file** (أو Add file ← Upload files).
3. اسحب كل اللي جوه `upload-1` ← اضغط **Commit changes**.
4. ارجع Add file ← Upload files، واسحب كل اللي جوه `upload-2` ← Commit.
5. نفس الحاجة مع `upload-3`.
6. شوف إن `index.html` ظاهر في أول الريبو (مش جوه مجلد).
7. Settings ← Pages ← Source: **Deploy from a branch** ← Branch: `main` / `(root)` ← Save.
8. بعد دقيقة الرابط هيبقى: `https://اسم-المستخدم.github.io/for-jenny/`

## لو بتستخدم git من الكمبيوتر (أسهل)
ادمج المجلدات التلاتة في مجلد واحد (انسخ محتوى upload-2 و upload-3 جوه upload-1 ووافق على الدمج)، وبعدين:
```
git init
git add .
git commit -m "for jenny"
git branch -M main
git remote add origin https://github.com/USERNAME/for-jenny.git
git push -u origin main
```

## تجربة سريعة
افتح الرابط بـ `?skip` في الآخر عشان تعدّي البوابة والأسئلة: `.../for-jenny/?skip`

## التعديل
النصوص والتواريخ ورقم الواتساب في `js/config.js` (جوه upload-1).
