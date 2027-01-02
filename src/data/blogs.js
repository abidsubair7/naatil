import { places } from './places.js';

const pickPlace = (id) => places.find((p) => p.id === id) || null;

export const blogPosts = [
  {
    slug: 'best-time-to-visit-kerala-season-guide',
    title: 'Best Time to Visit Kerala: Complete Season, Monsoon & Winter Guide (2027)',
    metaDescription:
      'Discover the best time to visit Kerala by season and district. Plan your 2027 trip across Munnar hills, Alappuzha backwaters, beaches, and monsoon waterfalls.',
    keywords: [
      'best time to visit Kerala',
      'Kerala travel guide 2027',
      'Kerala monsoon travel',
      'Kerala winter itinerary',
      'places to visit in Kerala',
    ],
    category: 'Travel Guide',
    readTime: '6 min read',
    publishedAt: '2027-01-02',
    coverImage: pickPlace(1)?.image || '/illustrations/hero-kerala.jpg',
    excerpt:
      'Whether you want misty tea estates in Idukki, golden beaches in Varkala, or dramatic monsoon waterfalls, timing your Kerala trip by season makes all the difference.',
    sections: [
      {
        heading: 'Winter in Kerala (October to February) — Peak Season',
        body: 'October through February is widely considered the best time to visit Kerala. Temperatures stay comfortable between 18°C and 30°C across coastal towns like Fort Kochi, Varkala, and Kovalam, while hill stations such as Munnar, Kanthalloor, and Wayanad enjoy crisp, misty mornings ideal for trekking and sightseeing.',
      },
      {
        heading: 'Summer Escape to the Western Ghats (March to May)',
        body: 'While coastal districts warm up in April and May, high-altitude retreats like Vagamon, Kolukkumalai, Nelliyampathy, and Ramakkalmedu remain refreshingly cool. Early morning wildlife safaris at Periyar Tiger Reserve and Parambikulam are especially rewarding during dry summer months.',
      },
      {
        heading: 'Monsoon Magic & Waterfalls (June to September)',
        body: 'The southwest monsoon transforms Kerala into a lush emerald landscape. Waterfalls including Athirappilly, Vazhachal, Cheeyappara, Adyanpara, and Palaruvi roar at full volume. Always check local weather advisories and forest department alerts before heading into hilly or waterfall trails.',
      },
    ],
    faqs: [
      {
        q: 'Which month is best for a Kerala trip?',
        a: 'November, December, and January offer the best all-round weather for beaches, backwaters, and hill stations across all 14 districts.',
      },
      {
        q: 'Is Kerala safe to visit during monsoon?',
        a: 'Yes, backwaters and Ayurvedic retreats are wonderful in monsoon, though travellers should check IMD weather alerts before visiting forest waterfalls or high ghat roads.',
      },
    ],
    relatedPlaceIds: [1, 41, 44, 52],
  },
  {
    slug: 'munnar-kanthalloor-3-day-itinerary',
    title: 'Munnar & Kanthalloor 3-Day Itinerary: Misty Hills, Waterfalls & Apple Farms',
    metaDescription:
      'A complete 3-day Munnar and Kanthalloor travel itinerary in Idukki, Kerala covering Eravikulam, Mattupetty Dam, Top Station, Suryanelli, and fruit orchards.',
    keywords: [
      'Munnar 3 day itinerary',
      'Kanthalloor travel guide',
      'Idukki tourist places',
      'Munnar to Kanthalloor route',
    ],
    category: 'Itineraries',
    readTime: '7 min read',
    publishedAt: '2027-01-02',
    coverImage: pickPlace(15)?.image || '/illustrations/hero-kerala.jpg',
    excerpt:
      'Pair Munnar’s iconic tea valleys with Kanthalloor’s quiet apple and strawberry orchards on a scenic 3-day road trip through Idukki.',
    sections: [
      {
        heading: 'Day 1: Waterfalls on the Ghat Road & Munnar Tea Estates',
        body: 'Start early from Kochi or Ernakulam and pause at Cheeyappara and Valara Waterfalls along the scenic climb into Idukki. Spend your afternoon exploring Pothamedu View Point and misty tea slopes around Devikulam.',
      },
      {
        heading: 'Day 2: Eravikulam National Park, Mattupetty & Top Station',
        body: 'Book morning entry for Eravikulam National Park to spot the endangered Nilgiri Tahr against sweeping views of Anamudi. Continue past Mattupetty Dam, Echo Point, and Kundala Lake up to Top Station on the Kerala–Tamil Nadu border.',
      },
      {
        heading: 'Day 3: Kanthalloor Fruit Farms & Marayoor Sandalwood Valley',
        body: 'Drive north through Marayoor’s natural sandalwood forests to Kanthalloor. Known for cool mountain air and terraced farms growing apples, strawberries, and passion fruit, Kanthalloor offers peaceful village walks far from weekend crowds.',
      },
    ],
    faqs: [
      {
        q: 'How far is Kanthalloor from Munnar?',
        a: 'Kanthalloor is roughly 50 km from Munnar town, taking about 1.5 to 2 hours via Marayoor.',
      },
      {
        q: 'How many days are enough for Munnar and Kanthalloor?',
        a: 'Three days is ideal to cover Munnar’s viewpoints, Eravikulam, and a relaxed stay in Kanthalloor.',
      },
    ],
    relatedPlaceIds: [1, 15, 16, 18],
  },
  {
    slug: 'kerala-backwaters-alappuzha-kumarakom-guide',
    title: 'Kerala Backwaters Guide: Alappuzha, Kuttanad, Munroe Island & Kumarakom',
    metaDescription:
      'Explore Kerala’s famous backwaters beyond houseboats — from Punnamada Lake and Kuttanad paddy fields in Alappuzha to Munroe Island and Kumarakom.',
    keywords: [
      'Kerala backwaters guide',
      'Alappuzha houseboat',
      'Munroe Island canoe tour',
      'Kumarakom bird sanctuary',
      'Kuttanad Kerala',
    ],
    category: 'Backwaters',
    readTime: '5 min read',
    publishedAt: '2027-01-02',
    coverImage: pickPlace(68)?.image || '/illustrations/hero-kerala.jpg',
    excerpt:
      'From narrow sunrise shikara canals on Munroe Island to vast emerald rice paddies in Kuttanad, discover how to experience Kerala’s backwaters like a local.',
    sections: [
      {
        heading: 'Alappuzha, Punnamada Lake & Kuttanad',
        body: 'Alappuzha (Alleppey) is the classic gateway to Kerala’s backwater network. Cruise past Kuttanad’s below-sea-level paddy fields, watch village life along palm-lined bunds, and pair your evening with golden sunsets at Alappuzha Beach or Marari Beach.',
      },
      {
        heading: 'Kumarakom & Vembanad Lake',
        body: 'Across Vembanad Lake in Kottayam district, Kumarakom offers quieter lakeside stays and morning walks through the Kumarakom Bird Sanctuary, home to migratory herons, egrets, and kingfishers.',
      },
      {
        heading: 'Munroe Island & Ashtamudi Lake in Kollam',
        body: 'For narrow mangrove tunnels and traditional hand-rowed canoes, head south to Munroe Island where the Kallada River meets Ashtamudi Lake. Early morning rides reveal coir-spinning villages and calm reflections.',
      },
    ],
    faqs: [
      {
        q: 'Which is better: Alappuzha or Kumarakom?',
        a: 'Alappuzha is lively with classic houseboats and beaches nearby, while Kumarakom is quieter and ideal for birdwatching and lakeside resorts.',
      },
    ],
    relatedPlaceIds: [68, 52, 74, 99],
  },
  {
    slug: 'hidden-gems-north-kerala-kannur-kasaragod-wayanad',
    title: 'Hidden Gems of North Kerala: Wayanad, Kannur & Kasaragod Offbeat Spots',
    metaDescription:
      'Uncover North Kerala’s best offbeat destinations including Valiyaparamba Backwaters, Kavvayi, Ranipuram, Paithalmala, Bekal Fort, and Wayanad.',
    keywords: [
      'North Kerala tourist places',
      'hidden gems in Kerala',
      'Kannur places to visit',
      'Kasaragod tourism',
      'Wayanad offbeat spots',
    ],
    category: 'Offbeat',
    readTime: '6 min read',
    publishedAt: '2027-01-02',
    coverImage: pickPlace(43)?.image || '/illustrations/hero-kerala.jpg',
    excerpt:
      'Travel north of Kozhikode to discover uncrowded backwaters, dramatic coastal forts, drive-in beaches, and misty grassland treks.',
    sections: [
      {
        heading: 'Kasaragod: Bekal Fort, Ranipuram & Valiyaparamba',
        body: 'Kerala’s northernmost district blends the sweeping sea-facing bastions of Bekal Fort and Chandragiri Fort with tranquil backwater cruises at Valiyaparamba and misty ridge treks in Ranipuram.',
      },
      {
        heading: 'Kannur: Muzhappilangad, Kavvayi & Paithalmala',
        body: 'Drive along the firm sands of Muzhappilangad Drive-in Beach, kayak through the islands of Kavvayi Backwaters, or hike up to Paithalmala’s high-altitude grasslands and Kottiyoor forests.',
      },
      {
        heading: 'Wayanad: Kuruva Island, Edakkal Caves & Banasura',
        body: 'Wayanad balances ancient Stone Age petroglyphs at Edakkal Caves with bamboo-raft crossings at Kuruva Island, Pookode Lake, Chembra Peak, and Soochipara Falls.',
      },
    ],
    faqs: [
      {
        q: 'What are the best hidden gems in North Kerala?',
        a: 'Valiyaparamba Backwaters, Kavvayi Backwaters, Ranipuram, Paithalmala, and Madayipara are among the finest offbeat spots in North Kerala.',
      },
    ],
    relatedPlaceIds: [43, 2, 3, 49],
  },
  {
    slug: 'top-waterfalls-in-kerala-monsoon-travel-tips',
    title: 'Top Waterfalls in Kerala & Essential Monsoon Travel Safety Tips',
    metaDescription:
      'Explore Kerala’s most scenic waterfalls including Athirappilly, Vazhachal, Soochipara, Palaruvi, Adyanpara, and Thusharagiri with practical safety tips.',
    keywords: [
      'waterfalls in Kerala',
      'Athirappilly Waterfalls',
      'Soochipara Falls Wayanad',
      'Palaruvi Waterfalls',
      'Kerala waterfall safety',
    ],
    category: 'Waterfalls',
    readTime: '5 min read',
    publishedAt: '2027-01-02',
    coverImage: pickPlace(41)?.image || '/illustrations/hero-kerala.jpg',
    excerpt:
      'From the roaring 80-foot drop at Athirappilly to forest cascades in Wayanad, Malappuram, and Kollam — here is where to see Kerala’s best waterfalls safely.',
    sections: [
      {
        heading: 'Iconic Cascades: Athirappilly, Vazhachal & Palaruvi',
        body: 'Athirappilly and neighboring Vazhachal in Thrissur showcase the full force of the Chalakudy River surrounded by Sholayar forests. Further south in Kollam, Palaruvi Waterfalls tumbles 300 feet through dense woodland.',
      },
      {
        heading: 'Malabar & High-Range Gems',
        body: 'North Kerala features Adyanpara in Malappuram, Thusharagiri in Kozhikode, and Soochipara Falls in Wayanad, while Idukki’s Thommankuthu, Cheeyappara, and Valara dot the Western Ghats.',
      },
      {
        heading: 'Essential Safety Tips',
        body: 'Always wear grippy footwear on wet granite, stay behind safety ropes during heavy rains, avoid entering strong currents, and confirm forest entry timings before 4:00 PM.',
      },
    ],
    faqs: [
      {
        q: 'Which is the largest waterfall in Kerala?',
        a: 'Athirappilly Waterfalls in Thrissur district is the largest and most famous waterfall in Kerala.',
      },
    ],
    relatedPlaceIds: [41, 61, 64, 9],
  },
  {
    slug: 'kochi-fort-kochi-heritage-walking-guide',
    title: 'Fort Kochi & Mattancherry Heritage Guide: History, Beaches & Local Food',
    metaDescription:
      'Plan a heritage day in Kochi covering Fort Kochi Chinese fishing nets, Mattancherry Palace, Paradesi Synagogue, Bolgatty Island, and Cherai Beach.',
    keywords: [
      'Fort Kochi places to visit',
      'Kochi heritage walk',
      'Mattancherry Palace',
      'Paradesi Synagogue Kochi',
      'Ernakulam tourism',
    ],
    category: 'Heritage',
    readTime: '5 min read',
    publishedAt: '2027-01-02',
    coverImage: pickPlace(46)?.image || '/illustrations/hero-kerala.jpg',
    excerpt:
      'Walk through centuries of spice-trade history, Dutch palaces, Jewish heritage streets, and breezy Arabian Sea sunsets in Ernakulam.',
    sections: [
      {
        heading: 'Morning in Mattancherry & Jew Town',
        body: 'Begin at Mattancherry Palace (Dutch Palace) to admire traditional Kerala murals, then stroll through spice-scented lanes to the 1568 Paradesi Synagogue and Indo-Portuguese Museum.',
      },
      {
        heading: 'Afternoon Ferry & Fort Kochi Waterfront',
        body: 'Catch a harbor ferry past Willingdon and Bolgatty Islands before arriving at Fort Kochi’s iconic Chinese fishing nets at golden hour. End with fresh seafood or Kerala meals at local cafes.',
      },
      {
        heading: 'Coastal Extension to Vypeen & Cherai',
        body: 'If you have an extra half-day, cross to Vypeen Island for calm evening waves at Kuzhippilly and Cherai Beach.',
      },
    ],
    faqs: [
      {
        q: 'Can you cover Fort Kochi and Mattancherry in one day?',
        a: 'Yes, Fort Kochi and Mattancherry are close together and can be comfortably explored on foot or by auto-rickshaw in one full day.',
      },
    ],
    relatedPlaceIds: [46, 56, 80, 122],
  },
];
