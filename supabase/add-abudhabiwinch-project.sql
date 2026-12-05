-- Single-statement SQL to add "ريكفري الإمارات (abudhabiwinch.com)" as a featured project
-- Paste into Vercel Storage -> >_ Query (with Read-only OFF) -> Run

DO $add$
DECLARE
  cat_id uuid;
BEGIN
  SELECT id INTO cat_id FROM public.categories WHERE slug = 'services' LIMIT 1;

  INSERT INTO public.projects (
    title,
    slug,
    short_description,
    description,
    category_id,
    cover_image,
    website_url,
    year,
    website_type,
    technologies,
    keywords,
    is_published,
    is_featured
  ) VALUES (
    'ريكفري الإمارات — سحب وإنقاذ السيارات في أبوظبي والإمارات',
    'abudhabi-winch-recovery-emirates',
    'موقع خدمي ثنائي اللغة (عربي / إنجليزي) لخدمات سحب وإنقاذ السيارات 24/7 في أبوظبي ودبي وكافة الإمارات مع خريطة تغطية تفاعلية وطلب فوري عبر الاتصال وواتساب.',
    E'التحدي:\nتحتاج خدمات الطوارئ وسحب السيارات في أبوظبي والإمارات إلى موقع يفتح خلال أقل من ثانية على شبكة الجوال، ويضع أزرار الاتصال المباشر وواتساب وتحديد الموقع أمام السائق فورًا، مع تصدر قوي في نتائج البحث المحلية لمدن ومناطق الإمارات.\n\nالحل الذي نفذناه:\n- تصميم واجهة عالية التباين (مع وضع ليلي ونهاري) ودعم كامل للعربية والإنجليزية (RTL / LTR).\n- بناء صفحات وبطاقات تغطية تفاعلية لجميع الإمارات السبع مع تركيز خاص على أبوظبي، مصفح، العين، وطريق الشيخ زايد (E11) مع عرض متوسط زمن الوصول (15 دقيقة).\n- دمج خريطة تغطية تفاعلية وزر تحديد أقرب ريكفري، مع أزرار اتصال فوري وواتساب عائمة وثابتة في كل قسم.\n- تهيئة سيو محلي متقدمة (Local SEO) مع قسم أسئلة شائعة وتقييمات خرائط جوجل (4.8/5) ومعرض عمليات ميدانية.\n\nالنتيجة:\nواجهة احترافية سريعة التحميل تحوّل الباحثين في حالات الطوارئ إلى مكالمات ومحادثات واتساب مباشرة على مدار الساعة 24/7.',
    cat_id,
    '/demos/abudhabiwinch.png',
    'https://abudhabiwinch.com',
    2026,
    'موقع خدمات طوارئ (عربي / إنجليزي)',
    ARRAY['React', 'TypeScript', 'Tailwind CSS', 'Local SEO', 'Google Maps']::text[],
    ARRAY['تصميم موقع خدمات في أبوظبي', 'ريكفري الإمارات', 'ونش أبوظبي', 'تصميم مواقع في الإمارات', 'موقع ثنائي اللغة عربي إنجليزي']::text[],
    true,
    true
  )
  ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    short_description = EXCLUDED.short_description,
    description = EXCLUDED.description,
    category_id = EXCLUDED.category_id,
    cover_image = EXCLUDED.cover_image,
    website_url = EXCLUDED.website_url,
    year = EXCLUDED.year,
    website_type = EXCLUDED.website_type,
    technologies = EXCLUDED.technologies,
    keywords = EXCLUDED.keywords,
    is_published = true,
    is_featured = true;
END
$add$;
