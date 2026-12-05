-- Single-statement SQL to add "فحص سيارات أبوظبي (abudhabicarinspection.com)" as a featured project
-- Paste into Vercel Storage -> >_ Query (with Read-only OFF) -> Run

DO $add$
DECLARE
  cat_services uuid;
BEGIN
  SELECT id INTO cat_services FROM public.categories WHERE slug = 'services' LIMIT 1;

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
    'فحص سيارات أبوظبي — منصة فحص السيارات قبل الشراء (عربي / إنجليزي)',
    'abu-dhabi-car-inspection',
    'موقع خدمي متكامل وثنائي اللغة (عربي / إنجليزي) لفحص السيارات المستعملة قبل الشراء في أبوظبي والعين ودبي، مع حجز فوري، باقات أسعار واضحة، معرض سيارات، وتهيئة سيو محلي لـ 13 منطقة.',
    E'التحدي:\nيحتاج مشترو السيارات المستعملة والفاخرة في أبوظبي ودبي إلى منصة موثوقة وواضحة تتيح لهم حجز فحص فني متنقل في موقع السيارة خلال دقيقة واحدة، مع تغطية قوية لكلمات البحث المحلية لكل منطقة.\n\nالحل الذي نفذناه:\n- تصميم وتطوير موقع ثنائي اللغة بالكامل (عربي RTL / إنجليزي LTR) مع وضع ليلي ونهاري وتجربة سريعة جدًا على الجوال.\n- عرض 3 باقات فحص واضحة (250 / 350 / 450 درهم) تغطي أكثر من 250 نقطة فحص بـ 8 مراحل وتقرير PDF مصور خلال ساعة واحدة.\n- بناء أداة حجز سريعة في الهيرو (اختيار المنطقة + نوع الفحص ← رسالة واتساب جاهزة) بالإضافة إلى ميزة تحديد أقرب موقع.\n- إنشاء 16 صفحة خدمات مخصصة للسيو المحلي تغطي 13 منطقة رئيسية (مصفح، جزيرة ياس، مدينة خليفة، السعديات، العين، دبي) وفحص السيارات الكهربائية (تسلا) والفاخرة.\n- دمج أقسام إضافية لرفع التحويل: معرض السيارات، نموذج «بيع سيارتك»، المدونة، والأسئلة الشائعة.\n\nالنتيجة:\nمنصة متكاملة تتصدر البحث المحلي في أبوظبي وتحوّل الزوار إلى حجوزات فحص فورية عبر واتساب والاتصال على مدار الساعة 24/7.',
    cat_services,
    '/demos/abudhabicarinspection.png',
    'https://www.abudhabicarinspection.com',
    2026,
    'منصة خدمات وحجز (عربي / إنجليزي)',
    ARRAY['React', 'TypeScript', 'Tailwind CSS', 'Local SEO', 'Bilingual AR/EN']::text[],
    ARRAY['تصميم موقع خدمات في أبوظبي', 'فحص سيارات أبوظبي', 'تصميم مواقع في الإمارات', 'موقع ثنائي اللغة عربي إنجليزي', 'حجز خدمات عبر واتساب']::text[],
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
