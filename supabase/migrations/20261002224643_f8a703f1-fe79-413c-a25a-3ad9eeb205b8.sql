create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.faqs to anon;
grant select, insert, update, delete on public.faqs to authenticated;
grant all on public.faqs to service_role;
alter table public.faqs enable row level security;
create policy "public reads active faqs" on public.faqs for select to anon, authenticated using (is_active or public.has_role(auth.uid(),'admin'));
create policy "admins manage faqs" on public.faqs for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
insert into public.faqs (question, answer, sort_order) values
('كم يستغرق إنشاء الموقع؟', 'يعتمد ذلك على حجم المشروع؛ المواقع التعريفية تستغرق عادةً من 5 إلى 10 أيام عمل، أما المتاجر والمواقع المخصصة فتحتاج من أسبوعين إلى 4 أسابيع. نحدد معك جدولًا زمنيًا واضحًا قبل البدء.', 1),
('هل الموقع متوافق مع الهاتف؟', 'نعم، كل موقع نصممه يعمل بشكل ممتاز على الهاتف والتابلت والكمبيوتر، ونختبره على مختلف الشاشات قبل التسليم.', 2),
('هل يمكنني طلب تعديلات؟', 'بالتأكيد. تشمل كل باقة جولات تعديل خلال مرحلة التصميم والتطوير حتى يصبح الموقع كما تريده تمامًا.', 3),
('هل توفرون الدومين والاستضافة؟', 'نعم، نساعدك في حجز الدومين المناسب وتجهيز استضافة سريعة وآمنة، أو نربط الموقع بالدومين الذي تملكه بالفعل.', 4),
('هل يوجد دعم بعد تسليم الموقع؟', 'نعم، نقدم فترة دعم فني مجانية بعد التسليم لمعالجة أي ملاحظات، مع إمكانية الاشتراك في خطة صيانة مستمرة.', 5),
('هل يمكن ربط الموقع بواتساب؟', 'نعم، نضيف زر واتساب مباشر ونماذج تواصل ترسل الطلبات إليك فورًا، ليتمكن عملاؤك من التواصل معك بنقرة واحدة.', 6),
('هل يمكن إضافة لوحة تحكم؟', 'نعم، يمكننا إضافة لوحة تحكم سهلة تتيح لك تعديل المحتوى والصور والمنتجات بنفسك دون الحاجة لأي خبرة تقنية.', 7);