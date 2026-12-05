-- ============================================================================
-- نماذج مواقع الريكفري (سطحات وإنقاذ مركبات) — 7 إمارات
-- شغّل هذا الملف مرة واحدة في: Supabase → SQL Editor → Run
-- آمن للتشغيل أكثر من مرة (ON CONFLICT على العمود slug).
-- الصور والمواقع موجودة داخل المشروع تحت /public/demos/<slug>/
-- ============================================================================

insert into public.projects
  (title, slug, short_description, description, category_id, cover_image, website_url,
   year, website_type, technologies, keywords, is_published, is_featured)
values
(
  'ريكفري دبي — سطحات وإنقاذ مركبات',
  'recovery-dubai',
  'موقع خدمي فاخر لشركة سطحات في دبي، بهوية داكنة وذهبية وتركيز كامل على الاتصال السريع.',
  'نموذج موقع لشركة إنقاذ مركبات تعمل في دبي على مدار الساعة. يبدأ التصميم من وعد واضح — الوصول خلال 20 دقيقة — ثم يعرض الخدمات الست الأساسية، مناطق التغطية التفصيلية، خطوات الطلب، وأسئلة شائعة تُبني على اعتراضات العميل الحقيقية مثل السعر ووقت الوصول. الهوية داكنة بلمسة ذهبية، والخط Readex Pro، مع شريط اتصال ثابت على الهاتف.',
  (select id from public.categories where slug = 'services' limit 1),
  '/demos/recovery-dubai/cover.jpg',
  '/demos/recovery-dubai/index.html',
  2026,
  'موقع خدمي — سطحات وإنقاذ مركبات',
  array['HTML5','CSS3','RTL','Responsive','Google Fonts'],
  array['سطحات دبي','ريكفري دبي','إنقاذ مركبات','سحب سيارات','ونش دبي'],
  true,
  true
),
(
  'أبوظبي ريكفري — إنقاذ على الطرق السريعة',
  'recovery-abu-dhabi',
  'موقع خدمي بتخطيط مركزي وهوية كحلية نحاسية، يغطي أبوظبي والعين والمنطقة الغربية.',
  'نموذج موقع لخدمة إنقاذ مركبات في أبوظبي. يعتمد تخطيطًا مركزيًا يضع الرقم والوعد الأساسي في منتصف الشاشة، ثم شريط أرقام يوضح حجم الأسطول وزمن الوصول. المحتوى يخاطب سكان العاصمة والطرق بين المدن، ويشرح التغطية في العين وغياثي والرويس، مع قسم للأسئلة يغطي التأمين والفاتورة الرسمية وإنقاذ السيارات العالقة في الرمل.',
  (select id from public.categories where slug = 'services' limit 1),
  '/demos/recovery-abu-dhabi/cover.jpg',
  '/demos/recovery-abu-dhabi/index.html',
  2026,
  'موقع خدمي — سطحات وإنقاذ مركبات',
  array['HTML5','CSS3','RTL','Responsive','Google Fonts'],
  array['سطحات أبوظبي','إنقاذ مركبات أبوظبي','سحب سيارات العين','ريكفري أبوظبي'],
  true,
  false
),
(
  'الشارقة ريكفري — تغطية المدينة والمنطقة الشرقية',
  'recovery-sharjah',
  'هوية خضراء رملية وخط Almarai، بتركيز على المعرفة المحلية وتغطية خورفكان وكلباء.',
  'نموذج موقع لشركة سطحات في الشارقة. الهوية خضراء داكنة مع لمسة رملية وخط Almarai، والمحتوى يبني الثقة على معرفة الشوارع والمناطق بدل الوعود العامة. يغطي الموقع الشارقة والمنطقة الشرقية، ويشرح التعامل مع المركبات المتضررة بعد الحوادث، ونقل الدراجات النارية، والدفع بالبطاقة، مع أسئلة شائعة مكتوبة بصيغة العميل لا بصيغة الشركة.',
  (select id from public.categories where slug = 'services' limit 1),
  '/demos/recovery-sharjah/cover.jpg',
  '/demos/recovery-sharjah/index.html',
  2026,
  'موقع خدمي — سطحات وإنقاذ مركبات',
  array['HTML5','CSS3','RTL','Responsive','Google Fonts'],
  array['سطحات الشارقة','إنقاذ مركبات الشارقة','سحب سيارات خورفكان','ريكفري كلباء'],
  true,
  false
),
(
  'عجمان ريكفري — استجابة سريعة',
  'recovery-ajman',
  'هوية عنابية حمراء ونبرة مباشرة، مبنية على أقرب سطحة وأسرع استجابة في عجمان.',
  'نموذج موقع لخدمة سطحات في عجمان. يعتمد هوية عنابية داكنة مع أحمر دافئ وخط Cairo، ويقدّم الوعد الأساسي في السطر الأول: أقرب سطحة إليك. يعرض الموقع الخدمات الست، وقائمة مناطق مفصّلة داخل الإمارة، ويجيب على الأسئلة العملية مثل السحب من المواقف المغلقة والسعر حسب المسافة والعمل في العطلات.',
  (select id from public.categories where slug = 'services' limit 1),
  '/demos/recovery-ajman/cover.jpg',
  '/demos/recovery-ajman/index.html',
  2026,
  'موقع خدمي — سطحات وإنقاذ مركبات',
  array['HTML5','CSS3','RTL','Responsive','Google Fonts'],
  array['سطحات عجمان','إنقاذ مركبات عجمان','سحب سيارات عجمان','ريكفري عجمان'],
  true,
  false
),
(
  'رأس الخيمة ريكفري — إنقاذ الطرق الجبلية',
  'recovery-ras-al-khaimah',
  'هوية زرقاء مخضرّة وخط Rubik، متخصصة في الطرق الجبلية والمناطق الوعرة.',
  'نموذج موقع لشركة إنقاذ مركبات في رأس الخيمة. الهوية زرقاء مخضرّة هادئة وخط Rubik، والرسالة تركّز على التخصص: منحدرات جبل جيس والطرق الوعرة والمناطق البعيدة التي لا تصلها سطحات المدينة. يشرح الموقع إجراءات التثبيت على المنحدرات، واستخراج السيارات العالقة في الرمل، والتغطية حتى شعم والمنيعي.',
  (select id from public.categories where slug = 'services' limit 1),
  '/demos/recovery-ras-al-khaimah/cover.jpg',
  '/demos/recovery-ras-al-khaimah/index.html',
  2026,
  'موقع خدمي — سطحات وإنقاذ مركبات',
  array['HTML5','CSS3','RTL','Responsive','Google Fonts'],
  array['سطحات رأس الخيمة','إنقاذ مركبات جبل جيس','سحب سيارات رأس الخيمة','ريكفري RAK'],
  true,
  false
),
(
  'الفجيرة ريكفري — الساحل الشرقي',
  'recovery-fujairah',
  'هوية بحرية زرقاء وخط IBM Plex Sans Arabic، بتغطية دبا ووادي شيص والساحل الشرقي.',
  'نموذج موقع لخدمة سطحات في الفجيرة. الهوية بحرية داكنة وخط IBM Plex Sans Arabic، والمحتوى مبني حول جغرافية الساحل الشرقي: الطريق إلى دبي، دبا الفجيرة، ووادي شيص. يعرض الموقع الخدمات الأساسية، وقائمة مناطق التغطية، وأسئلة عن النقل بين الإمارات والدفع الإلكتروني.',
  (select id from public.categories where slug = 'services' limit 1),
  '/demos/recovery-fujairah/cover.jpg',
  '/demos/recovery-fujairah/index.html',
  2026,
  'موقع خدمي — سطحات وإنقاذ مركبات',
  array['HTML5','CSS3','RTL','Responsive','Google Fonts'],
  array['سطحات الفجيرة','إنقاذ مركبات الفجيرة','سحب سيارات دبا','ريكفري الساحل الشرقي'],
  true,
  false
),
(
  'أم القيوين ريكفري — خدمة محلية',
  'recovery-umm-al-quwain',
  'هوية فحمية برتقالية وخط Tajawal، بتركيز على القرب وغياب الرسوم المخفية.',
  'نموذج موقع لشركة سطحات في أم القيوين. الهوية فحمية مع برتقالي دافئ وخط Tajawal، والرسالة بسيطة: سطحة قريبة وسعر واضح. يعرض الموقع الخدمات السريعة على الطريق، مناطق الإمارة بما فيها فلج المعلا والسناعية، ويجيب على أسئلة الوصول والنقل إلى الشارقة وعجمان والسياسة السعرية.',
  (select id from public.categories where slug = 'services' limit 1),
  '/demos/recovery-umm-al-quwain/cover.jpg',
  '/demos/recovery-umm-al-quwain/index.html',
  2026,
  'موقع خدمي — سطحات وإنقاذ مركبات',
  array['HTML5','CSS3','RTL','Responsive','Google Fonts'],
  array['سطحات أم القيوين','إنقاذ مركبات أم القيوين','سحب سيارات فلج المعلا','ريكفري UAQ'],
  true,
  false
)
on conflict (slug) do update set
  title = excluded.title,
  short_description = excluded.short_description,
  description = excluded.description,
  category_id = excluded.category_id,
  cover_image = excluded.cover_image,
  website_url = excluded.website_url,
  year = excluded.year,
  website_type = excluded.website_type,
  technologies = excluded.technologies,
  keywords = excluded.keywords,
  is_published = excluded.is_published,
  is_featured = excluded.is_featured,
  updated_at = now();

-- للتحقق بعد التنفيذ:
-- select title, slug, is_featured from public.projects where slug like 'recovery-%' order by slug;
