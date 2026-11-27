import type { AcademicStage, FacilityItem, GalleryItem, NoticeItem } from '../types';

export const SCHOOL_INFO = {
  nameEn: 'Shri Balwar Gramin Inter College',
  nameHi: 'श्री बालवर ग्रामीण इंटर कॉलेज',
  locationEn: 'Karanpur, Azamgarh, Uttar Pradesh, India',
  locationHi: 'करनपुर, आज़मगढ़, उत्तर प्रदेश, भारत',
  postalCode: '276128',
  taglineEn: 'Quality Education, Bright Future',
  taglineHi: 'शिक्षा, संस्कार और सफलता की ओर एक कदम',
  subTaglineEn: 'Nurturing Young Minds from Nursery to Class 12 in a disciplined, value-rich environment',
  subTaglineHi: 'नर्सरी से कक्षा 12 तक अनुशासित और संस्कारयुक्त वातावरण में विद्यार्थियों का समग्र विकास',
  levelEn: 'Nursery to Class 12',
  levelHi: 'नर्सरी से कक्षा 12वीं तक',
  
  // Official placeholders - explicitly marked for school administration to update
  affiliationBadgeEn: 'Recognized Secondary & Senior Secondary College (Affiliation details editable)',
  affiliationBadgeHi: 'मान्यता प्राप्त माध्यमिक एवं उच्चतर माध्यमिक विद्यालय (संबद्धता विवरण संपादन योग्य)',
  
  contact: {
    phone: '+91 9452617860',
    email: 'shashiyadav9452617860@gmail.com',
    officeHoursEn: 'Monday to Saturday: 8:00 AM - 2:00 PM',
    officeHoursHi: 'सोमवार से शनिवार: सुबह 8:00 से दोपहर 2:00 बजे तक',
    addressEn: 'Village & Post: Karanpur, District: Azamgarh, Uttar Pradesh, PIN - 276128',
    addressHi: 'ग्राम व पोस्ट: करनपुर, जनपद: आज़मगढ़, उत्तर प्रदेश, पिन - 276128',
    mapCoordinates: {
      lat: 26.0688,
      lng: 83.1837,
      googleMapsSearchUrl: 'https://maps.google.com/?q=Karanpur,+Azamgarh,+Uttar+Pradesh',
      googleMapsEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d115162.72304886616!2d83.11181284534707!3d26.069176378456245!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3991b72e50efb925%3A0x63c0a4b0d0999587!2sAzamgarh%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin'
    }
  },

  managerDesk: {
    titleEn: "Manager's Desk & Vision",
    titleHi: "प्रबंधक एवं संचालक का संदेश",
    nameEn: "Shri Shashi Prakash Yadav",
    nameHi: "श्री शशि प्रकाश यादव",
    roleEn: "Owner / Manager",
    roleHi: "प्रबंधक / संचालक",
    designationEn: "Owner & Manager (Managing Director)",
    designationHi: "प्रबंधक एवं संचालक (मैनेजिंग डायरेक्टर)",
    collegeEn: "Shri Balwar Gramin Inter College",
    collegeHi: "श्री बालवर ग्रामीण इंटर कॉलेज",
    image: "/images/owner_portrait.jpg",
    quoteEn: "True education ignites character, discipline, and unlocks the boundless potential of our rural youth.",
    quoteHi: "सच्ची शिक्षा वही है जो चरित्र निर्माण करे, अनुशासन सिखाए और ग्रामीण युवाओं के सपनों को नई उड़ान दे।",
    messageEn: `It gives me profound joy and pride to welcome you to Shri Balwar Gramin Inter College, Karanpur, Azamgarh. Our dedicated mission is to ensure that children from our rural community receive world-class education rooted in timeless cultural values. From Nursery to Class 12, we instill discipline, academic rigor, and leadership so our students excel in competitive board examinations and become upright, visionary citizens. We are deeply committed to nurturing every child's intellect and character.`,
    messageHi: `श्री बालवर ग्रामीण इंटर कॉलेज, करनपुर, आज़मगढ़ के प्रांगण में आप सभी का हार्दिक स्वागत है। हमारा दृढ़ संकल्प है कि ग्रामीण परिवेश के प्रत्येक बालक एवं बालिका को उच्च कोटि की गुणवत्तापूर्ण और संस्कारयुक्त शिक्षा उपलब्ध हो। नर्सरी से 12वीं तक की शिक्षा के माध्यम से हम विद्यार्थियों में अनुशासन, कठिन परिश्रम और स्वावलंबन के बीज बोते हैं ताकि वे बोर्ड परीक्षाओं में सर्वोच्च स्थान प्राप्त करें और राष्ट्र सेवा में योगदान दें। हम प्रत्येक छात्र के सर्वांगीण विकास के लिए पूर्णतः समर्पित हैं।`,
    keyPillars: [
      { en: 'Moral Integrity & Discipline', hi: 'अनुशासन एवं चारित्रिक शुद्धता' },
      { en: 'Excellence from Nursery to 12th', hi: 'नर्सरी से 12वीं तक समग्र शैक्षणिक गुणवत्ता' },
      { en: 'Empowering Rural Azamgarh', hi: 'ग्रामीण आज़मगढ़ की प्रतिभाओं को उच्च अवसर' },
      { en: 'Direct Mentorship & Guidance', hi: 'सतत मार्गदर्शन एवं प्रेरणा' },
    ]
  },

  principalDesk: {
    titleEn: "Principal's Desk",
    titleHi: 'प्रधानाचार्य का संदेश',
    nameEn: '[Name of the Principal - Editable]',
    nameHi: '[प्रधानाचार्य का नाम - संपादन योग्य]',
    designationEn: 'Principal, Shri Balwar Gramin Inter College',
    designationHi: 'प्रधानाचार्य, श्री बालवर ग्रामीण इंटर कॉलेज',
    messageEn: `Welcome to Shri Balwar Gramin Inter College, Karanpur, Azamgarh. Our dedicated mission is to impart purposeful, value-based education that combines academic rigor with high moral values. We believe every student in our rural and suburban community has extraordinary potential. Through dedicated guidance, disciplined classrooms, modern teaching techniques, and supportive faculty, we prepare our students to excel in board examinations, higher studies, and life. We invite all parents to partner with us in shaping a brilliant future for your children.`,
    messageHi: `श्री बालवर ग्रामीण इंटर कॉलेज, करनपुर, आज़मगढ़ में आपका हार्दिक स्वागत है। हमारा ध्येय ग्रामीण एवं उपनगरीय क्षेत्र के प्रत्येक छात्र-छात्रा को उत्कृष्ट एवं संस्कारयुक्त शिक्षा प्रदान करना है। हम विद्यार्थियों में अनुशासन, कर्तव्यनिष्ठा और वैज्ञानिक दृष्टिकोण विकसित करने के लिए निरंतर प्रयासरत हैं। योग्य शिक्षकों के मार्गदर्शन, आधुनिक संसाधनों और निरंतर अभ्यास से हमारे विद्यार्थी बोर्ड परीक्षाओं और जीवन के प्रत्येक क्षेत्र में सफलता प्राप्त करते हैं। हम सभी अभिभावकों का इस ज्ञान-यात्रा में सहभागिता के लिए अभिनंदन करते हैं।`
  },

  aboutSchool: {
    introEn: `Shri Balwar Gramin Inter College is a premier rural educational institution situated in Karanpur, Azamgarh, Uttar Pradesh. Dedicated to serving the educational aspirations of the region, the college provides comprehensive learning from Nursery through Class 12. Founded to bring quality, affordable, and transformative education to the doorstep of rural and suburban families, the institution focuses on strong foundational literacy, scientific inquiry, moral integrity, and leadership qualities.`,
    introHi: `श्री बालवर ग्रामीण इंटर कॉलेज, करनपुर, आज़मगढ़, उत्तर प्रदेश का एक प्रमुख शिक्षण संस्थान है। यह संस्था क्षेत्र के विद्यार्थियों को नर्सरी से लेकर 12वीं कक्षा तक की संपूर्ण, गुणवत्तापूर्ण और संस्कारयुक्त शिक्षा उपलब्ध कराने के लिए समर्पित है। ग्रामीण प्रतिभाओं को अवसर प्रदान करने और उन्हें उच्च शिक्षा व प्रतियोगी परीक्षाओं के योग्य बनाने के उद्देश्य से विद्यालय सतत कार्यरत है।`,
    historyPlaceholderEn: `Note: The institution's establishment year, historical milestones, and official registration numbers can be configured and updated here by the school administration without altering the codebase layout.`,
    historyPlaceholderHi: `नोट: विद्यालय की स्थापना का वर्ष, ऐतिहासिक उपलब्धियां एवं आधिकारिक पंजीकरण संख्या विद्यालय प्रशासन द्वारा यहां आसानी से अद्यतित की जा सकती हैं।`,
    visionEn: `To empower young minds with sound knowledge, moral integrity, and practical skills, preparing them to be responsible citizens, innovators, and leaders of tomorrow.`,
    visionHi: `प्रत्येक छात्र को ज्ञान, संस्कार और आधुनिक कौशल से संपन्न बनाकर समाज और राष्ट्र के नव-निर्माण में योगदान देने वाले आदर्श नागरिक बनाना।`,
    missionEn: `To provide accessible, high-standard schooling from Nursery to Class 12 in Karanpur and surrounding areas, blending academic excellence with character development, sports, and cultural heritage.`,
    missionHi: `करनपुर एवं आस-पास के क्षेत्रों में नर्सरी से 12वीं तक उत्कृष्ट एवं सुलभ शिक्षा प्रदान करना तथा शिक्षा के साथ-साथ चरित्र निर्माण, खेलकूद और सांस्कृतिक मूल्यों का विकास करना।`,
    values: [
      {
        titleEn: 'Discipline & Conduct',
        titleHi: 'अनुशासन एवं सदाचार',
        descEn: 'Fostering punctuality, mutual respect, and ethical behavior in every daily activity.',
        descHi: 'समय की पाबंदी, आपसी सम्मान और दैनिक जीवन में नैतिक आचरण का अभ्यास।'
      },
      {
        titleEn: 'Academic Excellence',
        titleHi: 'शैक्षणिक उत्कृष्टता',
        descEn: 'Rigorous curriculum, periodic assessments, and focused mentoring for board exams.',
        descHi: 'गहन पाठ्यक्रम अध्ययन, समय-समय पर टेस्ट एवं बोर्ड परीक्षाओं की मजबूत तैयारी।'
      },
      {
        titleEn: 'Holistic Character Development',
        titleHi: 'सर्वांगीण विकास',
        descEn: 'Equal emphasis on moral education, cultural appreciation, and physical fitness.',
        descHi: 'नैतिक शिक्षा, भारतीय संस्कृति के प्रति सम्मान और खेल-कूद पर समान बल।'
      },
      {
        titleEn: 'Rural Empowerment',
        titleHi: 'ग्रामीण सशक्तिकरण',
        descEn: 'Bridging the rural-urban education gap with modern tools and dedicated educators.',
        descHi: 'आधुनिक शिक्षण विधियों और कर्मठ शिक्षकों द्वारा ग्रामीण प्रतिभाओं को नई उड़ान देना।'
      }
    ]
  }
};

