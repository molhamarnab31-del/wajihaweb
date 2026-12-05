-- Single-statement PostgreSQL setup block (works directly in Vercel Query Editor)
-- IMPORTANT: Turn OFF the "Read-only" toggle at the top-right before clicking Run!

DO $setup$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE public.app_role AS ENUM ('admin','user');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lead_status') THEN
    CREATE TYPE public.lead_status AS ENUM ('new','contacted','in_progress','completed','closed');
  END IF;

  CREATE OR REPLACE FUNCTION public.update_updated_at_column()
  RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $fn$
  BEGIN
    new.updated_at = now();
    RETURN new;
  END;
  $fn$;

  CREATE TABLE IF NOT EXISTS public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    UNIQUE (user_id, role)
  );
  GRANT SELECT ON public.user_roles TO authenticated;
  GRANT ALL ON public.user_roles TO service_role;
  ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

  CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
  RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $fn$
    SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role)
  $fn$;

  DROP POLICY IF EXISTS "own roles readable" ON public.user_roles;
  CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

  CREATE TABLE IF NOT EXISTS public.admin_profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name text,
    email text,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  GRANT SELECT, INSERT, UPDATE ON public.admin_profiles TO authenticated;
  GRANT ALL ON public.admin_profiles TO service_role;
  ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "admins manage admin profiles" ON public.admin_profiles;
  CREATE POLICY "admins manage admin profiles" ON public.admin_profiles FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

  CREATE OR REPLACE FUNCTION public.admin_exists()
  RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $fn$
    SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE role='admin')
  $fn$;
  GRANT EXECUTE ON FUNCTION public.admin_exists() TO anon, authenticated;

  CREATE OR REPLACE FUNCTION public.claim_first_admin()
  RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $fn$
  DECLARE uid uuid := auth.uid();
  BEGIN
    IF uid IS NULL THEN RAISE EXCEPTION 'not authenticated'; END IF;
    PERFORM pg_advisory_xact_lock(4242);
    IF EXISTS (SELECT 1 FROM public.user_roles WHERE role='admin') THEN RETURN false; END IF;
    INSERT INTO public.user_roles(user_id, role) VALUES (uid,'admin');
    INSERT INTO public.admin_profiles(id, email) SELECT uid, email FROM auth.users WHERE id=uid ON CONFLICT DO NOTHING;
    RETURN true;
  END;
  $fn$;
  REVOKE EXECUTE ON FUNCTION public.claim_first_admin() FROM anon, public;
  GRANT EXECUTE ON FUNCTION public.claim_first_admin() TO authenticated;

  CREATE TABLE IF NOT EXISTS public.categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    slug text NOT NULL UNIQUE,
    description text,
    icon text,
    sort_order int NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  GRANT SELECT ON public.categories TO anon, authenticated;
  GRANT INSERT, UPDATE, DELETE ON public.categories TO authenticated;
  GRANT ALL ON public.categories TO service_role;
  ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "public read active categories" ON public.categories;
  CREATE POLICY "public read active categories" ON public.categories FOR SELECT USING (is_active OR public.has_role(auth.uid(),'admin'));
  DROP POLICY IF EXISTS "admin write categories" ON public.categories;
  CREATE POLICY "admin write categories" ON public.categories FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

  CREATE TABLE IF NOT EXISTS public.projects (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    slug text NOT NULL UNIQUE,
    short_description text,
    description text,
    category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
    cover_image text,
    website_url text,
    year int,
    website_type text,
    technologies text[] NOT NULL DEFAULT '{}',
    keywords text[] NOT NULL DEFAULT '{}',
    is_published boolean NOT NULL DEFAULT false,
    is_featured boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS projects_category_id_idx ON public.projects(category_id);
  GRANT SELECT ON public.projects TO anon, authenticated;
  GRANT INSERT, UPDATE, DELETE ON public.projects TO authenticated;
  GRANT ALL ON public.projects TO service_role;
  ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "public read published" ON public.projects;
  CREATE POLICY "public read published" ON public.projects FOR SELECT USING (is_published OR public.has_role(auth.uid(),'admin'));
  DROP POLICY IF EXISTS "admin write projects" ON public.projects;
  CREATE POLICY "admin write projects" ON public.projects FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
  DROP TRIGGER IF EXISTS projects_updated ON public.projects;
  CREATE TRIGGER projects_updated BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

  CREATE TABLE IF NOT EXISTS public.project_images (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    image_url text NOT NULL,
    sort_order int NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS project_images_project_id_idx ON public.project_images(project_id);
  GRANT SELECT ON public.project_images TO anon, authenticated;
  GRANT INSERT, UPDATE, DELETE ON public.project_images TO authenticated;
  GRANT ALL ON public.project_images TO service_role;
  ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "public read images of published" ON public.project_images;
  CREATE POLICY "public read images of published" ON public.project_images FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.projects p WHERE p.id=project_id AND p.is_published) OR public.has_role(auth.uid(),'admin')
  );
  DROP POLICY IF EXISTS "admin write images" ON public.project_images;
  CREATE POLICY "admin write images" ON public.project_images FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

  CREATE TABLE IF NOT EXISTS public.project_clicks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE INDEX IF NOT EXISTS project_clicks_project_id_idx ON public.project_clicks (project_id);
  CREATE INDEX IF NOT EXISTS project_clicks_created_at_idx ON public.project_clicks (created_at);
  GRANT INSERT ON public.project_clicks TO anon, authenticated;
  GRANT SELECT ON public.project_clicks TO authenticated;
  GRANT ALL ON public.project_clicks TO service_role;
  ALTER TABLE public.project_clicks ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "anyone can log a project click" ON public.project_clicks;
  CREATE POLICY "anyone can log a project click" ON public.project_clicks FOR INSERT TO anon, authenticated WITH CHECK (true);
  DROP POLICY IF EXISTS "admin read project clicks" ON public.project_clicks;
  CREATE POLICY "admin read project clicks" ON public.project_clicks FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

  CREATE TABLE IF NOT EXISTS public.leads (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
    phone text NOT NULL CHECK (char_length(phone) BETWEEN 5 AND 30),
    whatsapp text CHECK (whatsapp IS NULL OR char_length(whatsapp) <= 30),
    website_type text CHECK (website_type IS NULL OR char_length(website_type) <= 100),
    budget text CHECK (budget IS NULL OR char_length(budget) <= 100),
    message text CHECK (message IS NULL OR char_length(message) <= 2000),
    project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL,
    preferred_contact_time text CHECK (preferred_contact_time IS NULL OR char_length(preferred_contact_time) <= 100),
    status lead_status NOT NULL DEFAULT 'new',
    created_at timestamptz NOT NULL DEFAULT now()
  );
  GRANT INSERT ON public.leads TO anon;
  GRANT SELECT, INSERT, UPDATE, DELETE ON public.leads TO authenticated;
  GRANT ALL ON public.leads TO service_role;
  ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "anyone can submit lead" ON public.leads;
  CREATE POLICY "anyone can submit lead" ON public.leads FOR INSERT TO anon, authenticated WITH CHECK (status = 'new');
  DROP POLICY IF EXISTS "admin read leads" ON public.leads;
  CREATE POLICY "admin read leads" ON public.leads FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
  DROP POLICY IF EXISTS "admin update leads" ON public.leads;
  CREATE POLICY "admin update leads" ON public.leads FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
  DROP POLICY IF EXISTS "admin delete leads" ON public.leads;
  CREATE POLICY "admin delete leads" ON public.leads FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

  CREATE TABLE IF NOT EXISTS public.site_settings (
    id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    site_name text NOT NULL DEFAULT 'واجهة',
    tagline text,
    hero_title text,
    hero_subtitle text,
    email text,
    phone text,
    whatsapp text,
    address text,
    seo_description text,
    updated_at timestamptz NOT NULL DEFAULT now()
  );
  GRANT SELECT ON public.site_settings TO anon, authenticated;
  GRANT UPDATE, INSERT ON public.site_settings TO authenticated;
  GRANT ALL ON public.site_settings TO service_role;
  ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "public read settings" ON public.site_settings;
  CREATE POLICY "public read settings" ON public.site_settings FOR SELECT USING (true);
  DROP POLICY IF EXISTS "admin write settings" ON public.site_settings;
  CREATE POLICY "admin write settings" ON public.site_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
  DROP TRIGGER IF EXISTS settings_updated ON public.site_settings;
  CREATE TRIGGER settings_updated BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

  CREATE TABLE IF NOT EXISTS public.site_statistics (
    id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    clients_count int NOT NULL DEFAULT 0,
    years_experience int NOT NULL DEFAULT 0,
    satisfaction_rate int NOT NULL DEFAULT 100,
    projects_count_override int,
    updated_at timestamptz NOT NULL DEFAULT now()
  );
  GRANT SELECT ON public.site_statistics TO anon, authenticated;
  GRANT UPDATE, INSERT ON public.site_statistics TO authenticated;
  GRANT ALL ON public.site_statistics TO service_role;
  ALTER TABLE public.site_statistics ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "public read stats" ON public.site_statistics;
  CREATE POLICY "public read stats" ON public.site_statistics FOR SELECT USING (true);
  DROP POLICY IF EXISTS "admin write stats" ON public.site_statistics;
  CREATE POLICY "admin write stats" ON public.site_statistics FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

  CREATE TABLE IF NOT EXISTS public.social_links (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    platform text NOT NULL,
    url text NOT NULL,
    sort_order int NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  GRANT SELECT ON public.social_links TO anon, authenticated;
  GRANT INSERT, UPDATE, DELETE ON public.social_links TO authenticated;
  GRANT ALL ON public.social_links TO service_role;
  ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "public read social" ON public.social_links;
  CREATE POLICY "public read social" ON public.social_links FOR SELECT USING (true);
  DROP POLICY IF EXISTS "admin write social" ON public.social_links;
  CREATE POLICY "admin write social" ON public.social_links FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

  CREATE TABLE IF NOT EXISTS public.hero_slides (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    image_url text NOT NULL,
    title text,
    link_url text,
    sort_order int NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  GRANT SELECT ON public.hero_slides TO anon, authenticated;
  GRANT INSERT, UPDATE, DELETE ON public.hero_slides TO authenticated;
  GRANT ALL ON public.hero_slides TO service_role;
  ALTER TABLE public.hero_slides ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "public read active slides" ON public.hero_slides;
  CREATE POLICY "public read active slides" ON public.hero_slides FOR SELECT USING (is_active OR public.has_role(auth.uid(),'admin'));
  DROP POLICY IF EXISTS "admin write slides" ON public.hero_slides;
  CREATE POLICY "admin write slides" ON public.hero_slides FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

  CREATE TABLE IF NOT EXISTS public.faqs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    question text NOT NULL,
    answer text NOT NULL,
    sort_order integer NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  GRANT SELECT ON public.faqs TO anon;
  GRANT SELECT, INSERT, UPDATE, DELETE ON public.faqs TO authenticated;
  GRANT ALL ON public.faqs TO service_role;
  ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "public reads active faqs" ON public.faqs;
  CREATE POLICY "public reads active faqs" ON public.faqs FOR SELECT TO anon, authenticated USING (is_active OR public.has_role(auth.uid(),'admin'));
  DROP POLICY IF EXISTS "admins manage faqs" ON public.faqs;
  CREATE POLICY "admins manage faqs" ON public.faqs FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

  CREATE TABLE IF NOT EXISTS public.services (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL UNIQUE,
    icon text NOT NULL DEFAULT 'Sparkles',
    title text NOT NULL,
    category text NOT NULL DEFAULT 'dev',
    short_description text,
    description text,
    features text[] NOT NULL DEFAULT '{}',
    deliverables text[] NOT NULL DEFAULT '{}',
    process_steps jsonb NOT NULL DEFAULT '[{"title": "التعرّف على احتياجك", "desc": "نستمع لفكرتك وأهدافك ونحدد المتطلبات بدقة."}, {"title": "التخطيط وعرض السعر", "desc": "نرسل لك خطة عمل واضحة بالمراحل والتكلفة والمدة."}, {"title": "التنفيذ والمراجعة", "desc": "ننفذ العمل ونشاركك التقدم لتراجع وتطلب التعديلات."}, {"title": "التسليم والدعم", "desc": "نسلّم العمل كاملًا ونبقى معك للدعم بعد التسليم."}]'::jsonb,
    faqs jsonb NOT NULL DEFAULT '[{"q": "كم تستغرق تنفيذ الخدمة؟", "a": "تختلف المدة حسب حجم المشروع ومتطلباته، ونحددها بوضوح في عرض السعر قبل البدء."}, {"q": "هل يمكنني طلب تعديلات؟", "a": "نعم، تشمل الخدمة جولات تعديل متفق عليها لضمان رضاك عن النتيجة."}, {"q": "كيف يتم تحديد السعر؟", "a": "يعتمد السعر على نطاق العمل والمميزات المطلوبة، تواصل معنا لنرسل لك عرضًا مناسبًا."}]'::jsonb,
    technologies text[] NOT NULL DEFAULT '{}',
    whatsapp_message text,
    sort_order integer NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );
  GRANT SELECT ON public.services TO anon;
  GRANT SELECT, INSERT, UPDATE, DELETE ON public.services TO authenticated;
  GRANT ALL ON public.services TO service_role;
  ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
  DROP POLICY IF EXISTS "public reads active services" ON public.services;
  CREATE POLICY "public reads active services" ON public.services FOR SELECT TO anon, authenticated USING (is_active OR public.has_role(auth.uid(), 'admin'::app_role));
  DROP POLICY IF EXISTS "admins manage services" ON public.services;
  CREATE POLICY "admins manage services" ON public.services FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
  DROP TRIGGER IF EXISTS update_services_updated_at ON public.services;
  CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

  INSERT INTO public.site_settings (id, site_name, tagline, hero_title, hero_subtitle, phone, whatsapp, seo_description)
  VALUES (
    1,
    'واجهة',
    'استوديو تصميم وتطوير مواقع — الإمارات والوطن العربي',
    'تصميم وتطوير مواقع ومتاجر إلكترونية في الإمارات والوطن العربي',
    'نصمم ونطوّر مواقع ومتاجر إلكترونية سريعة ومهيأة لتصدر نتائج بحث جوجل في دبي وأبوظبي وكافة الوطن العربي، مع لوحة تحكم ودعم مستمر بعد الإطلاق.',
    '+971563879308',
    '+971563879308',
    'استوديو واجهة لتصميم وتطوير المواقع والمتاجر الإلكترونية في الإمارات (دبي وأبوظبي) والوطن العربي: مواقع سريعة، متوافقة مع الهاتف والسيو، مع لوحة تحكم ودعم بعد الإطلاق.'
  ) ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.site_statistics (id, clients_count, years_experience, satisfaction_rate)
  VALUES (1, 15, 4, 100) ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.categories (name, slug, sort_order) VALUES
  ('متاجر','stores',1),('مطاعم','restaurants',2),('شركات','companies',3),('خدمات','services',4),
  ('عقارات','real-estate',5),('نقل وسياحة','travel',6),('مواقع شخصية','personal',7),('أخرى','other',8)
  ON CONFLICT (slug) DO NOTHING;

  IF NOT EXISTS (SELECT 1 FROM public.faqs) THEN
    INSERT INTO public.faqs (question, answer, sort_order) VALUES
    ('كم يستغرق إنشاء الموقع؟', 'يعتمد ذلك على حجم المشروع؛ المواقع التعريفية تستغرق عادةً من 5 إلى 10 أيام عمل، أما المتاجر والمواقع المخصصة فتحتاج من أسبوعين إلى 4 أسابيع. نحدد معك جدولًا زمنيًا واضحًا قبل البدء.', 1),
    ('هل الموقع متوافق مع الهاتف؟', 'نعم، كل موقع نصممه يعمل بشكل ممتاز على الهاتف والتابلت والكمبيوتر، ونختبره على مختلف الشاشات قبل التسليم.', 2),
    ('هل يمكنني طلب تعديلات؟', 'بالتأكيد. تشمل كل باقة جولات تعديل خلال مرحلة التصميم والتطوير حتى يصبح الموقع كما تريده تمامًا.', 3),
    ('هل توفرون الدومين والاستضافة؟', 'نعم، نساعدك في حجز الدومين المناسب وتجهيز استضافة سريعة وآمنة، أو نربط الموقع بالدومين الذي تملكه بالفعل.', 4),
    ('هل يوجد دعم بعد تسليم الموقع؟', 'نعم، نقدم فترة دعم فني مجانية بعد التسليم لمعالجة أي ملاحظات، مع إمكانية الاشتراك في خطة صيانة مستمرة.', 5),
    ('هل يمكن ربط الموقع بواتساب؟', 'نعم، نضيف زر واتساب مباشر ونماذج تواصل ترسل الطلبات إليك فورًا، ليتمكن عملاؤك من التواصل معك بنقرة واحدة.', 6),
    ('هل يمكن إضافة لوحة تحكم؟', 'نعم، يمكننا إضافة لوحة تحكم سهلة تتيح لك تعديل المحتوى والصور والمنتجات بنفسك دون الحاجة لأي خبرة تقنية.', 7);
  END IF;

  INSERT INTO public.services (slug, icon, title, category, short_description, description, features, deliverables, technologies, whatsapp_message, sort_order) VALUES
  ('ui-ux', 'Palette', 'تصميم واجهات المستخدم UI/UX', 'design', 'تصميم واجهات حديثة وجذابة مع تجربة مستخدم سلسة ومدروسة.', 'ندرس جمهورك وأهدافك ثم نصمم رحلة استخدام واضحة وواجهات أنيقة تزيد الثقة والتحويل، مع نماذج تفاعلية قبل البدء في التطوير.', ARRAY['تصميم متجاوب لجميع الأجهزة','تجربة مستخدم محسّنة','تصميم عصري وجذاب','نماذج تفاعلية']::text[], ARRAY['ملفات التصميم المصدرية','نسخ جاهزة لكل الاستخدامات','جولات تعديل متفق عليها','تسليم منظم وسهل الاستخدام']::text[], ARRAY['Figma','Design Systems','Prototyping']::text[], 'مرحبًا، أريد الاستفسار عن خدمة «تصميم واجهات المستخدم UI/UX».', 1),
  ('web', 'CodeXml', 'تطوير المواقع الإلكترونية', 'dev', 'برمجة مواقع احترافية بأحدث التقنيات والمعايير العالمية.', 'نبني مواقع سريعة وآمنة وقابلة للتوسع بكود نظيف ومنظم، مع اهتمام كامل بالأداء وتجربة المستخدم ومحركات البحث.', ARRAY['React & Next.js','TypeScript','أداء عالي وسريع','كود نظيف ومنظم']::text[], ARRAY['ملفات المشروع كاملة وكود منظم','لوحة تحكم لإدارة المحتوى','نشر وتشغيل على الاستضافة','دليل استخدام مختصر','دعم فني بعد التسليم']::text[], ARRAY['React','Next.js','TypeScript','Tailwind CSS']::text[], 'مرحبًا، أريد الاستفسار عن خدمة «تطوير المواقع الإلكترونية».', 2),
  ('mobile', 'Smartphone', 'تطوير تطبيقات الجوال', 'dev', 'تطبيقات احترافية لأنظمة iOS و Android بأداء عالي وتجربة استخدام سلسة.', 'نطوّر تطبيقات جوال بتجربة أصلية وأداء ممتاز، مرتبطة مع موقعك وأنظمتك لتقديم تجربة موحدة لعملائك.', ARRAY['React Native','تطبيقات أصلية','ربط مع الموقع','تجربة سلسة']::text[], ARRAY['ملفات المشروع كاملة وكود منظم','لوحة تحكم لإدارة المحتوى','نشر وتشغيل على الاستضافة','دليل استخدام مختصر','دعم فني بعد التسليم']::text[], ARRAY['React Native','iOS','Android']::text[], 'مرحبًا، أريد الاستفسار عن خدمة «تطوير تطبيقات الجوال».', 3),
  ('cms', 'LayoutDashboard', 'أنظمة إدارة المحتوى CMS', 'dev', 'لوحات تحكم متقدمة وأنظمة إدارة مخصصة تناسب احتياجات مشروعك.', 'نبني لوحات تحكم مخصصة تمنحك السيطرة الكاملة على المحتوى والمخزون والعملاء مع تقارير واضحة تساعدك على اتخاذ القرار.', ARRAY['لوحات تحكم ذكية','إدارة مخزون','أنظمة CRM','تقارير متقدمة']::text[], ARRAY['ملفات المشروع كاملة وكود منظم','لوحة تحكم لإدارة المحتوى','نشر وتشغيل على الاستضافة','دليل استخدام مختصر','دعم فني بعد التسليم']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «أنظمة إدارة المحتوى CMS».', 4),
  ('ai', 'Bot', 'تكامل الذكاء الاصطناعي AI', 'dev', 'دمج تقنيات الذكاء الاصطناعي في موقعك لتقديم تجربة أكثر ذكاءً وتطورًا.', 'ندمج حلول الذكاء الاصطناعي في منتجك: من المساعدات الذكية إلى توليد المحتوى وتحليل البيانات والتوصيات المخصصة.', ARRAY['روبوتات دردشة ذكية','توليد محتوى AI','تحليل بيانات','توصيات ذكية']::text[], ARRAY['ملفات المشروع كاملة وكود منظم','لوحة تحكم لإدارة المحتوى','نشر وتشغيل على الاستضافة','دليل استخدام مختصر','دعم فني بعد التسليم']::text[], ARRAY['LLMs','APIs','Automation']::text[], 'مرحبًا، أريد الاستفسار عن خدمة «تكامل الذكاء الاصطناعي AI».', 5),
  ('store', 'ShoppingBag', 'متاجر إلكترونية احترافية', 'dev', 'تطوير متاجر إلكترونية متكاملة بجميع الأدوات والميزات التي يحتاجها مشروعك.', 'متاجر متكاملة من عرض المنتجات حتى الدفع والشحن، مع لوحة إدارة سهلة وتقارير مبيعات دقيقة.', ARRAY['بوابات دفع متعددة','إدارة مخزون','تتبع شحنات','تقارير مبيعات']::text[], ARRAY['ملفات المشروع كاملة وكود منظم','لوحة تحكم لإدارة المحتوى','نشر وتشغيل على الاستضافة','دليل استخدام مختصر','دعم فني بعد التسليم']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «متاجر إلكترونية احترافية».', 6),
  ('seo', 'Search', 'تحسين محركات البحث SEO', 'marketing', 'تحسين ظهور موقعك في نتائج البحث وزيادة الزيارات العضوية.', 'نحسّن البنية التقنية والمحتوى والسرعة لرفع ترتيب موقعك وجلب زيارات مستهدفة بشكل مستدام.', ARRAY['تحسين السيو الداخلي','بيانات منظمة','سرعة تحميل ممتازة','تقارير شهرية']::text[], ARRAY['خطة عمل واضحة بالأهداف','تنفيذ وإدارة كاملة','تقارير دورية بالنتائج','توصيات للتحسين المستمر']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «تحسين محركات البحث SEO».', 7),
  ('ads', 'Megaphone', 'إعلانات جوجل Google Ads', 'marketing', 'إنشاء وإدارة حملات إعلانية احترافية على Google للوصول إلى العملاء المحتملين.', 'نخطط وندير حملاتك الإعلانية باستهداف دقيق وتحسين مستمر لتحقيق أفضل عائد على الاستثمار.', ARRAY['استهداف دقيق','تحسين الحملات','تقارير تفصيلية','ROI محسّن']::text[], ARRAY['خطة عمل واضحة بالأهداف','تنفيذ وإدارة كاملة','تقارير دورية بالنتائج','توصيات للتحسين المستمر']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «إعلانات جوجل Google Ads».', 8),
  ('social', 'Users', 'إدارة التواصل الاجتماعي', 'marketing', 'إدارة شاملة لحساباتك على منصات التواصل الاجتماعي وبناء حضور قوي لعلامتك التجارية.', 'نصنع محتوى جذابًا وننشره بانتظام ونتفاعل مع جمهورك لبناء مجتمع حقيقي حول علامتك.', ARRAY['إنشاء محتوى جذاب','جدولة منشورات','تفاعل مع الجمهور','إعلانات مدفوعة']::text[], ARRAY['خطة عمل واضحة بالأهداف','تنفيذ وإدارة كاملة','تقارير دورية بالنتائج','توصيات للتحسين المستمر']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «إدارة التواصل الاجتماعي».', 9),
  ('content', 'FileText', 'كتابة المحتوى التسويقي', 'marketing', 'كتابة محتوى احترافي متوافق مع SEO يجذب العملاء ويحسن ترتيب موقعك.', 'محتوى حصري مكتوب بعناية يخاطب عميلك المثالي ويدعم ظهورك في محركات البحث.', ARRAY['محتوى حصري','متوافق مع SEO','نصوص إعلانية','مقالات مدونة']::text[], ARRAY['خطة عمل واضحة بالأهداف','تنفيذ وإدارة كاملة','تقارير دورية بالنتائج','توصيات للتحسين المستمر']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «كتابة المحتوى التسويقي».', 10),
  ('email', 'Mail', 'التسويق بالبريد الإلكتروني', 'marketing', 'حملات بريد إلكتروني مستهدفة تساعد على تحويل المشتركين إلى عملاء دائمين.', 'نبني قوائمك البريدية ونصمم رسائل جذابة ونؤتمت الحملات مع تتبع دقيق للنتائج.', ARRAY['قوائم بريدية','تصميم رسائل جذابة','أتمتة الحملات','تتبع النتائج']::text[], ARRAY['خطة عمل واضحة بالأهداف','تنفيذ وإدارة كاملة','تقارير دورية بالنتائج','توصيات للتحسين المستمر']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «التسويق بالبريد الإلكتروني».', 11),
  ('cro', 'Gauge', 'تحسين معدل التحويل CRO', 'marketing', 'تحسين صفحات موقعك لزيادة معدل تحويل الزوار إلى عملاء.', 'نحلل سلوك الزوار ونختبر التعديلات لتحويل عدد أكبر منهم إلى عملاء فعليين.', ARRAY['اختبارات A/B','تحليل سلوك المستخدم','تحسين الصفحات','زيادة المبيعات']::text[], ARRAY['خطة عمل واضحة بالأهداف','تنفيذ وإدارة كاملة','تقارير دورية بالنتائج','توصيات للتحسين المستمر']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «تحسين معدل التحويل CRO».', 12),
  ('brand', 'Layers', 'تصميم الهوية البصرية', 'design', 'تصميم هوية بصرية متكاملة تعكس قيم علامتك التجارية وتمنحها حضورًا مميزًا.', 'من الشعار إلى دليل الهوية والقوالب التسويقية، نبني لعلامتك حضورًا بصريًا متناسقًا لا يُنسى.', ARRAY['تصميم شعار احترافي','دليل الهوية البصرية','قوالب تسويقية','تصاميم سوشيال ميديا']::text[], ARRAY['ملفات التصميم المصدرية','نسخ جاهزة لكل الاستخدامات','جولات تعديل متفق عليها','تسليم منظم وسهل الاستخدام']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «تصميم الهوية البصرية».', 13),
  ('photo', 'Camera', 'تصوير منتجات احترافي', 'design', 'تصوير احترافي لمنتجاتك بجودة عالية مناسب للمتاجر الإلكترونية والتسويق الرقمي.', 'صور وفيديوهات قصيرة بجودة استوديو مع تعديل احترافي تجعل منتجاتك تبرز في المتجر وعلى المنصات.', ARRAY['تصوير استوديو','تعديل احترافي','صور للسوشيال ميديا','فيديوهات قصيرة']::text[], ARRAY['ملفات التصميم المصدرية','نسخ جاهزة لكل الاستخدامات','جولات تعديل متفق عليها','تسليم منظم وسهل الاستخدام']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «تصوير منتجات احترافي».', 14),
  ('security', 'ShieldCheck', 'أمن المواقع والحماية', 'support', 'حماية موقعك من الاختراقات والتهديدات الإلكترونية والحفاظ على أمان بياناتك.', 'طبقات حماية متقدمة ومراقبة مستمرة ونسخ احتياطي يومي لتبقى بياناتك وبيانات عملائك في أمان.', ARRAY['جدار ناري WAF','شهادات SSL متقدمة','مراقبة 24/7','نسخ احتياطي يومي']::text[], ARRAY['متابعة ومراقبة مستمرة','تقارير دورية بحالة الموقع','استجابة سريعة للمشكلات','توصيات لتحسين الأمان والأداء']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «أمن المواقع والحماية».', 15),
  ('maintenance', 'Wrench', 'الصيانة والدعم الفني', 'support', 'دعم فني مستمر وصيانة دورية لضمان عمل موقعك بكفاءة واستقرار.', 'نتابع موقعك باستمرار ونطبق التحديثات الأمنية ونحل أي مشكلة بسرعة لتتفرغ لعملك.', ARRAY['دعم فني سريع','تحديثات أمنية','صيانة دورية','ضمان 30 يوم']::text[], ARRAY['متابعة ومراقبة مستمرة','تقارير دورية بحالة الموقع','استجابة سريعة للمشكلات','توصيات لتحسين الأمان والأداء']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «الصيانة والدعم الفني».', 16),
  ('hosting', 'Server', 'استضافة ونشر المواقع', 'support', 'نشر موقعك على منصات استضافة موثوقة مع الاهتمام بالأداء والسرعة.', 'ننشر موقعك على بنية سريعة وموثوقة مع نطاق مخصص وشهادة أمان وشبكة توزيع عالمية.', ARRAY['استضافة سريعة','شهادة SSL مجانية','نطاق مخصص','CDN عالمي']::text[], ARRAY['متابعة ومراقبة مستمرة','تقارير دورية بحالة الموقع','استجابة سريعة للمشكلات','توصيات لتحسين الأمان والأداء']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «استضافة ونشر المواقع».', 17),
  ('analytics', 'ChartLine', 'تحليلات وتقارير الأداء', 'marketing', 'تحليل شامل لأداء موقعك وحملاتك مع تقارير دورية تساعدك على اتخاذ قرارات أفضل.', 'نقيس كل ما يهم ونقدم لك تقارير واضحة مع توصيات عملية لتحسين النتائج.', ARRAY['Google Analytics','تقارير شهرية','تتبع التحويلات','نصائح التحسين']::text[], ARRAY['خطة عمل واضحة بالأهداف','تنفيذ وإدارة كاملة','تقارير دورية بالنتائج','توصيات للتحسين المستمر']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «تحليلات وتقارير الأداء».', 18),
  ('strategy', 'Compass', 'استشارات استراتيجية رقمية', 'marketing', 'استشارات متخصصة لبناء استراتيجية رقمية واضحة تساعد مشروعك على النمو.', 'ندرس السوق والمنافسين ونبني معك خطة نمو رقمية واضحة بخطوات قابلة للتنفيذ.', ARRAY['خطط تسويق شاملة','تحليل المنافسين','دراسة السوق','استراتيجية نمو']::text[], ARRAY['خطة عمل واضحة بالأهداف','تنفيذ وإدارة كاملة','تقارير دورية بالنتائج','توصيات للتحسين المستمر']::text[], '{}'::text[], 'مرحبًا، أريد الاستفسار عن خدمة «استشارات استراتيجية رقمية».', 19)
  ON CONFLICT (slug) DO NOTHING;

  INSERT INTO storage.buckets (id, name, public)
  VALUES ('project-images', 'project-images', true)
  ON CONFLICT (id) DO NOTHING;

  DROP POLICY IF EXISTS "public read project images" ON storage.objects;
  CREATE POLICY "public read project images" ON storage.objects FOR SELECT USING (bucket_id='project-images');
  DROP POLICY IF EXISTS "admin upload project images" ON storage.objects;
  CREATE POLICY "admin upload project images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='project-images' AND public.has_role(auth.uid(),'admin'));
  DROP POLICY IF EXISTS "admin update project images" ON storage.objects;
  CREATE POLICY "admin update project images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id='project-images' AND public.has_role(auth.uid(),'admin'));
  DROP POLICY IF EXISTS "admin delete project images" ON storage.objects;
  CREATE POLICY "admin delete project images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id='project-images' AND public.has_role(auth.uid(),'admin'));
END
$setup$;
