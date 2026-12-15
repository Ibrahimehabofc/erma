
CREATE TABLE public.levels (
  level int PRIMARY KEY CHECK (level BETWEEN 1 AND 21),
  name text NOT NULL,
  icon text NOT NULL,
  charisma_required bigint NOT NULL DEFAULT 0 CHECK (charisma_required >= 0)
);
CREATE TABLE public.gifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  emoji text NOT NULL DEFAULT '🎁',
  price bigint NOT NULL CHECK (price >= 1),
  category text NOT NULL DEFAULT 'misc',
  sort int NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.store_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('frame','avatar','decoration','title','rare','premium')),
  name text NOT NULL,
  icon text NOT NULL DEFAULT '✨',
  style text NOT NULL DEFAULT '',
  price bigint NOT NULL DEFAULT 0 CHECK (price >= 0),
  sale_price bigint CHECK (sale_price >= 0),
  daily_offer boolean NOT NULL DEFAULT false,
  limited boolean NOT NULL DEFAULT false,
  stock int CHECK (stock >= 0),
  active boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL CHECK (char_length(username) BETWEEN 3 AND 24),
  avatar_url text,
  coins bigint NOT NULL DEFAULT 0 CHECK (coins >= 0),
  charisma bigint NOT NULL DEFAULT 0 CHECK (charisma >= 0),
  level int NOT NULL DEFAULT 1 CHECK (level BETWEEN 1 AND 21),
  frame_id uuid REFERENCES public.store_items(id) ON DELETE SET NULL,
  title_id uuid REFERENCES public.store_items(id) ON DELETE SET NULL,
  avatar_item_id uuid REFERENCES public.store_items(id) ON DELETE SET NULL,
  decoration_id uuid REFERENCES public.store_items(id) ON DELETE SET NULL,
  banned_permanent boolean NOT NULL DEFAULT false,
  banned_until timestamptz,
  muted_until timestamptz,
  last_seen timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX profiles_username_lower_idx ON public.profiles (lower(username));
CREATE TABLE public.inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES public.store_items(id) ON DELETE CASCADE,
  source text NOT NULL DEFAULT 'store',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_id)
);
CREATE INDEX inventory_item_idx ON public.inventory (item_id);
CREATE TABLE public.gift_sends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  gift_id uuid REFERENCES public.gifts(id) ON DELETE SET NULL,
  gift_name text NOT NULL,
  gift_emoji text NOT NULL,
  unit_price bigint NOT NULL,
  quantity int NOT NULL CHECK (quantity >= 1),
  total bigint NOT NULL,
  charisma bigint NOT NULL,
  sender_name text NOT NULL,
  recipient_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX gift_sends_recipient_idx ON public.gift_sends (recipient_id, created_at DESC);
CREATE INDEX gift_sends_sender_idx ON public.gift_sends (sender_id, created_at DESC);
CREATE INDEX gift_sends_gift_idx ON public.gift_sends (gift_id);
CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind text NOT NULL,
  amount bigint NOT NULL DEFAULT 0,
  charisma_delta bigint NOT NULL DEFAULT 0,
  balance_after bigint NOT NULL,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX transactions_user_idx ON public.transactions (user_id, created_at DESC);
CREATE INDEX transactions_created_idx ON public.transactions (created_at DESC);
CREATE TABLE public.daily_rewards (
  day int PRIMARY KEY CHECK (day BETWEEN 1 AND 7),
  coins bigint NOT NULL CHECK (coins >= 0),
  item_id uuid REFERENCES public.store_items(id) ON DELETE SET NULL
);
CREATE INDEX daily_rewards_item_idx ON public.daily_rewards (item_id);
CREATE TABLE public.daily_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  claim_date date NOT NULL,
  day_number int NOT NULL,
  coins bigint NOT NULL,
  item_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, claim_date)
);
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL DEFAULT '',
  image_url text,
  read_at timestamptz,
  hidden_for_sender boolean NOT NULL DEFAULT false,
  hidden_for_recipient boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX messages_recipient_idx ON public.messages (recipient_id, created_at DESC);
CREATE INDEX messages_sender_idx ON public.messages (sender_id, created_at DESC);
CREATE TABLE public.blocks (
  blocker_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id)
);
CREATE INDEX blocks_blocked_idx ON public.blocks (blocked_id);
CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  reported_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (char_length(reason) BETWEEN 1 AND 1000),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','resolved')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reports_reporter_idx ON public.reports (reporter_id);
CREATE INDEX reports_reported_idx ON public.reports (reported_id);