export const QUICK_STATS = [
  { value: 'Nursery - 12', labelEn: 'Comprehensive Grades', labelHi: 'व्यापक कक्षाएं', subEn: 'Early childhood to Senior Secondary', subHi: 'प्रारंभिक से उच्चतर माध्यमिक' },
  { value: '100%', labelEn: 'Dedication to Learning', labelHi: 'समर्पित शिक्षण', subEn: 'Passionate and caring educators', subHi: 'योग्य एवं अनुभवी शिक्षक' },
  { value: 'Safe & Clean', labelEn: 'Peaceful Campus', labelHi: 'सुरक्षित परिसर', subEn: 'Green & disciplined environment', subHi: 'शांत एवं हरा-भरा वातावरण' },
  { value: 'Affordable', labelEn: 'Inclusive Education', labelHi: 'सुलभ शिक्षा', subEn: 'Quality schooling for all families', subHi: 'सभी परिवारों के लिए सुलभ' },
];

export const ACADEMIC_STAGES: AcademicStage[] = [
  {
    id: 'pre-primary',
    titleEn: 'Pre-Primary Wing',
    titleHi: 'पूर्व-प्राथमिक खंड',
    gradesEn: 'Nursery, LKG, UKG',
    gradesHi: 'नर्सरी, एल.के.जी., यू.के.जी.',
    ageGroup: 'Ages 3 - 5 Years',
    overviewEn: 'A joyful, nurturing, play-way environment designed to stimulate early cognitive development, language discovery, phonics, and socialization.',
    overviewHi: 'खेल-खेल में आनंददायक शिक्षण वातावरण, जहां बच्चों में प्रारंभिक भाषा, गिनती, रचनात्मकता और सामाजिक व्यवहार का सहज विकास होता है।',
    subjectsEn: ['English Alphabets & Phonics', 'Hindi Varnamala', 'Numbers & Basic Math', 'Rhymes & Storytelling', 'Art, Coloring & Craft', 'General Environmental Awareness'],
    subjectsHi: ['अंग्रेजी वर्णमाला एवं ध्वनियाँ', 'हिंदी वर्णमाला एवं शब्द ज्ञान', 'गिनती एवं प्रारंभिक गणित', 'बालगीत एवं प्रेरक कहानियां', 'चित्रकला एवं क्राफ्ट', 'सामान्य पर्यावरण परिचय'],
    highlightsEn: ['Safe, child-friendly classrooms', 'Activity-based sensory learning', 'Caring foundational educators', 'Story sessions & moral values'] ,
    highlightsHi: ['सुरक्षित एवं बाल-अनुकूल कक्षा कक्ष', 'गतिविधि आधारित शिक्षण', 'स्नेहमयी व समर्पित शिक्षिकाएं', 'कहानियों के माध्यम से संस्कार']
  },
  {
    id: 'primary',
    titleEn: 'Primary Wing',
    titleHi: 'प्राथमिक खंड',
    gradesEn: 'Classes 1 to 5',
    gradesHi: 'कक्षा 1 से 5',
    ageGroup: 'Ages 6 - 10 Years',
    overviewEn: 'Building foundational strength in reading, mathematical operations, scientific curiosity, handwriting, and cooperative habits.',
    overviewHi: 'पठन-पाठन, गणितीय संक्रियाओं, वैज्ञानिक जिज्ञासा, सुलेख और नैतिक आदतों की सुदृढ़ नींव तैयार करने पर केंद्रित प्राथमिक शिक्षा।',
    subjectsEn: ['Hindi Literature & Vyakaran', 'English Reading & Writing', 'Mathematics', 'Environmental Studies (EVS)', 'General Knowledge (GK)', 'Drawing & Physical Education'],
    subjectsHi: ['हिंदी साहित्य एवं व्याकरण', 'अंग्रेजी भाषा एवं पठन', 'गणित', 'पर्यावरण अध्ययन (EVS)', 'सामान्य ज्ञान (GK)', 'चित्रकला एवं शारीरिक शिक्षा'],
    highlightsEn: ['Individual student attention', 'Daily handwriting & reading drills', 'Basic mental arithmetic', 'Regular parent-teacher feedback'],
    highlightsHi: ['प्रत्येक छात्र पर व्यक्तिगत ध्यान', 'प्रतिदिन सुलेख एवं वाचन अभ्यास', 'मौखिक गणित का अभ्यास', 'अभिभावक-शिक्षक संवाद']
  },
  {
    id: 'upper-primary',
    titleEn: 'Upper Primary Wing',
    titleHi: 'उच्च प्राथमिक खंड (मिडिल स्कूल)',
    gradesEn: 'Classes 6 to 8',
    gradesHi: 'कक्षा 6 से 8',
    ageGroup: 'Ages 11 - 13 Years',
    overviewEn: 'Transitioning from basic concepts to analytical reasoning, scientific fundamentals, social sciences, and language proficiency.',
    overviewHi: 'प्राथमिक से आगे बढ़कर विश्लेषणात्मक चिंतन, विज्ञान के मूलभूत सिद्धांतों, सामाजिक अध्ययन और भाषा पर मजबूत पकड़ का विकास।',
    subjectsEn: ['Hindi & Sanskrit', 'English Language & Comprehension', 'Mathematics (Algebra, Geometry, Arithmetic)', 'General Science (Physics, Chemistry, Biology)', 'Social Science (History, Civics, Geography)', 'Computer Basics & Drawing'],
    subjectsHi: ['हिंदी एवं संस्कृत', 'अंग्रेजी भाषा एवं व्याकरण', 'गणित (अंकगणित, बीजगणित, रेखागणित)', 'सामान्य विज्ञान (भौतिकी, रसायन, जीव विज्ञान)', 'सामाजिक विज्ञान (इतिहास, नागरिक शास्त्र, भूगोल)', 'कंप्यूटर ज्ञान एवं कला'],
    highlightsEn: ['Science practical demonstrations', 'Weekly quizzes & moral assemblies', 'Sports, yoga, and physical drills', 'Introduction to digital literacy'],
    highlightsHi: ['प्रायोगिक विज्ञान प्रदर्शन', 'साप्ताहिक सामान्य ज्ञान प्रश्नोत्तरी', 'खेलकूद, योग एवं व्यायाम', 'डिजिटल व कंप्यूटर साक्षरता']
  },
  {
    id: 'secondary',
    titleEn: 'Secondary Wing',
    titleHi: 'माध्यमिक खंड (हाई स्कूल)',
    gradesEn: 'Classes 9 and 10',
    gradesHi: 'कक्षा 9 एवं 10',
    ageGroup: 'Ages 14 - 15 Years',
    overviewEn: 'Intensive academic training and conceptual mastery preparing students for high school board examinations and future educational pathways.',
    overviewHi: 'हाई स्कूल बोर्ड परीक्षा की पुख्ता तैयारी हेतु गहन विषय अध्ययन, निरंतर टेस्ट सीरीज और व्यक्तिगत मार्गदर्शन।',
    subjectsEn: ['Hindi', 'English', 'Mathematics', 'Science (Theory + Practical)', 'Social Science', 'Computer / Art / Additional Subject'],
    subjectsHi: ['हिंदी', 'अंग्रेजी', 'गणित', 'विज्ञान (सैद्धांतिक एवं प्रयोगात्मक)', 'सामाजिक विज्ञान', 'कंप्यूटर / चित्रकला / वैकल्पिक विषय'],
    highlightsEn: ['Comprehensive syllabus coverage ahead of time', 'Previous year question paper practice', 'Doubt clearing and remedial sessions', 'Career orientation and guidance'],
    highlightsHi: ['समय से पूर्व संपूर्ण पाठ्यक्रम पूर्ण', 'विगत वर्षों के प्रश्न-पत्रों का अभ्यास', 'कठिन विषयों की शंका समाधान कक्षाएं', 'करियर मार्गदर्शन एवं प्रेरणा सत्र']
  },
  {
    id: 'senior-secondary',
    titleEn: 'Senior Secondary Wing',
    titleHi: 'उच्चतर माध्यमिक खंड (इंटरमीडिएट)',
    gradesEn: 'Classes 11 and 12',
    gradesHi: 'कक्षा 11 एवं 12',
    ageGroup: 'Ages 16 - 18 Years',
    overviewEn: 'Specialized pre-university education designed for board excellence and competitive entrance readiness. Flexible stream allocations are configured by the institution.',
    overviewHi: 'इंटरमीडिएट बोर्ड परीक्षा और उच्च शिक्षा के लिए विषय-विशेष अध्ययन। संकाय एवं विषय समूह विद्यालय प्रशासन द्वारा निर्धारित किए जाते हैं।',
    streamNoteEn: 'Note: Stream combinations (Science / Humanities / Commerce) and specific elective subjects are subject to school confirmation and board affiliation norms. Details can be customized in this section.',
    streamNoteHi: 'नोट: संकाय विकल्प (विज्ञान / कला / वाणिज्य) एवं विशिष्ट विषय समूह विद्यालय की मान्यता व बोर्ड नियमानुसार संचालित होते हैं। इन्हें विद्यालय प्रशासन द्वारा संपादित किया जा सकता है।',
    subjectsEn: ['General Hindi / Sahityik Hindi', 'General English', 'Physics / History / Accountancy (Stream specific)', 'Chemistry / Geography / Business (Stream specific)', 'Mathematics / Biology / Economics (Stream specific)'],
    subjectsHi: ['सामान्य हिंदी / साहित्यिक हिंदी', 'सामान्य अंग्रेजी', 'भौतिक विज्ञान / इतिहास / बहीखाता (संकाय अनुसार)', 'रसायन विज्ञान / भूगोल / व्यापारिक संगठन (संकाय अनुसार)', 'गणित / जीव विज्ञान / अर्थशास्त्र (संकाय अनुसार)'],
    highlightsEn: ['Practical laboratory assignments', 'Regular unit tests and pre-board examinations', 'Counseling for degree colleges & vocational paths', 'Discipline and leadership mentoring'],
    highlightsHi: ['प्रयोगशाला में नियमित प्रैक्टिकल कार्य', 'मासिक टेस्ट एवं प्री-बोर्ड परीक्षाएं', 'डिग्री कॉलेज व प्रवेश परीक्षाओं हेतु मार्गदर्शन', 'अनुशासन एवं नेतृत्व विकास']
  }
];

