-- The Pickle Story — Seed Data (5 Collections, 14 Artisanal Jars, 28 Sizes, Verified Reviews)
-- Run AFTER schema.sql in Supabase SQL Editor. Re-runnable via ON CONFLICT DO UPDATE.

INSERT INTO public.collections (id, name, slug, description, image_url, sort_order) VALUES
  ('11111111-1111-4111-8111-111111111101', 'Dadi''s Rooftop Classics', 'dadis-rooftop-classics', 'Heirloom sun-cured recipes handed down through generations—mango, tamarind, and garlic steeped in cold-pressed mustard oil.', '/src/assets/images/jar_mango_classic_1795777522597.jpg', 1),
  ('11111111-1111-4111-8111-111111111102', 'Naga Reserve', 'naga-reserve', 'Small-batch fiery infusions crafted with sun-ripened Sylheti Naga Morich for serious heat lovers.', '/src/assets/images/jar_naga_garlic_1795777522868.jpg', 2),
  ('11111111-1111-4111-8111-111111111103', 'Feast Pickles', 'feast-pickles', 'Rich, celebratory meat and hilsa oil pickles inspired by Old Dhaka dastarkhwan traditions.', '/src/assets/images/jar_beef_achar_1795777525162.jpg', 3),
  ('11111111-1111-4111-8111-111111111104', 'Seasonal Harvest', 'seasonal-harvest', 'Orchard-to-jar micro-batches celebrating Bengal monsoon and winter fruits—Jolpai, Amra, Chalta, and Topa Kul.', '/src/assets/images/jar_olive_seasonal_1795777524611.jpg', 4),
  ('11111111-1111-4111-8111-111111111105', 'Gift Boxes', 'gift-boxes', 'Hand-wrapped artisanal pickle hampers tied with raw jute twine for weddings, Eid, and housewarmings.', '/src/assets/images/hero_rooftop_jars_1795777523225.jpg', 5)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  sort_order = EXCLUDED.sort_order;