GRANT SELECT ON public.levels, public.gifts, public.store_items, public.daily_rewards TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.gifts, public.store_items TO authenticated;
GRANT UPDATE ON public.levels, public.daily_rewards TO authenticated;
GRANT SELECT ON public.profiles, public.inventory, public.gift_sends, public.transactions, public.daily_claims, public.messages TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.blocks TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.reports TO authenticated;
GRANT ALL ON public.levels, public.gifts, public.store_items, public.daily_rewards, public.profiles, public.inventory, public.gift_sends, public.transactions, public.daily_claims, public.messages, public.blocks, public.reports TO service_role;

ALTER TABLE public.levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_sends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read" ON public.levels FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "owner update" ON public.levels FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner)) WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "public read" ON public.daily_rewards FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "owner update" ON public.daily_rewards FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner)) WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "public read" ON public.gifts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "owner insert" ON public.gifts FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "owner update" ON public.gifts FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner)) WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "owner delete" ON public.gifts FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "public read" ON public.store_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "owner insert" ON public.store_items FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "owner update" ON public.store_items FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner)) WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "owner delete" ON public.store_items FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "members read" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "own or owner read" ON public.inventory FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "parties or owner read" ON public.gift_sends FOR SELECT TO authenticated USING (sender_id = (SELECT auth.uid()) OR recipient_id = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "own or owner read" ON public.transactions FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "own or owner read" ON public.daily_claims FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = (SELECT auth.uid()) AND r.is_owner));
CREATE POLICY "parties read" ON public.messages FOR SELECT TO authenticated USING ((sender_id = (SELECT auth.uid()) AND NOT hidden_for_sender) OR (recipient_id = (SELECT auth.uid()) AND NOT hidden_for_recipient));
CREATE POLICY "own read" ON public.blocks FOR SELECT TO authenticated USING (blocker_id = (SELECT auth.uid()));
CREATE POLICY "own insert" ON public.blocks FOR INSERT TO authenticated WITH CHECK (blocker_id = (SELECT auth.uid()) AND blocked_id <> (SELECT auth.uid()));
CREATE POLICY "own delete" ON public.blocks FOR DELETE TO authenticated USING (blocker_id = (SELECT auth.uid()));
CREATE POLICY "reporter or admin read" ON public.reports FOR SELECT TO authenticated USING (reporter_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
CREATE POLICY "member insert" ON public.reports FOR INSERT TO authenticated WITH CHECK (reporter_id = (SELECT auth.uid()) AND status = 'open');
CREATE POLICY "admin update" ON public.reports FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

INSERT INTO public.levels (level, name, icon, charisma_required) VALUES
(1,'نجمة 1','⭐',0),
(2,'نجمة 2','⭐⭐',100),
(3,'نجمة 3','⭐⭐⭐',300),
(4,'ماسة 4','💎',800),
(5,'ماسة 5','💎',2000),
(6,'ماسة 6','💎',5000),
(7,'تاج 7','👑',10000),
(8,'تاج 8','👑',20000),
(9,'تاج 9','👑',40000),
(10,'تاج 10','👑',80000),
(11,'تاج 11','👑',150000),
(12,'تاج 12','👑',300000),
(13,'تاج 13','👑',600000),
(14,'تاج 14','👑',1200000),
(15,'تاج 15','👑',2500000),
(16,'تاج 16','👑',5000000),
(17,'تاج 17','👑',10000000),
(18,'تاج 18','👑',20000000),
(19,'تاج 19','👑',40000000),
(20,'تاج 20','👑',80000000),
(21,'تاج 21','👑',150000000);
INSERT INTO public.gifts (name, emoji, price, category, sort) VALUES
('وردة حمراء','🌹',1,'flowers',1),
('توليب','🌷',2,'flowers',2),
('زهرة الكرز','🌸',3,'flowers',3),
('غصن أخضر','🌿',4,'flowers',4),
('كركديه','🌺',5,'flowers',5),
('دوار الشمس','🌻',8,'flowers',6),
('أقحوان','🌼',10,'flowers',7),
('خزامى','🪻',12,'flowers',8),
('وردة الوداع','🥀',15,'flowers',9),
('باقة ورد','💐',20,'flowers',10),
('برسيم الحظ','🍀',25,'flowers',11),
('لوتس','🪷',30,'flowers',12),
('قلب','❤️',1,'misc',13),
('حلوى','🍭',2,'misc',14),
('بالون','🎈',3,'misc',15),
('رسالة حب','💌',5,'misc',16),
('قهوة','☕',6,'misc',17),
('شريط','🎀',7,'misc',18),
('قبلة','💋',9,'misc',19),
('شوكولاتة','🍫',10,'misc',20),
('نغمة','🎵',11,'misc',21),
('كب كيك','🧁',14,'misc',22),
('قطعة كيك','🍰',18,'misc',23),
('نجمة','⭐',35,'misc',24),
('كعكة','🎂',40,'misc',25),
('دبدوب','🧸',50,'misc',26),
('صندوق هدية','🎁',60,'misc',27),
('حمامة سلام','🕊️',70,'misc',28),
('هلال','🌙',80,'misc',29),
('عصا سحرية','🪄',90,'misc',30),
('دراجة','🚲',100,'cars',31),
('سكوتر','🛵',150,'cars',32),
('تاكسي','🚕',300,'cars',33),
('جرار','🚜',350,'cars',34),
('دراجة نارية','🏍️',400,'cars',35),
('سيارة','🚗',500,'cars',36),
('دفع رباعي','🚙',800,'cars',37),
('سيارة شرطة','🚓',1000,'cars',38),
('شاحنة فاخرة','🛻',1200,'cars',39),
('حافلة VIP','🚐',1500,'cars',40),
('سيارة سباق','🏎️',2000,'cars',41),
('سيارة فارهة','🚘',3000,'cars',42),
('بيت','🏠',2500,'palaces',43),
('نافورة','⛲',4000,'palaces',44),
('فيلا','🏡',5000,'palaces',45),
('برج','🗼',15000,'palaces',46),
('قلعة','🏰',20000,'palaces',47),
('قصر شرقي','🏯',30000,'palaces',48),
('ملعب','🏟️',40000,'palaces',49),
('قصر القبة الذهبية','🕌',50000,'palaces',50),
('قصر الحكم','🏛️',75000,'palaces',51),
('جزيرة خاصة','🏝️',100000,'palaces',52),
('مدينة كاملة','🏙️',150000,'palaces',53),
('عملة ذهبية','🪙',200,'diamonds',54),
('ميدالية ذهبية','🥇',900,'diamonds',55),
('ماسة','💎',1000,'diamonds',56),
('حقيبة فاخرة','👜',1600,'diamonds',57),
('عقد لؤلؤ','📿',1800,'diamonds',58),
('كرة بلورية','🔮',2200,'diamonds',59),
('كيس ذهب','💰',2800,'diamonds',60),
('خاتم ألماس','💍',3500,'diamonds',61),
('كأس ذهبي','🏆',4500,'diamonds',62),
('ماسة زرقاء','💠',6000,'diamonds',63),
('ساعة فاخرة','⌚',7000,'diamonds',64),
('قبعة النبلاء','🎩',600,'crowns',65),
('خوذة القائد','🪖',700,'crowns',66),
('سيفان','⚔️',3200,'crowns',67),
('درع ملكي','🛡️',5500,'crowns',68),
('شعار ملكي','⚜️',8000,'crowns',69),
('مفتاح المملكة','🗝️',9000,'crowns',70),
('تاج','👑',10000,'crowns',71),
('تاج الأمير','🤴',12000,'crowns',72),
('تاج الأميرة','👸',12000,'crowns',73),
('رمح الملوك','🔱',18000,'crowns',74),
('تاج الملك','🫅',25000,'crowns',75),
('طائرة ورقية','🪁',16,'planes',76),
('مظلة','🪂',250,'planes',77),
('رحلة VIP','🛫',4200,'planes',78),
('مروحية','🚁',6500,'planes',79),
('طائرة','✈️',8000,'planes',80),
('طائرة خاصة','🛩️',16000,'planes',81),
('صاروخ','🚀',35000,'planes',82),
('قمر صناعي','🛰️',45000,'planes',83),
('طبق طائر','🛸',60000,'planes',84),
('زورق','🛶',120,'ships',85),
('قارب تجديف','🚣',180,'ships',86),
('مرساة','⚓',450,'ships',87),
('قارب شراعي','⛵',1400,'ships',88),
('قارب سريع','🚤',2600,'ships',89),
('حورية البحر','🧜',13000,'ships',90),
('يخت','🛥️',22000,'ships',91),
('سفينة','🚢',28000,'ships',92),
('سفينة سياحية','🛳️',55000,'ships',93),
('طاووس','🦚',38000,'legendary',94),
('نمر','🐅',48000,'legendary',95),
('بركان','🌋',65000,'legendary',96),
('نسر ERMA','🦅',70000,'legendary',97),
('أسد الملوك','🦁',85000,'legendary',98),
('يونيكورن','🦄',90000,'legendary',99),
('مذنب','☄️',95000,'legendary',100),
('شعلة الخلود','🔥',110000,'legendary',101),
('تنين','🐉',120000,'legendary',102),
('تنين ذهبي','🐲',140000,'legendary',103),
('كوكب','🪐',160000,'legendary',104),
('مجرة','🌌',180000,'legendary',105),
('نجم ERMA الأسطوري','🌟',200000,'legendary',106),
('شمعة','🕯️',22,'seasonal',107),
('ندفة ثلج','❄️',45,'seasonal',108),
('احتفال','🎉',130,'seasonal',109),
('مصباح','🪔',160,'seasonal',110),
('كرة الاحتفال','🎊',220,'seasonal',111),
('قرع','🎃',280,'seasonal',112),
('رجل الثلج','⛄',320,'seasonal',113),
('قوس قزح','🌈',380,'seasonal',114),
('فانوس رمضان','🏮',550,'seasonal',115),
('شرارة','🎇',650,'seasonal',116),
('شجرة العيد','🎄',750,'seasonal',117),
('ألعاب نارية','🎆',1300,'seasonal',118);
INSERT INTO public.store_items (id, kind, name, icon, style, price, sale_price, daily_offer, limited, stock, active, sort) VALUES
('00000000-0000-4000-8000-000000000007','frame','إطار المواظبة','🏅','streak',0,NULL,false,false,NULL,false,1),
(gen_random_uuid(),'frame','إطار ذهبي','🟡','gold',500,NULL,false,false,NULL,true,2),
(gen_random_uuid(),'frame','إطار بنفسجي','🟣','purple',800,600,true,false,NULL,true,3),
(gen_random_uuid(),'frame','إطار زمردي','🟢','emerald',1500,NULL,false,false,NULL,true,4),
(gen_random_uuid(),'frame','إطار ياقوتي','🔴','ruby',3000,NULL,false,false,NULL,true,5),
(gen_random_uuid(),'frame','إطار الجليد','🔵','ice',5000,NULL,false,false,NULL,true,6),
(gen_random_uuid(),'frame','إطار اللهب','🔥','fire',10000,NULL,false,false,NULL,true,7),
(gen_random_uuid(),'frame','إطار قوس قزح','🌈','rainbow',25000,NULL,false,true,100,true,8),
(gen_random_uuid(),'avatar','صورة الأسد','🦁','',2000,NULL,false,false,NULL,true,9),
(gen_random_uuid(),'avatar','صورة النسر','🦅','',2000,1500,true,false,NULL,true,10),
(gen_random_uuid(),'avatar','صورة الذئب','🐺','',2500,NULL,false,false,NULL,true,11),
(gen_random_uuid(),'avatar','صورة الثعلب','🦊','',1500,NULL,false,false,NULL,true,12),
(gen_random_uuid(),'avatar','صورة الباندا','🐼','',1200,NULL,false,false,NULL,true,13),
(gen_random_uuid(),'avatar','صورة الأمير','🤴','',6000,NULL,false,false,NULL,true,14),
(gen_random_uuid(),'avatar','صورة الأميرة','👸','',6000,NULL,false,false,NULL,true,15),
(gen_random_uuid(),'avatar','صورة النينجا','🥷','',4000,NULL,false,false,NULL,true,16),
(gen_random_uuid(),'decoration','زخرفة البريق','✨','',400,NULL,false,false,NULL,true,17),
(gen_random_uuid(),'decoration','زخرفة اللهب','🔥','',900,NULL,false,false,NULL,true,18),
(gen_random_uuid(),'decoration','زخرفة البرق','⚡','',900,700,true,false,NULL,true,19),
(gen_random_uuid(),'decoration','زخرفة الوردة','🌹','',600,NULL,false,false,NULL,true,20),
(gen_random_uuid(),'decoration','زخرفة النجوم','💫','',1200,NULL,false,false,NULL,true,21),
(gen_random_uuid(),'decoration','زخرفة الفراشة','🦋','',1800,NULL,false,false,NULL,true,22),
(gen_random_uuid(),'title','المواطن','🏷️','',300,NULL,false,false,NULL,true,23),
(gen_random_uuid(),'title','التاجر','🏷️','',1000,NULL,false,false,NULL,true,24),
(gen_random_uuid(),'title','الفارس','🏷️','',5000,NULL,false,false,NULL,true,25),
(gen_random_uuid(),'title','النبيل','🏷️','',20000,NULL,false,false,NULL,true,26),
(gen_random_uuid(),'title','الأمير','🏷️','',100000,NULL,false,false,NULL,true,27),
(gen_random_uuid(),'title','الأسطورة','🏷️','',500000,NULL,false,true,50,true,28),
(gen_random_uuid(),'rare','مخطوطة قديمة','📜','',15000,NULL,false,false,NULL,true,29),
(gen_random_uuid(),'rare','جرة أثرية','🏺','',30000,NULL,false,false,NULL,true,30),
(gen_random_uuid(),'rare','تمثال نادر','🗿','',50000,NULL,false,true,25,true,31),
(gen_random_uuid(),'premium','حقيبة VIP','💼','',40000,NULL,false,false,NULL,true,32),
(gen_random_uuid(),'premium','وسام ERMA','🎖️','',80000,NULL,false,false,NULL,true,33);
INSERT INTO public.daily_rewards (day, coins, item_id) VALUES
(1,15,NULL),(2,20,NULL),(3,25,NULL),(4,30,NULL),(5,35,NULL),(6,40,NULL),(7,50,'00000000-0000-4000-8000-000000000007');

-- existing accounts keep everything and get a member profile; the owner starts with 7 trillion coins
INSERT INTO public.profiles (id, username)
SELECT u.id, left(split_part(coalesce(u.email, 'member'), '@', 1), 14) || '_' || substr(replace(u.id::text, '-', ''), 1, 5)
FROM auth.users u ON CONFLICT DO NOTHING;
UPDATE public.profiles SET coins = 7000000000000 WHERE id IN (SELECT user_id FROM public.user_roles WHERE is_owner);
INSERT INTO public.transactions (user_id, kind, amount, balance_after, note)
SELECT id, 'initial', coins, coins, 'الرصيد الابتدائي للمالك' FROM public.profiles WHERE coins > 0;

CREATE FUNCTION public.level_for(_charisma bigint) RETURNS int LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT coalesce(max(level), 1) FROM public.levels WHERE charisma_required <= _charisma
$$;

CREATE FUNCTION public.handle_new_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _base text; _name text;
BEGIN
  _base := nullif(trim(coalesce(NEW.raw_user_meta_data->>'username', '')), '');
  IF _base IS NULL THEN _base := split_part(coalesce(NEW.email, 'member'), '@', 1); END IF;
  _name := left(_base, 24);
  IF char_length(_name) < 3 OR EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = lower(_name)) THEN
    _name := left(_base, 14) || '_' || substr(replace(NEW.id::text, '-', ''), 1, 5);
  END IF;
  INSERT INTO public.profiles (id, username) VALUES (NEW.id, _name) ON CONFLICT DO NOTHING;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW; -- never block a signup; ensure_profile() repairs it on first visit