export const FACILITIES_LIST: FacilityItem[] = [
  {
    id: 'classrooms',
    titleEn: 'Spacious Classrooms',
    titleHi: 'हवादार एवं विशाल कक्षा कक्ष',
    descriptionEn: 'Bright, well-ventilated, and clean classrooms equipped with proper desks and green chalkboards designed for focused learning.',
    descriptionHi: 'प्राकृतिक प्रकाश और हवा से युक्त स्वच्छ कक्षाएं, जहां आरामदायक बेंच-डेस्क एवं उपयुक्त श्यामपट्ट सुसज्जित हैं।',
    iconName: 'BookOpen',
    status: 'verified',
    featuresEn: ['Proper ventilation & natural sunlight', 'Ergonomic seating arrangements', 'Daily sanitization and cleaning', 'Display boards for student work'],
    featuresHi: ['उचित वायु संचार व प्राकृतिक रोशनी', 'आरामदायक बैठने की व्यवस्था', 'प्रतिदिन नियमित स्वच्छता', 'विद्यार्थी कृतियों हेतु डिस्प्ले बोर्ड']
  },
  {
    id: 'library',
    titleEn: 'School Library & Reading Corner',
    titleHi: 'विद्यालय पुस्तकालय एवं वाचनालय',
    descriptionEn: 'A growing repository of reference textbooks, moral storybooks, encyclopedias, and educational periodicals promoting reading habits.',
    descriptionHi: 'पाठ्यपुस्तकों, प्रेरक कहानियों, शब्दकोशों एवं ज्ञानवर्धक पत्रिकाओं का समृद्ध संग्रह जो अध्ययन की आदत को बढ़ावा देता है।',
    iconName: 'Library',
    status: 'configurable',
    featuresEn: ['Curated curriculum reference books', 'Hindi and English literature collection', 'Quiet and conducive study space', 'Periodic additions of fresh books'],
    featuresHi: ['पाठ्यक्रम आधारित संदर्भ पुस्तकें', 'हिंदी व अंग्रेजी साहित्य संग्रह', 'शांत एवं प्रेरक अध्ययन स्थल', 'समय-समय पर नई पुस्तकों का समावेश']
  },
  {
    id: 'science-lab',
    titleEn: 'Science Laboratory Facilities',
    titleHi: 'विज्ञान प्रयोगशाला संसाधन',
    descriptionEn: 'Essential laboratory apparatus, charts, models, and microscopes facilitating hands-on demonstration of physics, chemistry, and biology.',
    descriptionHi: 'भौतिक, रसायन और जीव विज्ञान के प्रयोगात्मक ज्ञान हेतु आवश्यक उपकरण, चार्ट, मॉडल एवं सूक्ष्मदर्शी से युक्त व्यवस्था।',
    iconName: 'FlaskConical',
    status: 'configurable',
    featuresEn: ['Practical demonstration equipment', 'Safety-first lab procedures', 'Curriculum-aligned science charts', 'Supervised student experiments'],
    featuresHi: ['प्रयोगात्मक प्रदर्शन उपकरण', 'सुरक्षा मानकों का पालन', 'पाठ्यक्रम आधारित वैज्ञानिक चार्ट', 'शिक्षकों की देखरेख में प्रयोग']
  },
  {
    id: 'computer-education',
    titleEn: 'Computer & Digital Literacy',
    titleHi: 'कंप्यूटर एवं डिजिटल शिक्षा',
    descriptionEn: 'Initiating students into digital concepts, keyboard skills, basic office applications, and computational awareness.',
    descriptionHi: 'विद्यार्थियों को कंप्यूटर के मूलभूत ज्ञान, टाइपिंग, कार्यालय सॉफ्टवेयर और डिजिटल तकनीक से परिचित कराने की व्यवस्था।',
    iconName: 'Monitor',
    status: 'configurable',
    featuresEn: ['Fundamental IT literacy', 'Keyboard and typing skills', 'Introduction to digital safety', 'Guided practical lab periods'],
    featuresHi: ['कंप्यूटर का आधारभूत ज्ञान', 'टाइपिंग एवं कीबोर्ड दक्षता', 'डिजिटल सुरक्षा की समझ', 'मार्गदर्शन में कंप्यूटर अभ्यास']
  },
  {
    id: 'sports',
    titleEn: 'Sports & Physical Activities',
    titleHi: 'खेलकूद एवं शारीरिक विकास',
    descriptionEn: 'Open playground space encouraging cricket, volleyball, badminton, athletics, yoga, and mass physical training.',
    descriptionHi: 'खुला खेल मैदान जहां क्रिकेट, वॉलीबॉल, बैडमिंटन, दौड़, योग और नियमित व्यायाम का अभ्यास कराया जाता है।',
    iconName: 'Trophy',
    status: 'available',
    featuresEn: ['Spacious open school playground', 'Annual Sports Day celebrations', 'Daily morning physical exercises & yoga', 'Team-building games & sports kits'],
    featuresHi: ['विशाल खुला खेल मैदान', 'वार्षिक खेलकूद प्रतियोगिताएं', 'प्रातःकालीन व्यायाम एवं योगाभ्यास', 'खेल सामग्री एवं दलगत भावना']
  },
  {
    id: 'water-sanitation',
    titleEn: 'Safe Drinking Water & Sanitation',
    titleHi: 'शुद्ध पेयजल एवं स्वच्छता व्यवस्था',
    descriptionEn: 'Hygienic drinking water points and maintained separate washroom facilities for boys and girls.',
    descriptionHi: 'छात्र-छात्राओं के लिए स्वच्छ पेयजल बिंदु तथा बालक एवं बालिकाओं हेतु अलग-अलग व्यवस्थित शौचालय सुविधाएं।',
    iconName: 'Droplets',
    status: 'available',
    featuresEn: ['Filtered drinking water facility', 'Separate clean washrooms for boys & girls', 'Regular water tank inspection', 'Handwashing awareness drills'],
    featuresHi: ['शुद्ध पेयजल की सुविधा', 'बालक-बालिकाओं हेतु पृथक शौचालय', 'पानी की टंकियों की नियमित सफाई', 'हाथ धोने की स्वच्छता आदतें']
  },
  {
    id: 'clean-campus',
    titleEn: 'Green & Disciplined Campus',
    titleHi: 'हरित एवं अनुशासित परिसर',
    descriptionEn: 'A tranquil environment with trees and open courtyards providing a peaceful, distraction-free educational sanctuary.',
    descriptionHi: 'वृक्षों एवं खुले प्रांगण से युक्त शांत, स्वच्छ और अनुशासित वातावरण जो मन लगाकर अध्ययन करने हेतु अनुकूल है।',
    iconName: 'Trees',
    status: 'available',
    featuresEn: ['Lush green surroundings', 'Eco-friendly cleanliness drives', 'Disciplined, secure campus premises', 'Boundary wall with monitored entrance'],
    featuresHi: ['पेड़-पौधों से हरा-भरा वातावरण', 'नियमित स्वच्छता अभियान', 'सुरक्षित एवं अनुशासित विद्यालय परिसर', 'चारदीवारी एवं सुरक्षित प्रवेश द्वार']
  },
  {
    id: 'transport',
    titleEn: 'Rural Connectivity & Transport',
    titleHi: 'ग्रामीण आवागमन एवं परिवहन सुविधा',
    descriptionEn: 'Well-connected location in Karanpur accessible from nearby villages, with local transport facilitation configured as per demand.',
    descriptionHi: 'करनपुर में सुगम स्थान पर स्थित, आस-पास के गांवों से आसान पहुंच एवं आवश्यकतानुसार स्थानीय आवागमन सहायता।',
    iconName: 'Bus',
    status: 'configurable',
    featuresEn: ['Accessible road connectivity to Karanpur', 'Bicycle parking facility for students', 'Route details editable by administration', 'Safety coordination for distant commuters'],
    featuresHi: ['करनपुर तक सुगम सड़क मार्ग', 'विद्यार्थियों हेतु सुरक्षित साइकिल स्टैंड', 'मार्ग विवरण संपादन योग्य', 'दूर-दराज के छात्रों हेतु सुगम आवागमन']
  }
];