INSERT INTO public.products (
  id, collection_id, name, slug, subtitle_bn, description, story, ingredients,
  spice_score, tangy_score, sweet_score, meal_pairings, batch_number, batch_date,
  regional_origin, stock_status, is_featured, is_active, image_urls, popularity_rank
) VALUES
  (
    '22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101',
    'Rooftop Roast Sweet & Sour Mango', 'rooftop-roast-sweet-sour-mango', 'ছাদে রোদে শুকানো টক-মিষ্টি আমের আচার',
    'Hand-cut green Rajshahi Fazli mangoes cured for 21 days under the Dhaka sun, folded into roasted panch phoron, dark sugarcane jaggery, and pure Pabna ghani mustard oil.',
    'Inspired by the woven kula platters on our grandmother''s Dhanmondi rooftop. Each slice holds a gentle chew wrapped in caramelized jaggery and fragrant roasted fenugreek.',
    ARRAY['Raw Rajshahi Mango (62%)', 'Cold-Pressed Pabna Mustard Oil', 'Date & Sugarcane Jaggery', 'Roasted Panch Phoron', 'Kalo Jeera & Sea Salt'],
    2, 4, 4, ARRAY['Khichuri', 'Dal-Bhat', 'Paratha'], 'BATCH #048', 'October 2026', 'Rajshahi Orchard',
    'in_stock', true, true, ARRAY['/src/assets/images/jar_mango_classic_1795777522597.jpg', '/src/assets/images/craft_sun_curing_1795777526615.jpg'], 1
  ),
  (
    '22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111102',
    'Fiery Sylheti Naga Morich & Garlic', 'fiery-sylheti-naga-morich-garlic', 'সিলেটি নাগা মরিচ ও আস্ত রসুনের ঝাল আচার',
    'Authentic sun-blistered Sylheti Naga chilies crushed with sweet whole garlic cloves and slow-infused in cold-pressed mustard oil for unmistakable floral heat.',
    'Sourced directly from hillside growers in Moulvibazar. Even half a teaspoon transforms steamed rice or kacchi biryani with aromatic fire.',
    ARRAY['Sylheti Naga Morich (35%)', 'Deshi Whole Garlic Cloves', 'Cold-Pressed Mustard Oil', 'Turmeric & Roasted Coriander', 'Natural Lemon Juice'],
    5, 3, 1, ARRAY['Kacchi Biryani', 'Khichuri', 'Dal-Bhat'], 'BATCH #051', 'November 2026', 'Moulvibazar, Sylhet',
    'in_stock', true, true, ARRAY['/src/assets/images/jar_naga_garlic_1795777522868.jpg', '/src/assets/images/craft_sun_curing_1795777526615.jpg'], 2
  ),
  (
    '22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111103',
    'Old Dhaka Slow-Cooked Beef Achar', 'old-dhaka-slow-cooked-beef-achar', 'পুরান ঢাকার ঐতিহ্যবাহী গরুর মাংসের আচার',
    'Tender cubes of lean deshi beef braised slowly in aromatic garam masala, whole black peppercorns, dried red chilies, and mustard oil until rich and deeply savory.',
    'Prepared in small brass handis following an Old Dhaka Eid-table recipe. Ready to spoon directly over hot rice, paratha, or polao.',
    ARRAY['Boneless Deshi Beef (58%)', 'Pabna Mustard Oil', 'Black Cardamom, Cloves & Cinnamon', 'Roasted Garlic & Ginger Paste', 'Whole Dried Red Chilies'],
    4, 2, 1, ARRAY['Paratha', 'Kacchi Biryani', 'Khichuri'], 'BATCH #044', 'November 2026', 'Old Dhaka Kitchen',
    'in_stock', true, true, ARRAY['/src/assets/images/jar_beef_achar_1795777525162.jpg', '/src/assets/images/hero_rooftop_jars_1795777523225.jpg'], 3
  ),
  (
    '22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111101',
    'Kacha Aam Tok-Jhal', 'kacha-aam-tok-jhal', 'কাঁচা আমের টক-ঝাল আচার',
    'Crisp unripe mangoes cured with stone-ground mustard seeds, fiery red chili flakes, and zero sugar—bright, tangy, and unapologetically bold.',
    'Made from first-harvest green mangoes picked before the mid-May storms, sun-cured in glass boyams for three weeks.',
    ARRAY['Unripe Green Mango', 'Yellow & Black Mustard Paste', 'Cold-Pressed Mustard Oil', 'Crushed Dry Chili & Fennel'],
    4, 5, 1, ARRAY['Dal-Bhat', 'Khichuri', 'Panta Ilish'], 'BATCH #042', 'October 2026', 'Chapai Nawabganj',
    'in_stock', true, true, ARRAY['/src/assets/images/jar_mango_classic_1795777522597.jpg', '/src/assets/images/craft_sun_curing_1795777526615.jpg'], 4
  ),
  (
    '22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111101',
    'Roshun Morich (Whole Garlic Pickle)', 'roshun-morich-garlic', 'আস্ত দেশি রসুনের ঝাল-টক আচার',
    'Plump deshi garlic cloves mellowed in sun-warmed tamarind pulp and mustard oil until buttery soft inside, balanced with smoky red chili.',
    'Deshi single-clove and small garlic bulbs retain their sweetness when steeped gently in tamarind and mustard oil.',
    ARRAY['Deshi Garlic Cloves (60%)', 'Aged Tamarind Pulp', 'Cold-Pressed Mustard Oil', 'Fenugreek & Dry Red Chili'],
    3, 3, 2, ARRAY['Khichuri', 'Dal-Bhat', 'Paratha'], 'BATCH #046', 'October 2026', 'Natore Farms',
    'in_stock', false, true, ARRAY['/src/assets/images/jar_naga_garlic_1795777522868.jpg', '/src/assets/images/jar_mango_classic_1795777522597.jpg'], 5
  ),
  (
    '22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111104',
    'Topa Kuler Achar (Wild Jujube)', 'topa-kuler-achar', 'টোপাকুলের টক-মিষ্টি-ঝাল আচার',
    'Sun-dried wild Bengal jujube berries simmered in date jaggery, roasted cumin, and chili flakes for nostalgic school-gate sweetness and tang.',
    'We sun-dry ripe kul berries on woven bamboo mats for ten days so their skins wrinkle and concentrate before meeting warm jaggery.',
    ARRAY['Sun-Dried Deshi Kul (Jujube)', 'Khejurer Gur (Date Jaggery)', 'Roasted Cumin & Coriander', 'Chili Flakes & Mustard Oil'],
    2, 4, 5, ARRAY['Dal-Bhat', 'Paratha', 'Khichuri'], 'BATCH #039', 'October 2026', 'Bogura Orchard',
    'in_stock', false, true, ARRAY['/src/assets/images/jar_olive_seasonal_1795777524611.jpg', '/src/assets/images/craft_sun_curing_1795777526615.jpg'], 6
  ),
  (
    '22222222-2222-4222-8222-222222222207', '11111111-1111-4111-8111-111111111102',
    'Naga Jolokia Flame Infusion', 'naga-jolokia-flame-infusion', 'আগুনঝাল নাগা মরিচের তেল-আচার',
    'Pure extra-hot Sylheti Naga paste cured with charred shallots and coarse black salt—crafted for Kacchi Biryani, Tehari, and instant bhorta.',
    'Our highest-Scoville jar. Handle with a dry spoon and start with just a quarter-teaspoon.',
    ARRAY['Aged Sylheti Naga Paste', 'Cold-Pressed Mustard Oil', 'Charred Shallots & Bit Noon', 'Crushed Black Peppercorn'],
    5, 2, 1, ARRAY['Kacchi Biryani', 'Tehari', 'Panta Ilish'], 'BATCH #052', 'November 2026', 'Sreemangal, Sylhet',
    'in_stock', false, true, ARRAY['/src/assets/images/jar_naga_garlic_1795777522868.jpg', '/src/assets/images/hero_rooftop_jars_1795777523225.jpg'], 7
  ),
  (
    '22222222-2222-4222-8222-222222222208', '11111111-1111-4111-8111-111111111103',
    'Shorisha Ilish Tel Achar', 'shorisha-ilish-tel-achar', 'সরিষা ও পদ্মার ইলিশ তেলের আচার',
    'Fragrant Chandpur hilsa essence infused with stone-milled mustard paste, dried red chilies, and turmeric oil—made specifically for Panta Ilish and steamed rice.',
    'A coastal Bengal heirloom condiment celebrating monsoon river fish and pungent cold-pressed oil.',
    ARRAY['Deboned Chandpur Hilsa Flakes', 'Fresh Mustard Paste', 'Cold-Pressed Pabna Mustard Oil', 'Dry Red Chili & Turmeric'],
    4, 2, 1, ARRAY['Panta Ilish', 'Dal-Bhat', 'Khichuri'], 'BATCH #045', 'October 2026', 'Chandpur River Belt',
    'in_stock', false, true, ARRAY['/src/assets/images/jar_beef_achar_1795777525162.jpg', '/src/assets/images/jar_mango_classic_1795777522597.jpg'], 8
  ),
  (
    '22222222-2222-4222-8222-222222222209', '11111111-1111-4111-8111-111111111104',
    'Whole Green Jolpai & Tamarind', 'whole-green-jolpai-tamarind', 'আস্ত সবুজ জলপাই ও তেঁতুলের আচার',
    'Plump winter Jolpai olives gently scored to drink in roasted fenugreek, nigella seeds, and aged tamarind oil.',
    'Every November our rooftop fills with crates of emerald green Jolpai from Tangail gardens.',
    ARRAY['Whole Green Jolpai (65%)', 'Aged Tamarind Paste', 'Cold-Pressed Mustard Oil', 'Fenugreek, Fennel & Nigella'],
    3, 5, 2, ARRAY['Dal-Bhat', 'Khichuri', 'Panta Ilish'], 'BATCH #050', 'November 2026', 'Tangail Gardens',
    'in_stock', true, true, ARRAY['/src/assets/images/jar_olive_seasonal_1795777524611.jpg', '/src/assets/images/craft_sun_curing_1795777526615.jpg'], 9
  ),
  (
    '22222222-2222-4222-8222-222222222210', '11111111-1111-4111-8111-111111111101',
    'Tetuler Misti-Jhal (Tamarind Glaze)', 'tetuler-misti-jhal-tamarind', 'পাকা তেঁতুলের মিষ্টি-ঝাল আচার',
    'Velvety aged tamarind pulp cooked low and slow with palm jaggery, roasted cumin, and crushed chili—irresistibly spoonable.',
    'A classic afternoon companion that pairs equally well with crispy singara, paratha, or hot khichuri.',
    ARRAY['Aged Seedless Tamarind', 'Organic Palm Jaggery', 'Roasted Cumin & Black Salt', 'Mustard Oil & Chili Flakes'],
    2, 5, 4, ARRAY['Paratha', 'Khichuri', 'Dal-Bhat'], 'BATCH #047', 'October 2026', 'Barishal Groves',
    'in_stock', false, true, ARRAY['/src/assets/images/jar_mango_classic_1795777522597.jpg', '/src/assets/images/hero_rooftop_jars_1795777523225.jpg'], 10
  ),
  (
    '22222222-2222-4222-8222-222222222211', '11111111-1111-4111-8111-111111111104',
    'Amra Kasundi Reserve (Hog Plum)', 'amra-kasundi-hog-plum', 'দেশি আমড়া ও কাসুন্দির আচার',
    'Crisp Barishal hog plums sliced and marinated in freshly fermented yellow mustard kasundi and green chilies.',
    'A limited monsoon batch celebrating sharp, citrusy hog plum softened in pungent stone-ground mustard.',
    ARRAY['Barishal Hog Plum (Amra)', 'Stone-Ground Mustard Kasundi', 'Green Chili & Turmeric', 'Cold-Pressed Mustard Oil'],
    3, 5, 1, ARRAY['Panta Ilish', 'Dal-Bhat', 'Khichuri'], 'BATCH #037', 'September 2026', 'Barishal Orchards',
    'out_of_stock', false, true, ARRAY['/src/assets/images/jar_olive_seasonal_1795777524611.jpg', '/src/assets/images/jar_mango_classic_1795777522597.jpg'], 11
  ),
  (
    '22222222-2222-4222-8222-222222222212', '11111111-1111-4111-8111-111111111104',
    'Chalta Gurer Achar (Elephant Apple)', 'chalta-gurer-achar', 'চালতা ও আখের গুড়ের আচার',
    'Fibrous elephant apple petals bruised traditionally with wooden mallets, sun-dried, and glazed in smoky molasses and coriander.',
    'Only harvested once a year at the end of monsoon. Sign up for seasonal alerts to catch the next batch.',
    ARRAY['Fresh Deshi Chalta', 'Dark Sugarcane Molasses', 'Roasted Coriander & Chili', 'Mustard Oil'],
    2, 4, 4, ARRAY['Dal-Bhat', 'Paratha', 'Khichuri'], 'BATCH #035', 'September 2026', 'Gazipur Homesteads',
    'out_of_stock', false, true, ARRAY['/src/assets/images/jar_olive_seasonal_1795777524611.jpg', '/src/assets/images/craft_sun_curing_1795777526615.jpg'], 12
  ),
  (
    '22222222-2222-4222-8222-222222222213', '11111111-1111-4111-8111-111111111102',
    'Bombay Morich & Mango Mash', 'bombay-morich-mango-mash', 'বোম্বাই মরিচ ও কাঁচা আমের মিশ্রণ',
    'Tangy grated green mango whipped with fragrant orange Bombay chilies and roasted mustard seeds for an electric biryani companion.',
    'Designed specifically for weekend Kacchi Biryani and Tehari platters where bright citrus heat cuts through rich ghee.',
    ARRAY['Grated Green Mango', 'Fresh Bombay Morich', 'Cold-Pressed Mustard Oil', 'Roasted Mustard & Garlic'],
    5, 4, 1, ARRAY['Kacchi Biryani', 'Tehari', 'Khichuri'], 'BATCH #049', 'November 2026', 'Narsingdi & Rajshahi',
    'low_stock', false, true, ARRAY['/src/assets/images/jar_naga_garlic_1795777522868.jpg', '/src/assets/images/jar_mango_classic_1795777522597.jpg'], 13
  ),
  (
    '22222222-2222-4222-8222-222222222214', '11111111-1111-4111-8111-111111111105',
    'Heritage Rooftop Trio Gift Box', 'heritage-rooftop-trio-gift-box', 'উপহারের বিশেষ ৩ বয়ামের প্যাক',
    'A curated jute-ribbon hamper featuring our three flagship 250g jars: Sweet & Sour Mango, Sylheti Naga & Garlic, and Whole Green Jolpai.',
    'Packed in woven kraft cushioning with hand-stamped tasting cards—ready for Eid gifting, weddings, or corporate hospitality.',
    ARRAY['Rooftop Sweet & Sour Mango (250g)', 'Sylheti Naga & Garlic (250g)', 'Whole Green Jolpai (250g)'],
    3, 4, 3, ARRAY['Khichuri', 'Kacchi Biryani', 'Dal-Bhat', 'Paratha'], 'BATCH #053', 'November 2026', 'Dhaka Cellar Curated',
    'in_stock', true, true, ARRAY['/src/assets/images/hero_rooftop_jars_1795777523225.jpg', '/src/assets/images/jar_mango_classic_1795777522597.jpg'], 14
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  subtitle_bn = EXCLUDED.subtitle_bn,
  description = EXCLUDED.description,
  story = EXCLUDED.story,
  ingredients = EXCLUDED.ingredients,
  spice_score = EXCLUDED.spice_score,
  tangy_score = EXCLUDED.tangy_score,
  sweet_score = EXCLUDED.sweet_score,
  meal_pairings = EXCLUDED.meal_pairings,
  batch_number = EXCLUDED.batch_number,
  batch_date = EXCLUDED.batch_date,
  regional_origin = EXCLUDED.regional_origin,
  stock_status = EXCLUDED.stock_status,
  is_featured = EXCLUDED.is_featured,
  is_active = EXCLUDED.is_active,
  image_urls = EXCLUDED.image_urls,
  popularity_rank = EXCLUDED.popularity_rank;

INSERT INTO public.product_sizes (id, product_id, label, weight_g, price_bdt, stock_qty, sku) VALUES
  ('33333333-3333-4333-8333-333333330101', '22222222-2222-4222-8222-222222222201', '250g Jar', 250, 380, 28, 'TPS-MNG-250'),
  ('33333333-3333-4333-8333-333333330102', '22222222-2222-4222-8222-222222222201', '500g Jar', 500, 690, 18, 'TPS-MNG-500'),
  ('33333333-3333-4333-8333-333333330201', '22222222-2222-4222-8222-222222222202', '250g Jar', 250, 450, 22, 'TPS-NGA-250'),
  ('33333333-3333-4333-8333-333333330202', '22222222-2222-4222-8222-222222222202', '500g Jar', 500, 820, 12, 'TPS-NGA-500'),
  ('33333333-3333-4333-8333-333333330301', '22222222-2222-4222-8222-222222222203', '250g Jar', 250, 650, 15, 'TPS-BEF-250'),
  ('33333333-3333-4333-8333-333333330302', '22222222-2222-4222-8222-222222222203', '500g Jar', 500, 1220, 8, 'TPS-BEF-500'),
  ('33333333-3333-4333-8333-333333330401', '22222222-2222-4222-8222-222222222204', '250g Jar', 250, 360, 24, 'TPS-KAC-250'),
  ('33333333-3333-4333-8333-333333330402', '22222222-2222-4222-8222-222222222204', '500g Jar', 500, 650, 14, 'TPS-KAC-500'),
  ('33333333-3333-4333-8333-333333330501', '22222222-2222-4222-8222-222222222205', '250g Jar', 250, 390, 20, 'TPS-ROS-250'),
  ('33333333-3333-4333-8333-333333330502', '22222222-2222-4222-8222-222222222205', '500g Jar', 500, 720, 11, 'TPS-ROS-500'),
  ('33333333-3333-4333-8333-333333330601', '22222222-2222-4222-8222-222222222206', '250g Jar', 250, 350, 19, 'TPS-KUL-250'),
  ('33333333-3333-4333-8333-333333330602', '22222222-2222-4222-8222-222222222206', '500g Jar', 500, 640, 10, 'TPS-KUL-500'),
  ('33333333-3333-4333-8333-333333330701', '22222222-2222-4222-8222-222222222207', '250g Jar', 250, 480, 14, 'TPS-JOL-250'),
  ('33333333-3333-4333-8333-333333330702', '22222222-2222-4222-8222-222222222207', '500g Jar', 500, 890, 6, 'TPS-JOL-500'),
  ('33333333-3333-4333-8333-333333330801', '22222222-2222-4222-8222-222222222208', '250g Jar', 250, 680, 12, 'TPS-ILS-250'),
  ('33333333-3333-4333-8333-333333330802', '22222222-2222-4222-8222-222222222208', '500g Jar', 500, 1280, 5, 'TPS-ILS-500'),
  ('33333333-3333-4333-8333-333333330901', '22222222-2222-4222-8222-222222222209', '250g Jar', 250, 360, 25, 'TPS-JLP-250'),
  ('33333333-3333-4333-8333-333333330902', '22222222-2222-4222-8222-222222222209', '500g Jar', 500, 660, 16, 'TPS-JLP-500'),
  ('33333333-3333-4333-8333-333333331001', '22222222-2222-4222-8222-222222222210', '250g Jar', 250, 340, 30, 'TPS-TET-250'),
  ('33333333-3333-4333-8333-333333331002', '22222222-2222-4222-8222-222222222210', '500g Jar', 500, 610, 19, 'TPS-TET-500'),
  ('33333333-3333-4333-8333-333333331101', '22222222-2222-4222-8222-222222222211', '250g Jar', 250, 370, 0, 'TPS-AMR-250'),
  ('33333333-3333-4333-8333-333333331102', '22222222-2222-4222-8222-222222222211', '500g Jar', 500, 680, 0, 'TPS-AMR-500'),
  ('33333333-3333-4333-8333-333333331201', '22222222-2222-4222-8222-222222222212', '250g Jar', 250, 390, 0, 'TPS-CHL-250'),
  ('33333333-3333-4333-8333-333333331202', '22222222-2222-4222-8222-222222222212', '500g Jar', 500, 710, 0, 'TPS-CHL-500'),
  ('33333333-3333-4333-8333-333333331301', '22222222-2222-4222-8222-222222222213', '250g Jar', 250, 420, 4, 'TPS-BMB-250'),
  ('33333333-3333-4333-8333-333333331302', '22222222-2222-4222-8222-222222222213', '500g Jar', 500, 780, 3, 'TPS-BMB-500'),
  ('33333333-3333-4333-8333-333333331401', '22222222-2222-4222-8222-222222222214', '3 × 250g Box', 750, 1050, 16, 'TPS-GFT-750'),
  ('33333333-3333-4333-8333-333333331402', '22222222-2222-4222-8222-222222222214', '3 × 500g Box', 1500, 1920, 9, 'TPS-GFT-1500')
ON CONFLICT (id) DO UPDATE SET
  label = EXCLUDED.label,
  weight_g = EXCLUDED.weight_g,
  price_bdt = EXCLUDED.price_bdt,
  stock_qty = EXCLUDED.stock_qty,
  sku = EXCLUDED.sku;

INSERT INTO public.product_reviews (id, product_id, reviewer_name, reviewer_city, rating, comment, verified_purchase) VALUES
  ('44444444-4444-4444-8444-444444440101', '22222222-2222-4222-8222-222222222201', 'Nusrat Jahan', 'Banani, Dhaka', 5, 'Tastes exactly like my nani used to make on rainy afternoons. Paired it with bhuna khichuri and the whole family finished half a jar.', true),
  ('44444444-4444-4444-8444-444444440102', '22222222-2222-4222-8222-222222222201', 'Tariqul Islam', 'Uttara, Dhaka', 5, 'Zero artificial vinegar smell—just pure mustard oil and roasted spices. Packaging in glass jars was spotless.', true),
  ('44444444-4444-4444-8444-444444440201', '22222222-2222-4222-8222-222222222202', 'Farhan Ahmed', 'Sylhet', 5, 'Proper Sylheti Naga aroma—not just raw burn, you actually taste the citrusy chili and soft garlic.', true),
  ('44444444-4444-4444-8444-444444440301', '22222222-2222-4222-8222-222222222203', 'Sadia Rahman', 'Dhanmondi, Dhaka', 5, 'Lifesaver for busy weekday lunches. Two spoons with warm paratha feels like an Eid morning.', true)
ON CONFLICT (id) DO NOTHING;