END $$;
CREATE TRIGGER on_auth_user_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_profile();

CREATE FUNCTION public.ensure_profile() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'NOT_SIGNED_IN'; END IF;
  INSERT INTO public.profiles (id, username)
  VALUES (auth.uid(), 'member_' || substr(replace(auth.uid()::text, '-', ''), 1, 8)) ON CONFLICT DO NOTHING;
END $$;

CREATE FUNCTION public._require_member() RETURNS public.profiles LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.profiles;
BEGIN
  SELECT * INTO p FROM public.profiles WHERE id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_SIGNED_IN'; END IF;
  IF p.banned_permanent OR (p.banned_until IS NOT NULL AND p.banned_until > now()) THEN RAISE EXCEPTION 'BANNED'; END IF;
  RETURN p;
END $$;

CREATE FUNCTION public._require_owner() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND is_owner) THEN
    RAISE EXCEPTION 'FORBIDDEN';
  END IF;
END $$;

CREATE FUNCTION public.heartbeat() RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.profiles SET last_seen = now() WHERE id = auth.uid()
$$;

CREATE FUNCTION public.update_my_profile(_username text, _avatar_url text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me public.profiles; _n text := trim(coalesce(_username, ''));
BEGIN
  me := public._require_member();
  IF char_length(_n) < 3 OR char_length(_n) > 24 THEN RAISE EXCEPTION 'BAD_USERNAME'; END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = lower(_n) AND id <> me.id) THEN RAISE EXCEPTION 'USERNAME_TAKEN'; END IF;
  UPDATE public.profiles SET username = _n,
    avatar_url = CASE WHEN _avatar_url IS NULL THEN avatar_url WHEN _avatar_url = '' THEN NULL ELSE _avatar_url END
  WHERE id = me.id;
