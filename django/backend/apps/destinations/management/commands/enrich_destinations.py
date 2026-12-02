"""Populate richer detail fields (heritage, tips, trivia, cuisine etc.) for each seeded destination."""
from django.core.management.base import BaseCommand
from apps.destinations.models import Destination


# Keyed by slug substring (startswith). First match wins.
DATA = {
    "agra": {
        "ideal_duration": "1–2 days",
        "languages": "Hindi, Urdu, English",
        "heritage": (
            "Capital of the Mughal empire from 1526 to 1658, Agra is where emperor Shah Jahan commissioned the "
            "Taj Mahal — a white-marble mausoleum built in memory of his wife Mumtaz Mahal that took 22 years and "
            "over 20,000 artisans to complete. Beyond the Taj, the city holds the red-sandstone Agra Fort "
            "(a UNESCO World Heritage Site in its own right), the ethereal 'baby Taj' of Itmad-ud-Daulah, and "
            "the abandoned ghost city of Fatehpur Sikri just outside town."
        ),
        "getting_there": (
            "Fastest: Gatimaan Express from Delhi (1h 40m) or Vande Bharat from Jhansi. Air: Agra airport has "
            "limited flights; most travellers fly to Delhi and drive 3.5 hours on the Yamuna Expressway. "
            "By road from Jaipur it's a 4-hour drive — the classic Golden Triangle route."
        ),
        "local_tips": [
            "The Taj is closed on Fridays — plan around it.",
            "Entry is cheapest at sunrise; the marble glows pink in the first light.",
            "Shoe covers are mandatory on the Taj's main plinth (provided with the ticket).",
            "Keep bags small — large backpacks aren't allowed inside.",
            "Agra's petha (candied ash gourd) from Panchhi Petha is a classic edible souvenir.",
        ],
        "trivia": [
            "The Taj Mahal is not perfectly symmetrical — Shah Jahan's own tomb is off-centre, added later.",
            "The four minarets lean slightly outward so they'd fall away from the main dome in an earthquake.",
            "Agra was the capital of India four times under four different rulers.",
        ],
        "cuisine": ["Petha", "Bedai & jalebi breakfast", "Mughlai kebabs", "Dalmoth", "Agra ka paratha"],
    },
    "jaipur": {
        "ideal_duration": "2–3 days",
        "languages": "Hindi, Rajasthani, English",
        "heritage": (
            "Founded in 1727 by Maharaja Sawai Jai Singh II and India's first planned city, Jaipur earned its "
            "nickname 'the Pink City' when every building inside the old walls was painted terracotta pink to "
            "welcome Prince Albert in 1876. The city is a living showcase of Rajput and Mughal architecture — "
            "Amber Fort's mirror palace, the City Palace, and the honeycomb facade of Hawa Mahal are all from "
            "this dynasty. Jantar Mantar's giant stone instruments still track the stars to the minute."
        ),
        "getting_there": (
            "Direct trains and flights from Delhi (4h train, 45m flight). The Delhi-Jaipur Expressway makes it "
            "a 4-hour drive. Jaipur airport has direct connections from most Indian metros and some Gulf cities."
        ),
        "local_tips": [
            "Bazaars close on Sunday — plan shopping for mid-week.",
            "Amber Fort opens at 8 AM; beat the crowds and the heat by going first thing.",
            "Negotiate at Johari Bazaar — the first price is often twice the fair one.",
            "Try a rooftop restaurant near Hawa Mahal for lunch with a view.",
            "Pink City auto tours are fine but a walking tour reveals the real old city.",
        ],
        "trivia": [
            "Hawa Mahal's 953 tiny windows let royal women watch street festivals without being seen.",
            "Jantar Mantar's sundial is the world's largest and is accurate to within 2 seconds.",
            "Jaipur is laid out on a nine-square Vastu grid representing the nine planets.",
        ],
        "cuisine": ["Dal baati churma", "Pyaaz kachori", "Laal maas", "Ghewar", "Rajasthani thali"],
    },
    "goa": {
        "ideal_duration": "4–6 days",
        "languages": "Konkani, Portuguese, English, Hindi",
        "heritage": (
            "Portuguese for 451 years until 1961, Goa still carries its colonial past — baroque churches in Old "
            "Goa, azulejo-tiled houses in Fontainhas, and a cuisine that blends Konkani coastal cooking with "
            "Iberian wine and vinegar. The state has two distinct coasts: North Goa is loud, beach-bar heavy and "
            "young; South Goa is quieter, palm-fringed and family-friendly. Inland, the Western Ghats hide spice "
            "plantations and the Dudhsagar waterfall."
        ),
        "getting_there": (
            "Fly into Goa Dabolim (central) or the newer Mopa airport (north) — both have direct connections from "
            "every Indian metro. The Konkan Railway from Mumbai is one of India's most scenic train rides. "
            "Many travellers also drive the coastal NH-66 from Mumbai (10–12 hours)."
        ),
        "local_tips": [
            "Rent a scooter — it's how locals get around the beaches.",
            "Sunday night: Saturday Night Market in Arpora or Ingo's Night Bazaar for food and music.",
            "Shacks shut during monsoon (June–September) and re-open in October.",
            "Carry cash for small shacks and markets — card acceptance is patchy.",
            "The Portuguese tiles and houses of Fontainhas quarter in Panjim are a morning walk worth making.",
        ],
        "trivia": [
            "Goa is India's smallest state by area but has the highest per-capita GDP.",
            "The relics of St. Francis Xavier in Basilica of Bom Jesus are displayed once every ten years.",
            "Feni, Goa's local spirit distilled from cashew fruit, has GI status like Champagne.",
        ],
        "cuisine": ["Fish curry rice", "Pork vindaloo", "Bebinca", "Prawn balchão", "Sorpotel"],
    },
    "varanasi": {
        "ideal_duration": "2–3 days",
        "languages": "Hindi, Bhojpuri, Sanskrit, English",
        "heritage": (
            "One of the world's oldest continuously inhabited cities (Mark Twain said it was 'older than history, "
            "older than tradition, older even than legend'), Varanasi is Hinduism's holiest city, where the Ganga "
            "makes its one grand north-flowing crescent. 88 ghats line the riverfront — Dashashwamedh for the "
            "nightly Ganga Aarti, Manikarnika and Harishchandra for cremations. The city is also deeply tied to "
            "Sanskrit, classical music (the Benares gharana) and the silk weaving tradition behind the Banarasi sari."
        ),
        "getting_there": (
            "Varanasi airport has direct flights from Delhi, Mumbai, Bengaluru and Kolkata (as well as Kathmandu "
            "and Dubai). Trains connect from every corner of India. Avoid driving in the old city — it's a maze "
            "of narrow lanes closed to vehicles."
        ),
        "local_tips": [
            "The pre-dawn boat ride at sunrise is the single most memorable experience here.",
            "Ganga Aarti at Dashashwamedh starts at 6:45 PM; arrive by 6:00 for a good spot.",
            "Dress conservatively — covered shoulders and knees — especially near temples.",
            "Do not photograph the cremation ghats.",
            "Try the kachori-sabzi breakfast at Deena Chaat Bhandar near Dashashwamedh.",
        ],
        "trivia": [
            "There are more than 2,000 temples inside the old city of Varanasi.",
            "The city is believed to be founded by Lord Shiva himself.",
            "A Banarasi silk sari can take anywhere from 15 days to 6 months to weave.",
        ],
        "cuisine": ["Kachori sabzi", "Baati chokha", "Chaat at Kashi Chat Bhandar", "Malaiyyo (winter only)", "Banarasi paan"],
    },
    "leh-ladakh": {
        "ideal_duration": "7–10 days",
        "languages": "Ladakhi, Hindi, English",
        "heritage": (
            "A high-altitude cold desert cradled between the Himalayas and the Karakoram, Ladakh was long a "
            "Buddhist kingdom on the old Silk Road caravan route. Centuries-old monasteries — Hemis, Thiksey, "
            "Diskit, Lamayuru — perch on ridges above green-grey valleys. Nubra's camel dunes at Hunder, the "
            "surreal blue of Pangong Tso, and Khardung La's claim as one of the world's highest motorable passes "
            "make it India's most cinematic landscape."
        ),
        "getting_there": (
            "Fly directly into Leh from Delhi, Mumbai, Srinagar or Chandigarh — the morning descent through the "
            "Himalayas is itself an attraction. The Manali-Leh and Srinagar-Leh highways open June–October only "
            "and take 2 days with an overnight stop to acclimatise."
        ),
        "local_tips": [
            "Spend 24–48 hours in Leh doing nothing before heading higher — AMS is real.",
            "Inner-line permits are required for Nubra, Pangong and Tso Moriri (hotels can arrange).",
            "Carry Diamox on advice of a doctor; drink 3+ litres of water a day.",
            "ATMs can be dry — carry enough cash for permits and shacks.",
            "The high passes close by mid-October; plan the season carefully.",
        ],
        "trivia": [
            "Pangong Tso is 134 km long, with two-thirds of it lying in Tibet.",
            "The Magnetic Hill near Leh is an optical illusion — cars appear to roll uphill.",
            "Diskit Monastery's 32-metre Maitreya Buddha faces the Pakistan border, towards peace.",
        ],
        "cuisine": ["Thukpa", "Momos", "Skyu", "Butter tea", "Chhutagi"],
    },
    "udaipur": {
        "ideal_duration": "2–3 days",
        "languages": "Hindi, Mewari, English",
        "heritage": (
            "Founded in 1559 by Maharana Udai Singh II, Udaipur is built around Lake Pichola in a ring of the "
            "Aravalli hills. The City Palace, Jag Mandir, Jag Niwas (the Lake Palace that floats in the water), "
            "and the mirrored Sheesh Mahal are all legacies of the Mewar dynasty — the longest-ruling royal "
            "house in the world. Bagore Ki Haveli's evening Rajasthani dance show is one of the best in the state."
        ),
        "getting_there": (
            "Udaipur airport has direct flights from Delhi, Mumbai, Jaipur and Bengaluru. Trains are slow; "
            "most travellers either fly or take the overnight Mewar Express from Delhi."
        ),
        "local_tips": [
            "The sunset boat ride on Lake Pichola from City Palace jetty is the classic Udaipur photo.",
            "Bagore Ki Haveli's Dharohar dance show is 7–8 PM, limited seats — go early.",
            "Walk up to Sajjangarh (Monsoon Palace) for the best panorama of the city.",
            "Try millet-based Rajasthani thalis at Natraj Dining Hall.",
            "Keep an evening free for the alleyways around Jagdish Temple — best shopping in the city.",
        ],
        "trivia": [
            "The Mewar dynasty has ruled uninterrupted for over 1,400 years — the longest in the world.",
            "James Bond's Octopussy was filmed partly on Jag Mandir in 1983.",
            "Udaipur's City Palace is India's largest royal complex.",
        ],
        "cuisine": ["Dal baati churma", "Gatte ki sabzi", "Mewari mirchi vada", "Malpua", "Kalakand"],
    },
    "alleppey": {
        "ideal_duration": "1–2 days",
        "languages": "Malayalam, English",
        "heritage": (
            "Nicknamed 'the Venice of the East' by Lord Curzon, Alappuzha is the gateway to Kerala's backwaters — "
            "a 900-km network of lagoons, lakes and rivers that wind through Kuttanad, India's only region where "
            "farming happens below sea level. Traditional kettuvallams (rice barges, now converted to houseboats) "
            "cruise through coconut groves and paddy fields, still being poled along by second-generation boatmen."
        ),
        "getting_there": (
            "Cochin International Airport is 90 minutes away by car. Alleppey railway station has direct trains "
            "from Bengaluru, Chennai, Mumbai and across Kerala. The scenic drive from Kochi via NH-66 takes you "
            "past the backwaters all the way in."
        ),
        "local_tips": [
            "Book your houseboat at Punnamada Lake dock to compare boats before paying.",
            "The 2-night cruise is far better than the overnighter — you reach quieter stretches.",
            "The Nehru Trophy Boat Race in August is Alleppey's Olympic event — book ahead.",
            "Mosquito repellent is non-negotiable after sunset on the water.",
            "The Pathiramanal bird island is a fine detour on day-two of the cruise.",
        ],
        "trivia": [
            "Kuttanad is one of the few places on earth where farming happens below sea level.",
            "A kettuvallam is built entirely without nails — planks are lashed with coir rope.",
            "Alleppey hosts the longest-running snake-boat race in India, started in 1952.",
        ],
        "cuisine": ["Karimeen pollichathu", "Kerala sadya", "Puttu & kadala curry", "Appam with stew", "Toddy & fish fry"],
    },
    "munnar": {
        "ideal_duration": "2–3 days",
        "languages": "Malayalam, Tamil, English",
        "heritage": (
            "Discovered by British planters in the 1870s, Munnar sits at 1,600 metres above sea level in the "
            "Western Ghats. Rolling tea estates — some still owned by Tata — carpet the hills in geometric green. "
            "Eravikulam National Park shelters the endangered Nilgiri tahr, and every 12 years the Neelakurinji "
            "flowers turn the slopes a hallucinatory blue (next bloom: 2030)."
        ),
        "getting_there": (
            "Cochin airport is 110 km away — a 4-hour drive through winding hill roads. The nearest railway is "
            "Aluva. Driving from Kochi via Kothamangalam is the classic approach."
        ),
        "local_tips": [
            "Sunrise at Top Station — 34 km from town — is worth the early start.",
            "The Tata Tea Museum is worth an hour and ends with a cup you made yourself.",
            "Monsoons (June–August) are lush but foggy — views can be entirely white.",
            "Book Eravikulam permits online; day quotas sell out.",
            "Avoid the main road on weekends — go off-map to lesser-visited Chinnar or Marayoor.",
        ],
        "trivia": [
            "The Neelakurinji wildflower blooms once every 12 years; the last mass bloom was 2018.",
            "Munnar means 'three rivers' — the town sits at the confluence of the Muthirapuzha, Nallathanni and Kundaly.",
            "Anamudi (2,695 m) near Munnar is the highest peak in South India.",
        ],
        "cuisine": ["Kerala parotta & beef fry", "Appam with stew", "Fish moilee", "Puttu", "Cardamom-chocolate"],
    },
    "srinagar": {
        "ideal_duration": "3–5 days",
        "languages": "Kashmiri, Urdu, Hindi, English",
        "heritage": (
            "The summer capital of Jammu & Kashmir, Srinagar has been the seat of Kashmiri culture for "
            "over 2,000 years. Mughal emperors Jahangir and Shah Jahan laid out the terraced pleasure "
            "gardens of Shalimar, Nishat and Chashme Shahi around the Dal Lake — the city still lives by "
            "the water, with 1,200-odd wooden houseboats moored on the Dal and Nigeen since the British "
            "banned foreigners from owning land in the 1880s. The old city's shrines (Shah Hamdan, "
            "Jama Masjid) and the papier-mâché and pashmina workshops are its living heart."
        ),
        "getting_there": (
            "Fly into Srinagar — direct flights from Delhi (1h 20m), Mumbai, Bengaluru and Jammu. "
            "The Jammu-Srinagar NH-44 is a 270-km drive with the Chenani-Nashri tunnel; weather can "
            "close it in winter. A Jammu-Srinagar train service via the Banihal tunnel is building out."
        ),
        "local_tips": [
            "Spend at least one night on a houseboat on Dal or Nigeen — Nigeen is quieter and cleaner.",
            "The sunrise shikara ride to the floating vegetable market (around 5:30 AM) is magical.",
            "The Mughal gardens are prettiest in April–May when tulips and daffodils are in bloom.",
            "Pashmina shopping: insist on the ring-test (a real shawl passes through a finger ring).",
            "The old city walking tour (Nowhatta → Shah Hamdan → Jama Masjid) is best early morning.",
            "Dress conservatively, especially in the old city and when entering shrines.",
        ],
        "trivia": [
            "Kashmiri shikaras aren't just transport — many are permanent floating homes.",
            "Dal Lake is famous for its floating gardens — vegetables grown on mats of reeds and mud.",
            "The Shalimar Bagh was laid out by Jahangir for his wife Nur Jahan in 1619.",
        ],
        "cuisine": ["Rogan josh", "Yakhni", "Gushtaba", "Kahwa (saffron tea)", "Kashmiri wazwan"],
    },
    "vrindavan": {
        "ideal_duration": "1–2 days",
        "languages": "Hindi, Braj Bhasha, English",
        "heritage": (
            "Vrindavan is the small temple town where Lord Krishna, Hindu mythology's most beloved "
            "cowherd-god, is said to have spent his boyhood dancing with the gopis under the kadamba "
            "trees. Over 5,000 temples — from the 16th-century Madan Mohan temple built by Chaitanya "
            "Mahaprabhu's disciples, to the modern marble marvel of Prem Mandir — line its narrow "
            "lanes. The town sits on a sharp bend of the Yamuna, 15 km from Mathura (Krishna's "
            "birthplace) and 150 km south of Delhi."
        ),
        "getting_there": (
            "Best approached from Delhi (3.5 hours by road on the Yamuna Expressway) or Agra (90 "
            "minutes). Mathura Junction railway station is 15 km away and well-connected to every "
            "metro. Vrindavan has no airport — fly to Delhi or Agra."
        ),
        "local_tips": [
            "Banke Bihari temple gets intensely crowded at darshan times — go for the 7:45 AM morning aarti.",
            "No cameras or phones inside Banke Bihari — leave them at your hotel or in a locker.",
            "The town is a Hindu holy site — no alcohol, no non-veg food, dress modestly.",
            "Holi (March) here is wild and famous — but also overwhelmingly crowded; book months ahead.",
            "Monkeys are everywhere and bold — hold on to glasses, phones and prasad bags.",
            "The Yamuna aarti at Keshi Ghat (6:30 PM) is quieter and more intimate than the Varanasi version.",
        ],
        "trivia": [
            "Nidhivan is said to shut itself every night so Krishna can dance with Radha and the gopis — no one is allowed in after sunset.",
            "The 530-foot ISKCON Chandrodaya Mandir under construction in Vrindavan will be the world's tallest temple.",
            "Prem Mandir is entirely clad in white Italian marble and lights up in different colours every evening.",
        ],
        "cuisine": ["Peda", "Kachori-sabzi", "Thandai", "Lassi", "Rabri"],
    },
    "manali": {
        "ideal_duration": "3–4 days",
        "languages": "Hindi, Kullui, English",
        "heritage": (
            "Named after the sage Manu, who in Hindu legend restarted human life here after the great flood, "
            "Manali sits in the Kullu Valley on the banks of the Beas river. Old Manali's wooden-balconied Himachali "
            "homes, the 16th-century Hadimba temple built around a cedar tree, and the Vashisht hot springs form the "
            "cultural core. North of town, the Rohtang and Atal Tunnel open up Lahaul and Spiti — Himalayan deserts "
            "on the other side of the same mountain."
        ),
        "getting_there": (
            "Fly to Bhuntar (50 km away, weather-dependent) or Chandigarh (300 km, 8 hours). The Volvo overnighter "
            "from Delhi (12 hours) is a Himachal classic. Bhuntar closes often in bad weather — build buffer days."
        ),
        "local_tips": [
            "Atal Tunnel to Sissu is doable as a day trip — but snow-chains may be required in winter.",
            "Old Manali's cafés (Dylan's, Johnson's Café) have better food than most Mall Road spots.",
            "Rafting season on the Beas is best in May–June.",
            "Stock on woollens here — cheaper than Delhi.",
            "Carry a car-sickness pill if you're prone — the Rohtang road has 100+ switchbacks.",
        ],
        "trivia": [
            "Atal Tunnel (opened 2020) is the world's longest highway tunnel above 10,000 feet.",
            "Hadimba Temple's spire was carved from a single cedar tree over 500 years old.",
            "Manali is one of the few places on earth where you can go from tropical pines to Himalayan desert in 2 hours.",
        ],
        "cuisine": ["Siddu", "Thukpa", "Trout fry", "Chha gosht", "Babru"],
    },
    "andaman": {
        "ideal_duration": "5–7 days",
        "languages": "Hindi, Bengali, Tamil, English",
        "heritage": (
            "A 572-island chain in the Bay of Bengal, closer to Myanmar than to mainland India. Port Blair's Cellular "
            "Jail stands as a sobering monument to India's freedom fighters, who were deported here by the British — "
            "the 'Kala Pani' sentence. Beyond the history, Havelock (now Swaraj Dweep) and Neil (Shaheed Dweep) are "
            "world-class diving and snorkelling grounds, and the indigenous Jarawa and Sentinelese tribes have called "
            "these islands home for tens of thousands of years."
        ),
        "getting_there": (
            "Fly into Port Blair from Chennai, Kolkata, Bengaluru or Delhi — there's no other way in. From Port Blair, "
            "government and private ferries (Makruzz, Green Ocean) connect to Havelock (2h) and Neil (1h)."
        ),
        "local_tips": [
            "Book Havelock ferries weeks ahead — they sell out, especially Dec–Feb.",
            "Radhanagar Beach sunset is the signature photo; get there by 5:00 PM.",
            "A Scuba discover-dive (no certification needed) costs around ₹4,500 — do it.",
            "Carry cash — ATMs are scarce once you leave Port Blair.",
            "Monsoon (May–Sep) closes many ferries and dive operators.",
        ],
        "trivia": [
            "The Sentinelese tribe on North Sentinel Island have had no contact with modern civilisation.",
            "The Andamans are closer to Thailand than to Chennai.",
            "Radhanagar Beach was voted 'Best Beach in Asia' by Time magazine in 2004.",
        ],
        "cuisine": ["Grilled fish", "Prawn curry", "Fish amritsari", "Coconut-based seafood", "Bengali sweets"],
    },
    "jaisalmer": {
        "ideal_duration": "2–3 days",
        "languages": "Hindi, Rajasthani, English",
        "heritage": (
            "Rising out of the Thar desert like a mirage, Jaisalmer's 12th-century sandstone fort is one of the few "
            "living forts in the world — about a quarter of the old city still lives inside its walls. Patwon Ki "
            "Haveli and Nathmal Ki Haveli show off the delicate jaali-carving that gave the city its 'golden' nickname. "
            "Beyond the walls, the Sam dunes and camel safaris take you into the Thar proper."
        ),
        "getting_there": (
            "Direct trains from Delhi, Jaipur and Jodhpur — the overnight from Delhi is the done thing. The nearest "
            "airport is Jodhpur (280 km). Jaisalmer airport has limited seasonal flights."
        ),
        "local_tips": [
            "Stay inside the fort if you want atmosphere — stay outside if you care about the fort's preservation (it's crumbling under over-use).",
            "A desert camp overnight at Sam dunes with a camel safari is the signature experience.",
            "Shop for mirror-work textiles and Rajasthani leather in Sadar Bazaar.",
            "The sound-and-light show at the fort is cheesy but history-rich — go once.",
            "Summer (May–June) is 48°C — plan Oct–March.",
        ],
        "trivia": [
            "Jaisalmer Fort is a UNESCO World Heritage Site and is still inhabited after 850 years.",
            "The city was a vital stopover on the old camel-caravan trade routes to Persia and Arabia.",
            "The fort appears golden at sunset because of the yellow sandstone, earning its 'Sonar Qila' name.",
        ],
        "cuisine": ["Ker sangri", "Dal baati churma", "Gatte ki sabzi", "Kachori", "Ghotua laddoo"],
    },
    "pondicherry": {
        "ideal_duration": "2–3 days",
        "languages": "Tamil, French, English",
        "heritage": (
            "A French colony until 1954, Pondicherry retains two distinct halves: the mustard-yellow colonial "
            "'White Town' with its cobbled streets, baguette bakeries and seafront promenade, and the bustling "
            "Tamil Town on the other side of a canal. Sri Aurobindo Ashram and the experimental township of "
            "Auroville (founded in 1968) draw seekers from across the world."
        ),
        "getting_there": (
            "Chennai airport is a 3-hour drive down the East Coast Road — one of India's best-maintained coastal "
            "highways. Pondicherry itself has no airport. Trains to Villupuram (40 km) connect to rest of India."
        ),
        "local_tips": [
            "Rent a scooter — White Town is best explored on two wheels.",
            "Café des Arts, Baker Street and Zuka Chocolates are musts.",
            "Catch the sunrise at Promenade Beach, not sunset — there's no proper beach.",
            "Auroville day-visit requires a free permit from the Visitor Centre.",
            "Shop at Hidesign, Kalki and the French Pharmacy for the Pondy aesthetic.",
        ],
        "trivia": [
            "Pondicherry traffic signs are still in both French and Tamil.",
            "Auroville's Matrimandir has a single crystal globe at its centre — the largest optically-perfect glass sphere in the world.",
            "The Pondicherry police still wear red kepis — a holdover from French colonial uniforms.",
        ],
        "cuisine": ["Creole fish curry", "Baguette & brie", "Chettinad chicken", "Veechu parotta", "French pastries"],
    },
    "darjeeling": {
        "ideal_duration": "2–3 days",
        "languages": "Nepali, Bengali, Hindi, English",
        "heritage": (
            "The British summer capital of Bengal from the 1860s, Darjeeling sits at 2,000 metres with Kanchenjunga "
            "— the world's third-highest peak — looming on the horizon on clear mornings. Its tea gardens produce "
            "the champagne of teas, and the narrow-gauge Darjeeling Himalayan Railway (DHR), a UNESCO World Heritage "
            "Site, has been puffing up these hills since 1881."
        ),
        "getting_there": (
            "Bagdogra airport (90 km) is the nearest, with direct flights from Delhi, Mumbai, Kolkata and Bengaluru. "
            "The DHR 'toy train' runs from Siliguri on special days — a beautiful if slow way to arrive."
        ),
        "local_tips": [
            "Tiger Hill sunrise over Kanchenjunga is the one thing to wake at 4 AM for.",
            "The Himalayan Mountaineering Institute museum is small but excellent.",
            "First-flush tea (March–April) is the most prized harvest; estate tours run in season.",
            "Monsoon is landslide season — avoid July–August.",
            "Walk the Mall; don't ride the pony rides offered there — they're rough on the animals.",
        ],
        "trivia": [
            "The Darjeeling Himalayan Railway is one of only two mountain railways in India with UNESCO status.",
            "The Peace Pagoda above town was built in 1992 by Japanese monks of the Nipponzan-Myōhōji order.",
            "A single kilo of top first-flush Darjeeling tea has sold for over ₹1 lakh at auction.",
        ],
        "cuisine": ["Momos", "Thukpa", "Thenthuk", "Chhurpi", "Darjeeling tea"],
    },
    "rishikesh": {
        "ideal_duration": "2–4 days",
        "languages": "Hindi, English",
        "heritage": (
            "Where the Ganga leaves the Himalayas and enters the plains, Rishikesh is at once India's yoga capital "
            "and its whitewater rafting hub. The Beatles stayed at Maharishi Mahesh Yogi's ashram here in 1968 and "
            "wrote much of the White Album — their ruined ashram is now open as the 'Beatles Ashram'. Every evening "
            "the Ganga Aarti at Parmarth Niketan draws hundreds."
        ),
        "getting_there": (
            "Fly to Dehradun (35 km) or Delhi (235 km, 5 hours by Vande Bharat + taxi). The newly-opened Haridwar-"
            "Rishikesh expressway section makes the drive painless."
        ),
        "local_tips": [
            "September–October is prime rafting season — river's still high but less muddy.",
            "No meat and no alcohol are allowed in Rishikesh town — it's a Hindu holy city.",
            "Laxman Jhula and Ram Jhula are the two main footbridges — most cafes and ashrams cluster around them.",
            "Book your yoga retreat in advance for Feb–Mar's International Yoga Festival.",
            "Take a dip in the Ganga at Triveni Ghat, not in the rapids.",
        ],
        "trivia": [
            "The Beatles' stay in 1968 made Rishikesh the first global yoga destination.",
            "Rishikesh is called the 'Gateway to the Garhwal Himalayas' — four of India's holiest shrines start from here.",
            "The 450-metre Laxman Jhula bridge, built in 1929, inspired the newer Janki Setu alongside it.",
        ],
        "cuisine": ["Sattvic thali", "Chotiwala thali", "Aloo puri", "German bakery cakes", "Chai at Ram Jhula"],
    },
    "hampi": {
        "ideal_duration": "2–3 days",
        "languages": "Kannada, English",
        "heritage": (
            "Capital of the Vijayanagara empire from 1336 to 1565 and once the second-largest city in the world, "
            "Hampi today is a surreal UNESCO World Heritage Site of granite boulders, ancient temples and empty "
            "royal enclosures spread over 25 sq km. The Virupaksha Temple is still active; the stone chariot "
            "at Vittala temple still features on the ₹50 note."
        ),
        "getting_there": (
            "Hosapete (Hospet) station, 13 km away, has trains from Bengaluru (overnight), Hyderabad and Goa. "
            "The nearest major airport is Hubli (140 km) or Bengaluru (340 km)."
        ),
        "local_tips": [
            "Rent a cycle or scooter — ruins are spread out and auto-rickshaws add up.",
            "Virupapur Gaddi (across the river) is quieter and has the chill-cafe scene.",
            "Watch sunset from Matanga Hill or Hemakuta Hill — temples glowing orange, boulders pink.",
            "Carry water; shade is scarce among the ruins.",
            "Hampi is a Hindu holy site — swimwear in the river is a no.",
        ],
        "trivia": [
            "At its peak in the 15th century, Vijayanagara's bazaars traded diamonds like we trade vegetables.",
            "The stone chariot at Vittala Temple has stone wheels that once actually turned.",
            "Hampi's musical pillars at Vittala Temple produce distinct musical notes when tapped.",
        ],
        "cuisine": ["North Karnataka thali", "Jolada rotti", "Ennegai (brinjal curry)", "Mysore pak", "Mango lassi"],
    },
    "spiti": {
        "ideal_duration": "6–8 days",
        "languages": "Spiti, Hindi, English",
        "heritage": (
            "A cold desert valley between the Indian and Tibetan Himalayas, Spiti was a Buddhist kingdom on the "
            "old trans-Himalayan trade route. Key Monastery (1,000 years old) perches on a conical hill above "
            "the Spiti River; Komic claims to be the world's highest motorable village; Chandratal — the Moon "
            "Lake — sits at 4,300 metres surrounded by snow peaks."
        ),
        "getting_there": (
            "Two routes: Shimla → Reckong Peo → Kaza (open year-round but slow) or Manali → Rohtang → Kunzum La "
            "→ Kaza (summer only, more dramatic). Flights into either Bhuntar or Shimla, then by road."
        ),
        "local_tips": [
            "Acclimatise — Kaza is 3,650 m. Do Shimla side first if you can.",
            "No petrol pumps between Tabo and Manali — plan fuel carefully.",
            "Network is BSNL only (and barely). Download offline maps.",
            "Chicham Bridge — Asia's highest — is on the way to Kibber.",
            "Mobile tower at Hikkim serves the world's highest post office — send a postcard home.",
        ],
        "trivia": [
            "Key Monastery is about 1,000 years old and survived countless Mongol raids.",
            "Hikkim has the world's highest-altitude post office at 4,400 m.",
            "The fossils at Langza, now at 4,400 m, are from the Tethys Sea — the floor rose 50 million years ago.",
        ],
        "cuisine": ["Butter tea", "Thukpa", "Chhang (barley beer)", "Momos", "Tingmo"],
    },
    "rann-of-kutch": {
        "ideal_duration": "2–3 days",
        "languages": "Kutchi, Gujarati, Hindi, English",
        "heritage": (
            "A seasonal salt marsh of 7,500 sq km on India's border with Pakistan, the White Rann turns into a "
            "glittering sheet of salt during the dry winter months. The Rann Utsav tent-city (November–February) "
            "showcases Kutch's extraordinary embroidery (Rabari, Ahir, Mutwa, Dhebaria) and leather-work. By day "
            "the Rann is blinding white; by full-moon night it glows silver."
        ),
        "getting_there": (
            "Fly to Bhuj — the nearest airport, 85 km from Dhordo (the Rann Utsav base). Trains connect Bhuj to "
            "Ahmedabad and Mumbai. Permits for the border area are issued at the India Bridge checkpoint."
        ),
        "local_tips": [
            "Full-moon nights are the most atmospheric but the busiest — book early.",
            "The Rann Utsav tent city runs Nov–Feb only; off-season visits are sparse.",
            "Visit the craft villages — Nirona (lacquer, rogan art), Bhujodi (weaving), Ajrakhpur (block print).",
            "Carry sunglasses — the salt glare is punishing.",
            "Kutchi handicrafts are best bought in villages direct, not in the Rann Utsav stalls.",
        ],
        "trivia": [
            "The Rann is the largest salt desert in the world after Bolivia's Salar de Uyuni.",
            "Rogan art is practised by exactly one family in the world — in Nirona, Kutch.",
            "The 2001 Bhuj earthquake (magnitude 7.7) caused the ground in the Rann to permanently rise over a metre.",
        ],
        "cuisine": ["Dabeli", "Kutchi gathiya", "Khichdi kadhi", "Fafda", "Keri no athanu (mango pickle)"],
    },
    "shillong": {
        "ideal_duration": "3–4 days",
        "languages": "Khasi, English, Hindi",
        "heritage": (
            "Nicknamed 'Scotland of the East' for its rolling pine-covered hills, Shillong has always been "
            "Meghalaya's cultural capital — a city of indie rock bands, café culture and a matrilineal Khasi "
            "society. Nearby Cherrapunji (Sohra) was once the wettest place on earth; Mawsmai caves, Nohkalikai "
            "falls (India's tallest plunge waterfall) and the living root bridges of Mawlynnong are day-trip "
            "famous."
        ),
        "getting_there": (
            "Fly to Guwahati (105 km); the drive to Shillong takes 3.5 hours along the smooth NH-6. Shillong "
            "airport has limited flights. No trains. Shared taxis from Guwahati are the local way."
        ),
        "local_tips": [
            "Cherrapunji–Sohra as a full day trip is standard — leave early.",
            "Live music is baked into Shillong — catch a Friday night gig at Café Shillong or Cloud 9.",
            "Elephanta Falls and Shillong Peak are a pair of 2-hour visits.",
            "Dawki's crystal-clear river is worth the 3-hour drive south of Shillong.",
            "Pack layers — hill weather changes fast even in summer.",
        ],
        "trivia": [
            "Khasi society is matrilineal — property and names pass through the mother.",
            "Cherrapunji once held the world record for annual rainfall: 26,470 mm in 1861.",
            "The Living Root Bridges of Meghalaya take 15–20 years to grow and can carry 50 people.",
        ],
        "cuisine": ["Jadoh", "Dohneiiong", "Pukhlein", "Tungrymbai", "Khasi tea"],
    },
    "mysuru": {
        "ideal_duration": "2 days",
        "languages": "Kannada, English",
        "heritage": (
            "The royal seat of the Wadiyar dynasty for over 500 years, Mysuru is a city of palaces — Amba Vilas "
            "(the main 'Mysore Palace') is the second-most-visited monument in India after the Taj Mahal. The "
            "city became a UNESCO Creative City for crafts and folk arts, famed for Mysore silk, sandalwood oil, "
            "the Mysore pak sweet, and the fiercely-defended Mysore Masala Dosa."
        ),
        "getting_there": (
            "Mysuru is 140 km from Bengaluru (3 hours by Vande Bharat train, or 3.5 by car on the new expressway). "
            "Mysuru's airport has limited connectivity; Bengaluru is the main gateway."
        ),
        "local_tips": [
            "Sunday nights the Palace is lit up by 97,000 bulbs — don't miss it if you're in town.",
            "Devaraja Market is for fresh flowers, incense and sandalwood oil — morning is best.",
            "Nandi Hill at the top of Chamundi Hill is a quick pilgrimage above the city.",
            "Try the original Mysore Masala Dosa at Mylari — tiny shop, legendary dosa.",
            "Dussehra (September–October) is Mysuru's grandest festival — the Palace comes alive for 10 days.",
        ],
        "trivia": [
            "Mysore Palace was rebuilt in 1912 after the original wooden palace burnt down in 1897.",
            "Mysore gave its name to Mysore Pak, Mysore Dosa, Mysore Peta and Mysore Silk.",
            "The city's silk-weaving tradition dates back to Tipu Sultan's 18th-century reign.",
        ],
        "cuisine": ["Mysore masala dosa", "Mysore pak", "Bisi bele bath", "Ragi mudde", "Filter coffee"],
    },
    "coorg": {
        "ideal_duration": "2–3 days",
        "languages": "Kodava, Kannada, English",
        "heritage": (
            "'Scotland of India' and India's coffee capital, Kodagu (Coorg) is a hill district of plantation "
            "estates in the Western Ghats. The Kodava community has its own distinct culture — martial, "
            "clan-based, with their own hunter-warrior traditions. Abbey Falls, Raja's Seat sunset point, and "
            "the Tibetan settlement at Bylakuppe (one of the largest outside Tibet) are the usual circuit."
        ),
        "getting_there": (
            "Closest airport is Mangalore (160 km) or Bengaluru (260 km). The drive from Bengaluru via Mysuru "
            "takes 5–6 hours. Many prefer the Mangalore drive for the Ghats scenery."
        ),
        "local_tips": [
            "Stay in a plantation homestay — far better than hotels in Madikeri town.",
            "The Bylakuppe Tibetan monasteries (especially Golden Temple) are humbling.",
            "The Dubare elephant camp lets you help bathe the elephants — go early morning.",
            "Try pandi curry and kadambuttu at a Kodava home — ask your homestay to arrange.",
            "Monsoon (July–Sept) makes everything stunningly green but also closes a lot of routes.",
        ],
        "trivia": [
            "Coorg produces around 60% of India's coffee.",
            "The Kodavas are the only community in India exempt from the Indian Arms Act — they can carry firearms by right.",
            "River Kaveri originates at Talakaveri in Coorg.",
        ],
        "cuisine": ["Pandi curry (pork)", "Kadambuttu", "Akki roti", "Noolputtu", "Coorgi coffee"],
    },
    "kaziranga": {
        "ideal_duration": "2 days",
        "languages": "Assamese, Hindi, English",
        "heritage": (
            "A UNESCO World Heritage Site and home to roughly two-thirds of the world's remaining one-horned "
            "rhinoceroses, Kaziranga National Park sprawls across 430 sq km of alluvial grassland on the "
            "southern bank of the Brahmaputra. Its 'Big Five' are rhino, tiger, elephant, water buffalo and "
            "swamp deer — all share the same habitat here, a rare conservation success."
        ),
        "getting_there": (
            "Fly to Guwahati (200 km) or Jorhat (97 km). Both airports have taxi services to Kaziranga. "
            "The park has four zones (Central, Western, Eastern, Burapahar) — Central has the highest rhino density."
        ),
        "local_tips": [
            "Book safari slots online via the Assam forest department — they sell out in peak season.",
            "Elephant safari (early morning) is 1 hour; jeep safari 2 hours.",
            "The park is closed in monsoon (May–October) due to flooding.",
            "Stay in Kohora area — most jeep safaris start from there.",
            "Wake early — all big sightings happen in the first hour of daylight.",
        ],
        "trivia": [
            "Kaziranga had 12 rhinos in 1908; today it has over 2,600.",
            "The park gets fully flooded by the Brahmaputra every monsoon — animals migrate uphill to Karbi Anglong.",
            "Kaziranga has the world's highest density of tigers — more than one tiger per square km.",
        ],
        "cuisine": ["Masor tenga", "Khar", "Duck with bamboo shoot", "Pitha", "Assamese thali"],
    },
    "khajuraho": {
        "ideal_duration": "1–2 days",
        "languages": "Hindi, Bundeli, English",
        "heritage": (
            "Built between 950 and 1050 CE by the Chandela kings, Khajuraho's 25 surviving temples (of an original "
            "85) are a UNESCO World Heritage Site famed for their sculptural exuberance — gods, goddesses, warriors, "
            "musicians, dancers and, yes, the much-photographed erotic panels that represent perhaps 10% of the total "
            "carving. The Western Group (Kandariya Mahadeva, Lakshmana) is the most intact."
        ),
        "getting_there": (
            "Khajuraho has its own airport with direct flights from Delhi and Varanasi. The train from Delhi "
            "(Khajuraho Express) runs overnight. Jhansi is the nearest major railhead if flying isn't an option."
        ),
        "local_tips": [
            "Hire a certified ASI guide at the gate — the iconography is layered.",
            "The Western Group is open sunrise to sunset; the Eastern and Southern Groups are smaller and quieter.",
            "The Sound-and-Light show at the Western Group is excellent — book an evening.",
            "The Khajuraho Dance Festival in February–March features classical dance against the temples.",
            "Combine with Bandhavgarh National Park for a tiger safari — a 4-hour drive away.",
        ],
        "trivia": [
            "Of the 85 original temples, only 25 survive — the rest were lost to forest.",
            "Only about 10% of the Khajuraho carvings are erotic; the rest show daily life and mythology.",
            "The Kandariya Mahadeva temple's spire represents Mount Kailash, Shiva's home.",
        ],
        "cuisine": ["Bundelkhandi thali", "Kadhi", "Baati-bafla", "Mawa bati", "Rasiya"],
    },
    "konark": {
        "ideal_duration": "1 day",
        "languages": "Odia, Hindi, English",
        "heritage": (
            "A 13th-century temple to the Sun god Surya, built in the form of a gigantic stone chariot with 24 "
            "intricately-carved wheels drawn by 7 horses. A UNESCO World Heritage Site, the Konark Sun Temple "
            "is the finest expression of Odisha's Kalinga architecture. The sun once rose directly through its "
            "main tower, striking a lodestone that is now lost."
        ),
        "getting_there": (
            "Konark is 65 km from Bhubaneswar (airport, 1.5h drive) and 35 km from Puri (which has the Jagannath "
            "Temple and Puri beach). Most travellers do all three as a 2-day loop."
        ),
        "local_tips": [
            "Go at sunrise — the east-facing temple glows gold.",
            "The Konark Museum next to the temple has fallen sculptures worth 30 minutes.",
            "The annual Konark Dance Festival in early December is India's premier classical-dance event.",
            "Combine with Chilika Lake (90 km south) for Irrawaddy dolphin spotting.",
            "The nearby Konark beach is beautiful but has strong currents — no swimming.",
        ],
        "trivia": [
            "The 24 wheels of the Sun Temple double as sundials — they tell time to the minute.",
            "The temple's main tower was 70m tall before it collapsed in the 16th century.",
            "Konark's temple was called the 'Black Pagoda' by European sailors because it was visible from the sea.",
        ],
        "cuisine": ["Dalma", "Pakhala", "Chhena poda", "Rasagola (Odia origin)", "Macha besara"],
    },
    "mahabalipuram": {
        "ideal_duration": "1 day",
        "languages": "Tamil, English",
        "heritage": (
            "A port city of the Pallava dynasty in the 7th and 8th centuries, Mahabalipuram (Mamallapuram) is a "
            "UNESCO-listed open-air gallery of rock-cut caves, structural temples, and monolithic rathas. The "
            "Shore Temple still stands with its feet in the Bay of Bengal; the Descent of the Ganges bas-relief "
            "is the world's largest, carved into a single rock face. The 2004 tsunami briefly exposed older, "
            "submerged temples in the sea."
        ),
        "getting_there": (
            "Chennai airport is a 90-minute drive down the East Coast Road. Mahabalipuram has no railway station; "
            "the nearest is Chengalpattu (30 km)."
        ),
        "local_tips": [
            "Go in the morning — the Shore Temple gets crowded by 11 AM.",
            "The stone-carving village across from the main site still practices Pallava-era techniques.",
            "Extend the trip with a swim at Covelong Beach, 10 km north.",
            "The mandapams on the hilltop are often overlooked — walk up.",
            "The DakshinaChitra museum, 40 km back towards Chennai, is a fine stop.",
        ],
        "trivia": [
            "The 2004 tsunami briefly exposed older temples buried in the sand — later re-covered.",
            "Mahabalipuram was the Pallavas' main port — ancient Roman coins have been found here.",
            "Krishna's Butter Ball — a 250-ton boulder — has balanced on a slope for 1,200 years.",
        ],
        "cuisine": ["Chettinad fish curry", "Pongal", "Idli-vada with sambar", "Filter coffee", "Seafood platter"],
    },
    "hampta": {
        "ideal_duration": "5 days",
        "languages": "Hindi, English",
        "heritage": (
            "A 4-day, moderate-difficulty trek that crosses the 4,270m Hampta Pass between the lush green Kullu "
            "Valley and the barren moonscape of Lahaul — one of India's most dramatic scenery-changes. The trail "
            "starts at Jobra, climbs through pine forests, meadows and glacial moraines, then descends into a "
            "stone-and-sky landscape with an optional overnight at Chandratal lake."
        ),
        "getting_there": (
            "All treks start from Manali — fly to Bhuntar or take the Volvo from Delhi. Most trek operators "
            "pick you up from Manali on day 1 and drop you back on day 4 or 5."
        ),
        "local_tips": [
            "Go June–September; snow blocks the pass otherwise.",
            "Pre-trek acclimatisation at Manali for a day is wise.",
            "Carry layers — pass day can swing from +15°C to −5°C.",
            "Book with Indiahikes, Trek The Himalayas or similar — solo crossings are not advisable.",
            "The Chandratal add-on day is worth it if weather holds.",
        ],
        "trivia": [
            "The pass sits at 4,270 m — about the height of the Matterhorn.",
            "Hampta is called a 'crossover trek' — you enter Kullu and exit in Lahaul.",
            "Shepherds take their flocks over this pass in summer, following millennia-old migration routes.",
        ],
        "cuisine": ["Trek camp meals", "Thukpa", "Instant noodles & chai", "Siddu at Manali", "Himachali thali"],
    },
    "mawlynnong": {
        "ideal_duration": "1 day (or 2 with roots)",
        "languages": "Khasi, English",
        "heritage": (
            "Tagged 'Asia's cleanest village' by Discover India magazine in 2003, Mawlynnong is a Khasi community "
            "of about 500 people who have built their reputation on waste management, matrilineal order, and the "
            "shocking cleanliness of their lanes. The Living Root Bridge at Riwai, 2 km away, has been "
            "slowly 'grown' by villagers across the river over decades."
        ),
        "getting_there": (
            "90 km (3.5 hours) from Shillong by road; a day trip from there is standard. Hire a cab or join a "
            "shared taxi from Shillong's Bara Bazaar."
        ),
        "local_tips": [
            "Bring (and carry away) your own water bottle — Mawlynnong wants to stay clean.",
            "Climb Nohwet Sky View for a view into Bangladesh.",
            "Pair with Dawki/Shnongpdeng for the crystal-clear Umngot river the next day.",
            "Weekend crowds can be heavy; weekday visits are gentler on the village.",
            "The Living Root Bridge at Nongriat (near Cherrapunji) is a bigger, more dramatic hike.",
        ],
        "trivia": [
            "The village has no litter bins — bamboo baskets line every path.",
            "Khasi homes here are built on stilts so the land below can breathe and soak monsoon water.",
            "Smoking and plastic bags are banned in the village.",
        ],
        "cuisine": ["Jadoh", "Dohneiiong", "Tungrymbai", "Nei lieh", "Khasi tea"],
    },
    "ziro": {
        "ideal_duration": "3–4 days",
        "languages": "Apatani, English, Hindi",
        "heritage": (
            "Home to the Apatani tribe for more than 500 years, the Ziro valley is a flat emerald basin surrounded "
            "by pine-covered hills in Arunachal Pradesh. The Apatanis are famous for their unique rice-cum-fish "
            "cultivation and, historically, the facial tattoos and nose plugs of the older women. The annual Ziro "
            "Festival of Music in September turns the valley into India's most atmospheric indie music gathering."
        ),
        "getting_there": (
            "Fly to Lilabari in Assam (115 km) or Guwahati (440 km, much longer drive). Inner Line Permit required "
            "for Indian citizens; book through your lodge or online. From Lilabari it's a 5-hour drive through "
            "winding Arunachal roads."
        ),
        "local_tips": [
            "The Ziro Festival of Music (September) is India's best indie festival — book a year ahead.",
            "Stay in an Apatani homestay to really see how the rice-fish farming works.",
            "Tarin fish farm, Meghna Cave temple and the Shiva Lingam are the local circuit.",
            "Carry cash — ATMs are patchy and connectivity dies 30 km out of Ziro.",
            "Indian citizens need an Inner Line Permit; foreign nationals need a Protected Area Permit.",
        ],
        "trivia": [
            "Ziro's rice paddies double as fish ponds — one of the world's oldest integrated farming systems.",
            "Ziro is on UNESCO's tentative list for World Heritage status.",
            "Apatani is the only tribe in Arunachal that traditionally did not practice shifting cultivation.",
        ],
        "cuisine": ["Apong (rice beer)", "Pike pila", "Smoked pork", "Boiled bamboo shoot", "Rice & fish curry"],
    },
}