export const NOTICES_LIST: NoticeItem[] = [
  {
    id: 'notice-1',
    titleEn: 'Admissions Open for Academic Session 2025-26 / 2026-27 (Nursery to Class 12)',
    titleHi: 'सत्र 2025-26 / 2026-27 हेतु प्रवेश प्रारंभ (नर्सरी से कक्षा 12वीं तक)',
    date: 'March 2025 - Active',
    category: 'admission',
    isNew: true,
    detailsEn: 'Registrations are now open for Nursery to Class 12. Parents and guardians can submit the online enquiry form or visit the school office in Karanpur between 8:00 AM and 2:00 PM on working days.',
    detailsHi: 'नर्सरी से 12वीं कक्षा में प्रवेश हेतु फॉर्म उपलब्ध हैं। अभिभावक वेबसाइट पर ऑनलाइन फॉर्म भर सकते हैं अथवा कार्यदिवसों में सुबह 8 से दोपहर 2 बजे तक विद्यालय कार्यालय में संपर्क करें।'
  },
  {
    id: 'notice-2',
    titleEn: 'Annual Examination Schedule & Practical Assessment Notification',
    titleHi: 'वार्षिक परीक्षा समय-सारणी एवं प्रयोगात्मक परीक्षा सूचना',
    date: 'Official Notice',
    category: 'exam',
    isNew: true,
    detailsEn: 'Students of all classes are advised to collect their detailed date-sheet and admit cards from their respective class teachers. Board candidates must review practical exam schedules.',
    detailsHi: 'सभी छात्र-छात्राएं अपनी कक्षाध्यापकों से विस्तृत परीक्षा समय-सारणी प्राप्त करें। बोर्ड परीक्षार्थी प्रयोगात्मक परीक्षाओं की तिथियों को ध्यानपूर्वक नोट कर लें।'
  },
  {
    id: 'notice-3',
    titleEn: 'Parent-Teacher Meeting (PTM) & Student Progress Review',
    titleHi: 'अभिभावक-शिक्षक बैठक (PTM) एवं प्रगति समीक्षा',
    date: 'Upcoming Saturday',
    category: 'circular',
    isNew: false,
    detailsEn: 'All parents and guardians are cordially invited to interact with teachers regarding their ward’s academic growth, attendance, and preparation.',
    detailsHi: 'सभी अभिभावकों से अनुरोध है कि वे अपने बच्चों की प्रगति, उपस्थिति एवं परीक्षा तैयारियों की समीक्षा हेतु विद्यालय में उपस्थित हों।'
  },
  {
    id: 'notice-4',
    titleEn: 'Notice on Summer / Winter Uniform & Morning Assembly Timings',
    titleHi: 'मौसम अनुसार विद्यालय गणवेश (यूनिफॉर्म) एवं प्रार्थना सभा समय',
    date: 'Seasonal Circular',
    category: 'circular',
    isNew: false,
    detailsEn: 'All students must report in full, neat school uniform on time. Identity cards must be worn daily.',
    detailsHi: 'समस्त छात्र-छात्राएं निर्धारित एवं स्वच्छ विद्यालय यूनिफॉर्म में समय से उपस्थित हों। परिचय पत्र (आईडी कार्ड) पहनना अनिवार्य है।'
  },
  {
    id: 'notice-5',
    titleEn: 'Upcoming Inter-Class Sports Meet & Cultural Celebrations',
    titleHi: 'आगामी अंतर-कक्षा खेलकूद प्रतियोगिता एवं सांस्कृतिक कार्यक्रम',
    date: 'School Calendar',
    category: 'event',
    isNew: false,
    detailsEn: 'Students interested in running races, cricket, badminton, speech, and folk song competitions should register their names with the sports instructor.',
    detailsHi: 'दौड़, क्रिकेट, बैडमिंटन, भाषण एवं लोकगीत प्रतियोगिताओं में भाग लेने वाले विद्यार्थी खेल शिक्षक के पास अपना नाम पंजीकृत कराएं।'
  },
  {
    id: 'notice-6',
    titleEn: 'Holiday Notification: Gazetted National & State Holidays',
    titleHi: 'अवकाश सूचना: राष्ट्रीय एवं राज्यीय राजपत्रित अवकाश',
    date: 'As Per Government Roster',
    category: 'holiday',
    isNew: false,
    detailsEn: 'School remains closed on government declared holidays and festivals. Reopening schedules will be notified promptly.',
    detailsHi: 'शासन द्वारा घोषित राजपत्रित अवकाशों एवं प्रमुख त्योहारों पर विद्यालय बंद रहेगा। अवकाश उपरांत कक्षाएं पूर्ववत संचालित होंगी।'
  }
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    titleEn: 'Campus Main Entrance & Academic Block',
    titleHi: 'विद्यालय का मुख्य प्रवेश द्वार एवं भवन',
    category: 'campus',
    imageUrl: '/images/hero_campus.jpg',
    captionEn: 'Shri Balwar Gramin Inter College campus with national tricolor and landscaped lawns in Karanpur, Azamgarh.',
    captionHi: 'करनपुर, आज़मगढ़ स्थित श्री बालवर ग्रामीण इंटर कॉलेज का मुख्य परिसर व हरा-भरा प्रांगण।'
  },
  {
    id: 'gal-2',
    titleEn: 'Active Classroom Learning Session',
    titleHi: 'कक्षा कक्ष में अध्ययनरत विद्यार्थी',
    category: 'classroom',
    imageUrl: '/images/classroom.jpg',
    captionEn: 'Students in navy-and-white uniforms attentively engaged in mathematics and science lessons.',
    captionHi: 'अनुशासित वातावरण में गणित एवं विज्ञान का अध्ययन करते छात्र-छात्राएं।'
  },
  {
    id: 'gal-3',
    titleEn: 'Science & Computer Technology Facilities',
    titleHi: 'विज्ञान एवं कंप्यूटर शिक्षा संसाधन',
    category: 'labs',
    imageUrl: '/images/labs.jpg',
    captionEn: 'Fostering scientific inquiry through laboratory demonstrations and computer literacy.',
    captionHi: 'प्रायोगिक विज्ञान एवं कंप्यूटर शिक्षा के माध्यम से आधुनिक तकनीकी ज्ञान।'
  },
  {
    id: 'gal-4',
    titleEn: 'Annual Sports Day & Athletics Meet',
    titleHi: 'वार्षिक खेलकूद प्रतियोगिता एवं दौड़',
    category: 'sports',
    imageUrl: '/images/sports.jpg',
    captionEn: 'Celebrating energy, sportsmanship, and teamwork on the school athletic ground.',
    captionHi: 'खेल के मैदान पर छात्र-छात्राओं का उत्साह, ऊर्जा और खेल भावना।'
  },
  {
    id: 'gal-5',
    titleEn: 'Annual Day Cultural Function & Stage Performance',
    titleHi: 'वार्षिक उत्सव में सांस्कृतिक कार्यक्रम',
    category: 'cultural',
    imageUrl: '/images/cultural.jpg',
    captionEn: 'Students performing traditional folk dances and cultural items in front of proud parents and faculty.',
    captionHi: 'वार्षिक समारोह में पारंपरिक लोकनृत्य एवं सांस्कृतिक प्रस्तुतियों का सुंदर प्रदर्शन।'
  },
  {
    id: 'gal-6',
    titleEn: 'Reading Hall & Reference Library',
    titleHi: 'अध्ययन कक्ष एवं संदर्भ पुस्तकालय',
    category: 'classroom',
    imageUrl: '/images/library.jpg',
    captionEn: 'Students cultivating deep reading and self-study habits with curriculum books and literature.',
    captionHi: 'पुस्तकों के शांत वातावरण में स्वाध्याय एवं संदर्भ अध्ययन करते विद्यार्थी।'
  },
  {
    id: 'gal-7',
    titleEn: 'Main Campus Building',
    titleHi: 'मुख्य विद्यालय भवन और प्रांगण',
    category: 'campus',
    imageUrl: '/images/school_main_front.jpg',
    captionEn: 'Shri Balwar Gramin Inter College multi-storey academic block, courtyard, and student facilities in Karanpur, Azamgarh.',
    captionHi: 'श्री बालवर ग्रामीण इंटर कॉलेज का मुख्य विद्यालय भवन और विशाल प्रांगण।'
  },
  {
    id: 'gal-8',
    titleEn: 'Campus Wing Perspective',
    titleHi: 'प्रवेश द्वार एवं प्रशासनिक विंग',
    category: 'campus',
    imageUrl: '/images/school_side_perspective.jpg',
    captionEn: 'Panoramic perspective of the school building, entrance gate, administrative wing, and surrounding trees in Karanpur.',
    captionHi: 'विद्यालय का मुख्य प्रवेश द्वार, प्रशासनिक विंग एवं शांत वातावरण।'
  }
];