END $$;

CREATE FUNCTION public.send_gift(_gift_id uuid, _recipient uuid, _quantity int) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me public.profiles; r public.profiles; g public.gifts; _total bigint; _ch bigint; _lvl int; _coins bigint;
BEGIN
  IF _quantity IS NULL OR _quantity < 1 OR _quantity > 100000 THEN RAISE EXCEPTION 'BAD_QUANTITY'; END IF;
  PERFORM 1 FROM public.profiles WHERE id IN (auth.uid(), _recipient) ORDER BY id FOR UPDATE;
  me := public._require_member();
  SELECT * INTO r FROM public.profiles WHERE id = _recipient;
  IF NOT FOUND THEN RAISE EXCEPTION 'RECIPIENT_NOT_FOUND'; END IF;
  SELECT * INTO g FROM public.gifts WHERE id = _gift_id AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'GIFT_NOT_FOUND'; END IF;
  _total := g.price * _quantity;
  IF me.coins < _total THEN RAISE EXCEPTION 'INSUFFICIENT'; END IF;
  _ch := _total / 5; -- every 5 gold coins = 1 charisma
  UPDATE public.profiles SET coins = coins - _total WHERE id = me.id RETURNING coins INTO _coins;
  UPDATE public.profiles SET charisma = charisma + _ch, level = greatest(level, public.level_for(charisma + _ch))
    WHERE id = r.id RETURNING level INTO _lvl;
  INSERT INTO public.gift_sends (sender_id, recipient_id, gift_id, gift_name, gift_emoji, unit_price, quantity, total, charisma, sender_name, recipient_name)
    VALUES (me.id, r.id, g.id, g.name, g.emoji, g.price, _quantity, _total, _ch, me.username, r.username);
  INSERT INTO public.transactions (user_id, kind, amount, balance_after, note)
    VALUES (me.id, 'gift_sent', -_total, _coins, g.emoji || ' ' || g.name || ' ×' || _quantity || ' ← ' || r.username);
  INSERT INTO public.transactions (user_id, kind, amount, charisma_delta, balance_after, note)
    SELECT r.id, 'gift_received', 0, _ch, p.coins, g.emoji || ' ' || g.name || ' ×' || _quantity || ' من ' || me.username
    FROM public.profiles p WHERE p.id = r.id;
  RETURN jsonb_build_object('total', _total, 'charisma', _ch, 'coins', _coins, 'recipient_level', _lvl, 'leveled_up', _lvl > r.level);
