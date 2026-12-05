# Portfolio Showcase

أريد بناء موقع Portfolio احترافي لعرض وبيع المواقع الإلكترونية التي أقوم بتصميمها.
الموقع سيكون باللغة العربية ويدعم RTL بشكل كامل.
الفكرة:
أنا مصمم ومطور مواقع، وأريد موقعًا يعرض جميع المواقع التي قمت بتصميمها. الزائر يستطيع مشاهدة المشاريع، فتح تفاصيل كل مشروع، مشاهدة صور المشروع، زيارة الموقع الحقيقي، ثم التواصل معي لشراء موقع أو طلب تصميم موقع مشابه.
أريد الموقع بتصميم أصلي وفخم وحديث، مستوحى من مواقع شركات تصميم وتطوير المواقع الحديثة، ولكن لا تنسخ أي تصميم أو هوية بصرية من أي موقع آخر.
التقنية
استخدم:
React
TypeScript
Tailwind CSS
Supabase
PostgreSQL
Supabase Authentication
Supabase Storage
أريد أن يكون المشروع حقيقيًا وليس مجرد Prototype أو بيانات وهمية.
الهوية البصرية
التصميم:
Premium
Modern
Minimal
احترافي
سريع
Mobile First
RTL
Animations ناعمة
Cards احترافية
صور كبيرة وواضحة
Typography عربية ممتازة
استخدم خط عربي حديث مثل Cairo أو Tajawal.
لا تستخدم ألوانًا كثيرة.
استخدم لونًا رئيسيًا واحدًا للعلامة التجارية مع ألوان محايدة.
الصفحات
أنشئ الصفحات التالية:
/
الصفحة الرئيسية
/projects
جميع المشاريع
/projects/:slug
صفحة تفاصيل المشروع
/services
الخدمات
/contact
التواصل
/login
تسجيل دخول الإدارة
/admin
لوحة التحكم
/admin/projects
إدارة المشاريع
/admin/projects/new
إضافة مشروع
/admin/categories
إدارة التصنيفات
/admin/leads
طلبات العملاء
/admin/settings
إعدادات الموقع
الصفحة الرئيسية
Header:
الشعار في اليمين.
القائمة:
الرئيسية
أعمالي
الخدمات
تواصل معي
زر واضح:
"اطلب موقعك الآن"
Hero:
العنوان:
"نصمم مواقع تجعل مشروعك يبدو احترافيًا"
النص:
"استكشف مجموعة من المواقع التي قمت بتصميمها وتطويرها، واختر التصميم المناسب لمشروعك."
الأزرار:
"شاهد أعمالي"
"اطلب موقعك الآن"
بعدها قسم إحصائيات:
عدد المشاريع
عدد العملاء
سنوات الخبرة
نسبة رضا العملاء
هذه الأرقام يجب أن تأتي من قاعدة البيانات أو إعدادات الموقع، وليست Hard-coded.
قسم المشاريع
عنوان:
"أحدث أعمالي"
اعرض المشاريع في Grid احترافي.
كل مشروع يحتوي:
صورة الغلاف
اسم المشروع
التصنيف
وصف مختصر
زر "عرض المشروع"
زر "زيارة الموقع"
أضف Hover animation خفيف.
التصنيفات
أضف Filters:
الكل
متاجر
مطاعم
شركات
خدمات
عقارات
نقل وسياحة
مواقع شخصية
أخرى
لكن التصنيفات يجب أن تأتي من Database ويتم إدارتها من Admin.
البحث
أضف مربع بحث:
"ابحث عن مشروع..."
البحث يجب أن يعمل على:
اسم المشروع
الوصف
التصنيف
الكلمات المفتاحية.
صفحة تفاصيل المشروع
لكل مشروع صفحة منفصلة.
تحتوي:
صورة Hero كبيرة
اسم المشروع
التصنيف
وصف المشروع
معلومات المشروع:
السنة
نوع الموقع
التقنيات المستخدمة
ثم Gallery للصور.
يجب أن يستطيع الزائر فتح الصور في Lightbox والتنقل بينها.
ثم:
"عن المشروع"
وصف كامل.
ثم زر:
"زيارة الموقع"
يفتح رابط الموقع الحقيقي في تبويب جديد.
ثم زر رئيسي:
"أريد موقعًا مشابهًا"
عند الضغط عليه يفتح نموذج طلب.
نموذج طلب العميل
الحقول:
الاسم
رقم الهاتف
رقم WhatsApp
نوع الموقع المطلوب
الميزانية التقريبية
تفاصيل المشروع
المشروع الذي أعجب العميل
وقت التواصل المفضل
بعد الإرسال:
احفظ الطلب في Supabase.
أظهر رسالة نجاح:
"تم إرسال طلبك بنجاح، سنتواصل معك قريبًا."
قاعدة البيانات
أنشئ Database Schema حقيقي في Supabase.
الجداول الأساسية:
categories
projects
project_images
leads
site_settings
social_links
site_statistics
admin_profiles
العلاقات:
projects.category_id -> categories.id
project_images.project_id -> projects.id
leads.project_id -> projects.id
Projects
يجب أن يحتوي المشروع على:
id
title
slug
short_description
description
category_id
cover_image
website_url
year
technologies
keywords
is_published
is_featured
created_at
updated_at
Project Images
يحتوي:
id
project_id
image_url
sort_order
created_at
Categories
يحتوي:
id
name
slug
description
icon
sort_order
is_active
created_at
Leads
يحتوي:
id
name
phone
whatsapp
website_type
budget
message
project_id
preferred_contact_time
status
created_at
status:
new
contacted
in_progress
completed
closed
Admin Authentication
أنشئ نظام تسجيل دخول للإدارة باستخدام Supabase Auth.
لا تسمح لأي مستخدم عادي بالدخول إلى /admin.
أريد Admin Role حقيقي وليس مجرد إخفاء الصفحة من الواجهة.
استخدم Row Level Security في Supabase لحماية البيانات.
[02/10/2026 12:26 AM] 🐼: لا تضع أي Admin password داخل الكود.
Supabase Storage
أنشئ Storage Bucket مخصص لصور المشاريع.
أريد أن أستطيع من لوحة التحكم:
رفع صورة الغلاف
رفع عدة صور للمشروع
حذف الصور
تغيير صورة الغلاف
ترتيب الصور
استخدم Supabase Storage بدل تخزين الصور داخل قاعدة البيانات.
لوحة التحكم
صمم Admin Dashboard احترافيًا.
Sidebar:
Dashboard
المشاريع
التصنيفات
طلبات العملاء
الإحصائيات
الإعدادات
تسجيل الخروج
Dashboard تعرض:
عدد المشاريع
عدد المشاريع المنشورة
عدد المشاريع المخفية
عدد طلبات العملاء
عدد الطلبات الجديدة
إدارة المشاريع
أريد CRUD كامل:
Create
Read
Update
Delete
إضافة مشروع
تعديل مشروع
حذف مشروع
إخفاء مشروع
نشر مشروع
تمييز مشروع Featured
مهم جدًا
لا تستخدم بيانات Mockup بعد إنشاء قاعدة البيانات.
اربط جميع الواجهات فعليًا بـ Supabase.
عند إضافة مشروع من Admin يجب أن يظهر تلقائيًا في الموقع.
عند تعديل المشروع يجب أن تتحدث الصفحة تلقائيًا.
عند حذف المشروع يجب أن يختفي من الموقع.
الأمان
طبّق RLS على جميع الجداول المناسبة.
المشاريع المنشورة يمكن للزوار قراءتها.
المشاريع غير المنشورة لا تظهر للزوار.
بيانات Leads لا يستطيع قراءتها إلا Admin.
إدارة المشاريع والتصنيفات والإعدادات لا يستطيع تعديلها إلا Admin.
Responsive
اختبر التصميم على:
375px
390px
768px
1024px
1440px
1920px
يجب أن يكون ممتازًا على الهاتف.
SEO
أضف:
SEO title
Meta description
Open Graph
Dynamic metadata لكل مشروع
sitemap
robots.txt
كل مشروع يجب أن يكون له URL نظيف مثل:
/projects/project-name
مهم جدًا
قبل تنفيذ أي شيء، افحص المشروع الحالي والمكونات الموجودة.
إذا لم يكن هناك Backend، اربط Supabase.
لا تنشئ Backend وهميًا.
لا تستخدم LocalStorage بدل قاعدة البيانات.
لا تجعل Admin مجرد صفحة مخفية.
أريد نظامًا حقيقيًا قابلًا للاستخدام في Production.
بعد تنفيذ المرحلة الأولى، اختبر:
تسجيل الدخول
حماية Admin
إنشاء مشروع
تعديل مشروع
حذف مشروع
رفع الصور
عرض المشاريع
صفحة تفاصيل المشروع
إرسال طلب عميل
RLS
ولا تنتقل إلى ميزات إضافية قبل التأكد من أن هذه الوظائف تعمل بشكل صحيح.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://maddad.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5ad8cfb6-d240-4d9d-a5bb-73a7604f219f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