# Category-level fallback templates so even destinations without hand-written entries render something useful.
TEMPLATE = {
    "heritage":  "A {cat_label} destination in {state}, {name} draws travellers for its history and architecture. "
                 "Many of its best-known sites date back centuries and remain in active use today.",
    "religious": "A {cat_label} destination in {state}, {name} is a place of pilgrimage with deep ritual and "
                 "architectural heritage. Mornings and festival days are the most atmospheric times to visit.",
    "adventure": "An {cat_label} playground in {state}, {name} is for travellers who come for the altitude, the "
                 "trails and the thin, sharp air. Acclimatise before pushing further and travel in season.",
    "nature":    "A {cat_label} corner of {state}, {name} sits in some of India's richest landscapes. Early "
                 "mornings reward with wildlife, mist and the best light for photos.",
    "beach":     "A {cat_label} escape in {state}, {name} stitches coastline, coconut groves and lazy seaside "
                 "cafes together. Dry season (roughly November to March) is prime time.",
    "hills":     "A {cat_label} retreat in {state}, {name} is the kind of hill town built for slow mornings, "
                 "misty afternoons and long walks in pine or tea country.",
    "city":      "A {cat_label} in {state}, {name} balances old quarters and new ambition — markets, museums, "
                 "a food scene worth building a trip around.",
    "cultural":  "A {cat_label} destination in {state}, {name} is where craft, cuisine and community stand "
                 "front and centre. Visit a market, see a performance, stay with a local family.",
    "desert":    "A {cat_label} landscape in {state}, {name} offers the big-sky silence of India's arid west. "
                 "Dawn and dusk are magical; midday is best spent indoors.",
}
GENERIC_TIPS = [
    "Travel in the recommended season — off-season can mean closed attractions or hostile weather.",
    "Carry cash for small shops and rural pockets; card acceptance is uneven away from cities.",
    "Dress modestly for temples and villages — covered shoulders and knees are expected.",
    "Try at least one hand-cooked local meal; street food here is often the real cuisine.",
    "Respect photography etiquette — always ask before photographing people, rituals or wildlife.",
]
GENERIC_TRIVIA = [
    "Every state in India has its own calendar of festivals — ask locals what's on the week you're visiting.",
    "Indian time zones are all one — IST is UTC+5:30, no daylight saving, no exceptions.",
]
GENERIC_GETTING = (
    "Reach via the nearest major airport or railway station listed in the city write-up above. Within the "
    "destination, auto-rickshaws and ride-hailing (Ola, Uber) work in the big cities; shared taxis or hired "
    "cars work better in smaller towns and hill routes."
)