END $$;

CREATE FUNCTION public.buy_item(_item_id uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me public.profiles; it public.store_items; _price bigint; _coins bigint;
BEGIN
  me := public._require_member();
  SELECT * INTO it FROM public.store_items WHERE id = _item_id AND active FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ITEM_NOT_FOUND'; END IF;
  IF EXISTS (SELECT 1 FROM public.inventory WHERE user_id = me.id AND item_id = it.id) THEN RAISE EXCEPTION 'ALREADY_OWNED'; END IF;
  IF it.stock IS NOT NULL AND it.stock < 1 THEN RAISE EXCEPTION 'SOLD_OUT'; END IF;
  _price := CASE WHEN it.daily_offer AND it.sale_price IS NOT NULL THEN it.sale_price ELSE it.price END;
  IF me.coins < _price THEN RAISE EXCEPTION 'INSUFFICIENT'; END IF;
  UPDATE public.profiles SET coins = coins - _price WHERE id = me.id RETURNING coins INTO _coins;
  UPDATE public.store_items SET stock = stock - 1 WHERE id = it.id AND stock IS NOT NULL;
  INSERT INTO public.inventory (user_id, item_id, source) VALUES (me.id, it.id, 'store');
  INSERT INTO public.transactions (user_id, kind, amount, balance_after, note) VALUES (me.id, 'purchase', -_price, _coins, it.icon || ' ' || it.name);
  RETURN jsonb_build_object('price', _price, 'coins', _coins);
END $$;

CREATE FUNCTION public.equip_item(_item_id uuid, _on boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me public.profiles; it public.store_items; _v uuid;
BEGIN
  me := public._require_member();
  SELECT s.* INTO it FROM public.store_items s JOIN public.inventory i ON i.item_id = s.id WHERE s.id = _item_id AND i.user_id = me.id;
  IF NOT FOUND THEN RAISE EXCEPTION 'NOT_OWNED'; END IF;
  _v := CASE WHEN _on THEN it.id ELSE NULL END;
  IF it.kind = 'frame' THEN UPDATE public.profiles SET frame_id = _v WHERE id = me.id;
  ELSIF it.kind = 'title' THEN UPDATE public.profiles SET title_id = _v WHERE id = me.id;
  ELSIF it.kind = 'avatar' THEN UPDATE public.profiles SET avatar_item_id = _v WHERE id = me.id;
  ELSIF it.kind = 'decoration' THEN UPDATE public.profiles SET decoration_id = _v WHERE id = me.id;
  ELSE RAISE EXCEPTION 'NOT_EQUIPPABLE'; END IF;
END $$;

CREATE FUNCTION public.daily_status() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE _today date := (now() AT TIME ZONE 'Africa/Cairo')::date; l public.daily_claims;
BEGIN
  SELECT * INTO l FROM public.daily_claims WHERE user_id = auth.uid() ORDER BY claim_date DESC LIMIT 1;
  IF NOT FOUND OR l.claim_date < _today - 1 THEN RETURN jsonb_build_object('claimed_today', false, 'next_day', 1, 'last_day', 0); END IF;
  IF l.claim_date = _today THEN RETURN jsonb_build_object('claimed_today', true, 'next_day', l.day_number % 7 + 1, 'last_day', l.day_number); END IF;
  RETURN jsonb_build_object('claimed_today', false, 'next_day', l.day_number % 7 + 1, 'last_day', l.day_number);
END $$;

CREATE FUNCTION public.claim_daily_reward() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me public.profiles; _today date := (now() AT TIME ZONE 'Africa/Cairo')::date; l public.daily_claims; _day int; rw public.daily_rewards; _coins bigint; _item text;
BEGIN
  me := public._require_member(); -- row lock: two tabs cannot both claim
  SELECT * INTO l FROM public.daily_claims WHERE user_id = me.id ORDER BY claim_date DESC LIMIT 1;
  IF FOUND AND l.claim_date >= _today THEN RAISE EXCEPTION 'ALREADY_CLAIMED'; END IF;
  _day := CASE WHEN FOUND AND l.claim_date = _today - 1 THEN l.day_number % 7 + 1 ELSE 1 END;
  SELECT * INTO rw FROM public.daily_rewards WHERE day = _day;
  UPDATE public.profiles SET coins = coins + rw.coins WHERE id = me.id RETURNING coins INTO _coins;
  IF rw.item_id IS NOT NULL THEN
    SELECT name INTO _item FROM public.store_items WHERE id = rw.item_id;
    INSERT INTO public.inventory (user_id, item_id, source) VALUES (me.id, rw.item_id, 'daily') ON CONFLICT DO NOTHING;
  END IF;
  INSERT INTO public.daily_claims (user_id, claim_date, day_number, coins, item_name) VALUES (me.id, _today, _day, rw.coins, _item);
  INSERT INTO public.transactions (user_id, kind, amount, balance_after, note) VALUES (me.id, 'daily_reward', rw.coins, _coins, 'مكافأة اليوم ' || _day);
  RETURN jsonb_build_object('day', _day, 'coins', rw.coins, 'item', _item, 'balance', _coins);
END $$;

CREATE FUNCTION public.send_message(_recipient uuid, _body text, _image_url text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE me public.profiles; _b text := trim(coalesce(_body, '')); _id uuid;
BEGIN
  me := public._require_member();
  IF me.muted_until IS NOT NULL AND me.muted_until > now() THEN RAISE EXCEPTION 'MUTED'; END IF;
  IF _recipient = me.id OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = _recipient) THEN RAISE EXCEPTION 'RECIPIENT_NOT_FOUND'; END IF;
  IF EXISTS (SELECT 1 FROM public.blocks WHERE blocker_id = _recipient AND blocked_id = me.id) THEN RAISE EXCEPTION 'BLOCKED'; END IF;
  IF EXISTS (SELECT 1 FROM public.blocks WHERE blocker_id = me.id AND blocked_id = _recipient) THEN RAISE EXCEPTION 'YOU_BLOCKED'; END IF;
  IF _image_url IS NOT NULL AND _image_url !~ '^https://' THEN RAISE EXCEPTION 'BAD_MESSAGE'; END IF;
  IF (_b = '' AND _image_url IS NULL) OR char_length(_b) > 2000 THEN RAISE EXCEPTION 'BAD_MESSAGE'; END IF;
  INSERT INTO public.messages (sender_id, recipient_id, body, image_url) VALUES (me.id, _recipient, _b, _image_url) RETURNING id INTO _id;
  RETURN _id;
END $$;

CREATE FUNCTION public.mark_read(_other uuid) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.messages SET read_at = now() WHERE recipient_id = auth.uid() AND sender_id = _other AND read_at IS NULL
$$;

CREATE FUNCTION public.delete_conversation(_other uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.messages SET hidden_for_sender = true WHERE sender_id = auth.uid() AND recipient_id = _other;
  UPDATE public.messages SET hidden_for_recipient = true, read_at = coalesce(read_at, now()) WHERE recipient_id = auth.uid() AND sender_id = _other;
END $$;

CREATE FUNCTION public.gift_bag(_user uuid) RETURNS TABLE (gift_name text, gift_emoji text, quantity bigint, charisma bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT gift_name, gift_emoji, sum(quantity)::bigint, sum(charisma)::bigint FROM public.gift_sends
  WHERE recipient_id = _user AND auth.uid() IS NOT NULL GROUP BY gift_name, gift_emoji ORDER BY sum(total) DESC
$$;

CREATE FUNCTION public.my_conversations() RETURNS TABLE (other_id uuid, last_body text, last_image boolean, last_at timestamptz, last_mine boolean, unread bigint)
LANGUAGE sql STABLE SET search_path = public AS $$
  WITH m AS (
    SELECT *, CASE WHEN sender_id = auth.uid() THEN recipient_id ELSE sender_id END AS other FROM public.messages
    WHERE (sender_id = auth.uid() AND NOT hidden_for_sender) OR (recipient_id = auth.uid() AND NOT hidden_for_recipient)
  )
  SELECT DISTINCT ON (m.other) m.other, m.body, m.image_url IS NOT NULL, m.created_at, m.sender_id = auth.uid(),
    (SELECT count(*) FROM m u WHERE u.other = m.other AND u.recipient_id = auth.uid() AND u.read_at IS NULL)
  FROM m ORDER BY m.other, m.created_at DESC
$$;

CREATE FUNCTION public.owner_adjust_coins(_user uuid, _delta bigint, _note text) RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _coins bigint;
BEGIN
  PERFORM public._require_owner();
  IF _delta IS NULL OR _delta = 0 THEN RAISE EXCEPTION 'BAD_AMOUNT'; END IF;
  SELECT coins INTO _coins FROM public.profiles WHERE id = _user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'RECIPIENT_NOT_FOUND'; END IF;
  IF _coins + _delta < 0 THEN RAISE EXCEPTION 'INSUFFICIENT'; END IF;
  UPDATE public.profiles SET coins = coins + _delta WHERE id = _user RETURNING coins INTO _coins;
  INSERT INTO public.transactions (user_id, kind, amount, balance_after, note)
    VALUES (_user, CASE WHEN _delta > 0 THEN 'admin_add' ELSE 'admin_deduct' END, _delta, _coins, coalesce(_note, ''));
  RETURN _coins;
END $$;

CREATE FUNCTION public.owner_set_charisma(_user uuid, _value bigint) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _old bigint; _coins bigint;
BEGIN
  PERFORM public._require_owner();
  IF _value IS NULL OR _value < 0 THEN RAISE EXCEPTION 'BAD_AMOUNT'; END IF;
  SELECT charisma, coins INTO _old, _coins FROM public.profiles WHERE id = _user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'RECIPIENT_NOT_FOUND'; END IF;
  UPDATE public.profiles SET charisma = _value, level = public.level_for(_value) WHERE id = _user;
  INSERT INTO public.transactions (user_id, kind, charisma_delta, balance_after, note) VALUES (_user, 'admin_charisma', _value - _old, _coins, 'تعديل الكاريزما من الإدارة');
END $$;

CREATE FUNCTION public.owner_set_ban(_user uuid, _permanent boolean, _until timestamptz) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public._require_owner();
  IF _user = auth.uid() THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  UPDATE public.profiles SET banned_permanent = coalesce(_permanent, false), banned_until = _until WHERE id = _user;
END $$;

CREATE FUNCTION public.owner_set_mute(_user uuid, _until timestamptz) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public._require_owner();
  UPDATE public.profiles SET muted_until = _until WHERE id = _user;
END $$;

CREATE FUNCTION public.owner_update_member(_user uuid, _username text, _clear_avatar boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _n text := trim(coalesce(_username, ''));
BEGIN
  PERFORM public._require_owner();
  IF char_length(_n) < 3 OR char_length(_n) > 24 THEN RAISE EXCEPTION 'BAD_USERNAME'; END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = lower(_n) AND id <> _user) THEN RAISE EXCEPTION 'USERNAME_TAKEN'; END IF;
  UPDATE public.profiles SET username = _n,
    avatar_url = CASE WHEN _clear_avatar THEN NULL ELSE avatar_url END,
    avatar_item_id = CASE WHEN _clear_avatar THEN NULL ELSE avatar_item_id END
  WHERE id = _user;
END $$;

-- raising a level's requirement never demotes; lowering it promotes at once
CREATE FUNCTION public.levels_changed() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.profiles SET level = public.level_for(charisma) WHERE public.level_for(charisma) > level;
  RETURN NULL;
END $$;
CREATE TRIGGER levels_changed AFTER UPDATE ON public.levels FOR EACH STATEMENT EXECUTE FUNCTION public.levels_changed();

REVOKE EXECUTE ON FUNCTION public.handle_new_profile(), public.levels_changed(), public._require_member(), public._require_owner() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.ensure_profile(), public.heartbeat(), public.update_my_profile(text, text), public.send_gift(uuid, uuid, int),
  public.buy_item(uuid), public.equip_item(uuid, boolean), public.daily_status(), public.claim_daily_reward(), public.send_message(uuid, text, text),
  public.mark_read(uuid), public.delete_conversation(uuid), public.gift_bag(uuid), public.my_conversations(), public.owner_adjust_coins(uuid, bigint, text),
  public.owner_set_charisma(uuid, bigint), public.owner_set_ban(uuid, boolean, timestamptz), public.owner_set_mute(uuid, timestamptz),
  public.owner_update_member(uuid, text, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ensure_profile(), public.heartbeat(), public.update_my_profile(text, text), public.send_gift(uuid, uuid, int),
  public.buy_item(uuid), public.equip_item(uuid, boolean), public.daily_status(), public.claim_daily_reward(), public.send_message(uuid, text, text),
  public.mark_read(uuid), public.delete_conversation(uuid), public.gift_bag(uuid), public.my_conversations(), public.owner_adjust_coins(uuid, bigint, text),
  public.owner_set_charisma(uuid, bigint), public.owner_set_ban(uuid, boolean, timestamptz), public.owner_set_mute(uuid, timestamptz),
  public.owner_update_member(uuid, text, boolean) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.level_for(bigint) TO anon, authenticated, service_role;

ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.gift_sends;

CREATE POLICY "member uploads insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'member-uploads' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "member uploads read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'member-uploads' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
