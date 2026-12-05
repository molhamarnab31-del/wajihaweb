-- Single-statement SQL to add 3 Interactive Concept Demo Projects (Real Estate, Luxury Store, Medical Clinic)
-- Paste into Vercel Storage -> >_ Query (with Read-only OFF) -> Run

DO $add$
DECLARE
  cat_real_estate uuid;
  cat_stores uuid;
  cat_services uuid;
BEGIN
  SELECT id INTO cat_real_estate FROM public.categories WHERE slug = 'real-estate' LIMIT 1;
  SELECT id INTO cat_stores FROM public.categories WHERE slug = 'stores' LIMIT 1;
  SELECT id INTO cat_services FROM public.categories WHERE slug = 'services' LIMIT 1;

  -- 1. Dubai Real Estate Concept
  INSERT INTO public.projects (
    title, slug, short_description, description, category_id, cover_image, website_url,
    year, website_type, technologies, keywords, is_published, is_featured
  ) VALUES (
    'أفق العقارية — نموذج موقع عقارات فاخر في دبي وأبوظبي',
    'ofoq-dubai-real-estate-demo',
    'نموذج عرض تفاعلي جاهز للتخصيص لشركات التطوير والوساطة العقارية في دبي وأبوظبي مع فلترة فورية للمناطق وعرض خطط الدفع.',
    E'نموذج عرض تفاعلي جاهز للتخصيص لهوية شركتك العقارية في الإمارات والوطن العربي:\n\nالمميزات المعروضة في المعاينة الحية:\n- واجهة فاخرة بالألوان الداكنة والذهبية تناسب العقارات الفاخرة في دبي مارينا والداون تاون ونخلة جميرا وأبوظبي.\n- فلترة فورية وتفاعلية للوحدات حسب المنطقة والنوع بدون إعادة تحميل.\n- نافذة تفاصيل لكل عقار تعرض خطة الدفع (دفعة أولى / أثناء البناء / عند التسليم) مع زر تحويل مباشر لواتساب المبيعات.\n- تجربة متجاوبة 100% يمكنك اختبارها الآن في وضع الكمبيوتر والهاتف.',
    cat_real_estate,
    '/demos/dubai-real-estate/hero.jpg',
    '/demos/dubai-real-estate/index.html',
    2026,
    'موقع عقارات (نموذج تفاعلي)',
    ARRAY['React', 'TypeScript', 'Tailwind CSS', 'Local SEO']::text[],
    ARRAY['تصميم موقع شركة عقارية في دبي', 'تصميم موقع عقارات الإمارات', 'أفق العقارية']::text[],
    true,
    true
  ) ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    short_description = EXCLUDED.short_description,
    description = EXCLUDED.description,
    cover_image = EXCLUDED.cover_image,
    website_url = EXCLUDED.website_url,
    is_published = true,
    is_featured = true;

  -- 2. Luxury Oud & Perfume E-Commerce Store Concept
  INSERT INTO public.projects (
    title, slug, short_description, description, category_id, cover_image, website_url,
    year, website_type, technologies, keywords, is_published, is_featured
  ) VALUES (
    'دار العود — نموذج متجر عطور إلكتروني فاخر',
    'dar-al-oud-luxury-store-demo',
    'نموذج متجر إلكتروني تفاعلي لبيع العطور ودهن العود في الإمارات والخليج مع سلة مشتريات حية وحساب دفعات Tabby وتجربة شراء سريعة.',
    E'نموذج متجر إلكتروني تفاعلي جاهز للتخصيص لعلامتك التجارية في الإمارات والوطن العربي:\n\nالمميزات المعروضة في المعاينة الحية:\n- تصميم فاخر يبرز فخامة العطور والمنتجات الراقية مع تصنيفات سريعة التبديل.\n- سلة مشتريات تفاعلية حية (إضافة منتجات، تعديل الكميات، وحساب الإجمالي الفوري بالدرهم الإماراتي).\n- عرض تقسيم الدفع إلى 4 دفعات عبر Tabby و Tamara و Apple Pay لرفع معدل إتمام الطلبات.\n- متوافق 100% مع الجوال وسريع التحميل.',
    cat_stores,
    '/demos/oud-store/hero.jpg',
    '/demos/oud-store/index.html',
    2026,
    'متجر إلكتروني (نموذج تفاعلي)',
    ARRAY['React', 'TypeScript', 'E-Commerce', 'Tabby & Apple Pay']::text[],
    ARRAY['تصميم متجر إلكتروني في الإمارات', 'تصميم متجر عطور', 'متجر إلكتروني فاخر']::text[],
    true,
    true
  ) ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    short_description = EXCLUDED.short_description,
    description = EXCLUDED.description,
    cover_image = EXCLUDED.cover_image,
    website_url = EXCLUDED.website_url,
    is_published = true,
    is_featured = true;

  -- 3. Dental & Aesthetics Clinic Booking Concept
  INSERT INTO public.projects (
    title, slug, short_description, description, category_id, cover_image, website_url,
    year, website_type, technologies, keywords, is_published, is_featured
  ) VALUES (
    'عيادة رواء — نموذج موقع عيادة أسنان وتجميل مع حجز مواعيد',
    'riwaa-clinic-booking-demo',
    'نموذج موقع طبي أنيق للعيادات ومراكز الأسنان والتجميل في أبوظبي ودبي مع نظام حجز مواعيد تفاعلي فوري وعرض التخصصات.',
    E'نموذج عرض تفاعلي جاهز للتخصيص للعيادات والمراكز الطبية في الإمارات والوطن العربي:\n\nالمميزات المعروضة في المعاينة الحية:\n- هوية طبية هادئة ومريحة للعين تبني الثقة الفورية لدى المريض.\n- نموذج حجز مواعيد تفاعلي يختار فيه المريض التخصص والفرع والوقت المناسب مع تأكيد فوري.\n- عرض واضح للتخصصات والخدمات الطبية مهيأ للسيو المحلي لجلب المرضى من جوجل.\n- يعمل بسلاسة تامة على الهاتف والكمبيوتر.',
    cat_services,
    '/demos/clinic-booking/hero.jpg',
    '/demos/clinic-booking/index.html',
    2026,
    'موقع عيادة وحجز مواعيد (نموذج تفاعلي)',
    ARRAY['React', 'TypeScript', 'Booking UX', 'Local SEO']::text[],
    ARRAY['تصميم موقع عيادة طبية', 'تصميم موقع مركز تجميل وأسنان', 'حجز مواعيد عيادة الإمارات']::text[],
    true,
    false
  ) ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    short_description = EXCLUDED.short_description,
    description = EXCLUDED.description,
    cover_image = EXCLUDED.cover_image,
    website_url = EXCLUDED.website_url,
    is_published = true,
    is_featured = false;
END
$add$;