class Command(BaseCommand):
    help = "Populate heritage / tips / trivia / cuisine fields on all destinations."

    def handle(self, *args, **kwargs):
        updated = 0
        for dest in Destination.objects.select_related("state").all():
            data = None
            for key, entry in DATA.items():
                if dest.slug.startswith(key):
                    data = entry
                    break
            cat_label = dest.get_category_display().lower()
            state_name = dest.state.name

            if data:
                dest.heritage = data.get("heritage", dest.heritage)
                dest.getting_there = data.get("getting_there", dest.getting_there)
                dest.local_tips = data.get("local_tips", dest.local_tips) or GENERIC_TIPS
                dest.trivia = data.get("trivia", dest.trivia) or GENERIC_TRIVIA
                dest.ideal_duration = data.get("ideal_duration", dest.ideal_duration)
                dest.languages = data.get("languages", dest.languages)
                dest.cuisine = data.get("cuisine", dest.cuisine)
            else:
                # Category-based fallback, better than empty
                tpl = TEMPLATE.get(dest.category, TEMPLATE["heritage"])
                if not dest.heritage:
                    dest.heritage = tpl.format(cat_label=cat_label, state=state_name, name=dest.name)
                if not dest.getting_there:
                    dest.getting_there = GENERIC_GETTING
                if not dest.local_tips:
                    dest.local_tips = GENERIC_TIPS
                if not dest.trivia:
                    dest.trivia = GENERIC_TRIVIA
                if not dest.ideal_duration:
                    dest.ideal_duration = "2–3 days"
                if not dest.languages:
                    dest.languages = "Hindi, English, local"

            dest.save()
            updated += 1
        self.stdout.write(self.style.SUCCESS(f"[ok] enriched {updated} destinations"))
