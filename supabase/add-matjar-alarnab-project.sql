-- Single-statement SQL to add "متجر الأرنب (matjar-alarnab.vercel.app)" as a featured store project
-- Paste into Vercel Storage -> >_ Query (with Read-only OFF) -> Run

DO $add$
DECLARE
  cat_stores uuid;
BEGIN
  SELECT id INTO cat_stores FROM public.categories WHERE slug = 'stores' LIMIT 1;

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
    'متجر الأرنب — متجر إلكتروني ذكي مع بوت واتساب آلي للطلبات ولوحة تحكم',
    'matjar-alarnab-smart-grocery-store',
    'متجر إلكتروني متكامل (PWA) مربوط ببوت واتساب ذكي يرد على الزبائن تلقائيًا، يأخذ طلباتهم، ويحوّلها مباشرة إلى لوحة التحكم، مع مساعد AI داخل المتجر ومحوّل عملات فوري.',
    E'التحدي:\nتحتاج المتاجر والمشاريع المحلية إلى استقبال الطلبات بسرعة فائقة دون ضياع رسائل الزبائن على واتساب أو الحاجة لإدخال الطلبات يدويًا.\n\nالحل الذي نفذناه:\n- بناء متجر إلكتروني بتجربة تطبيق جوال أصلية (Mobile-First PWA) مع تصوير منتجات متناسق وتبديل فوري بين التوصيل والاستلام.\n- ربط المتجر ببوت واتساب ذكي (WhatsApp Bot) يرد على استفسارات الزبائن تلقائيًا على مدار الساعة، يستلم تفاصيل طلباتهم، ويحوّلها فورًا إلى لوحة التحكم لإدارتها وتجهيزها.\n- دمج مساعد ذكاء اصطناعي داخل المتجر («اطلب بالمحادثة») يبني سلة العميل عبر الدردشة.\n- محوّل عملات حي يحوّل الأسعار والسلة لحظيًا، مع تحديد موقع التوصيل عبر خرائط جوجل ونظام تتبع طلبات.\n\nالنتيجة:\nمنظومة بيع متكاملة تجمع بين المتجر الإلكتروني وبوت واتساب ولوحة تحكم واحدة — تختصر وقت التجهيز وتمنع فقدان أي طلب على مدار الساعة 24/7.',
    cat_stores,
    '/demos/matjar-alarnab.png',
    'https://matjar-alarnab.vercel.app',
    2026,
    'متجر إلكتروني + بوت واتساب AI',
    ARRAY['React', 'TypeScript', 'WhatsApp Bot', 'Gemini AI', 'PWA']::text[],
    ARRAY['تصميم متجر إلكتروني ذكي', 'بوت واتساب للطلبات', 'أتمتة طلبات واتساب', 'ربط واتساب بلوحة التحكم', 'متجر إلكتروني مع ذكاء اصطناعي']::text[],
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
