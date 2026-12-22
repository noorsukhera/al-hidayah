export interface HadithBookMeta {
  id: string;
  title: string;
  arabicTitle: string;
  compiler: string;
  era: string;
  description: string;
  engEdition: string;
  araEdition: string;
  urdEdition?: string;
  approxHadiths: string;
  featured?: boolean;
}

export interface HadithSectionMeta {
  number: string;
  name: string;
  hadithFirst?: number;
  hadithLast?: number;
}

export interface HadithEntry {
  hadithNumber: number;
  arabicNumber?: number;
  arabicText: string;
  englishText: string;
  urduText: string;
  grades?: Array<{ name: string; grade: string }>;
  section?: string;
}

export type ProblemCategory =
  | 'Heart & Mind'
  | 'Relationships'
  | 'Provision & Work'
  | 'Worship & Habits'
  | 'Protection & Tawbah';

export interface HadithProblemSolution {
  id: string;
  title: string;
  arabicLabel: string;
  urduTitle: string;
  summary: string;
  category: ProblemCategory;
  practicalSteps: string[];
  hadiths: Array<{
    reference: string;
    grade: string;
    arabic: string;
    english: string;
    urdu: string;
    takeaway: string;
  }>;
}

export const HADITH_BOOKS: HadithBookMeta[] = [
  {
    id: 'bukhari',
    title: 'Sahih al-Bukhari',
    arabicTitle: 'صحيح البخاري',
    compiler: 'Imam Muhammad al-Bukhari',
    era: '194–256 AH',
    description: 'Widely regarded as the most authentic collection of prophetic traditions in Islam.',
    engEdition: 'eng-bukhari',
    araEdition: 'ara-bukhari',
    urdEdition: 'urd-bukhari',
    approxHadiths: '7,563',
    featured: true,
  },
  {
    id: 'muslim',
    title: 'Sahih Muslim',
    arabicTitle: 'صحيح مسلم',
    compiler: 'Imam Muslim ibn al-Hajjaj',
    era: '204–261 AH',
    description: 'Celebrated for its meticulous arrangement of chains of narration and authentic reports.',
    engEdition: 'eng-muslim',
    araEdition: 'ara-muslim',
    urdEdition: 'urd-muslim',
    approxHadiths: '7,470',
    featured: true,
  },
  {
    id: 'tirmidhi',
    title: "Jami' at-Tirmidhi",
    arabicTitle: 'جامع الترمذي',
    compiler: 'Imam Abu Isa at-Tirmidhi',
    era: '209–279 AH',
    description: 'Renowned for recording legal opinions of early scholars and clear authenticity grades.',
    engEdition: 'eng-tirmidhi',
    araEdition: 'ara-tirmidhi',
    urdEdition: 'urd-tirmidhi',
    approxHadiths: '3,956',
  },
  {
    id: 'abudawud',
    title: 'Sunan Abi Dawud',
    arabicTitle: 'سنن أبي داود',
    compiler: 'Imam Abu Dawud as-Sijistani',
    era: '202–275 AH',
    description: 'Focused on practical rulings (fiqh), daily worship, ethics, and jurisprudence.',
    engEdition: 'eng-abudawud',
    araEdition: 'ara-abudawud',
    urdEdition: 'urd-abudawud',
    approxHadiths: '5,274',
  },
  {
    id: 'nasai',
    title: "Sunan an-Nasa'i",
    arabicTitle: 'سنن النسائي',
    compiler: 'Imam Ahmad an-Nasa’i',
    era: '215–303 AH',
    description: 'Praised for strict narrator criteria and careful classification of subtle variations.',
    engEdition: 'eng-nasai',
    araEdition: 'ara-nasai',
    urdEdition: 'urd-nasai',
    approxHadiths: '5,758',
  },
  {
    id: 'ibnmajah',
    title: 'Sunan Ibn Majah',
    arabicTitle: 'سنن ابن ماجه',
    compiler: 'Imam Muhammad ibn Majah',
    era: '209–273 AH',
    description: 'Completes the six canonical books (Kutub al-Sittah) with rich chapters on character.',
    engEdition: 'eng-ibnmajah',
    araEdition: 'ara-ibnmajah',
    urdEdition: 'urd-ibnmajah',
    approxHadiths: '4,341',
  },
  {
    id: 'malik',
    title: 'Muwatta Malik',
    arabicTitle: 'موطأ مالك',
    compiler: 'Imam Malik ibn Anas',
    era: '93–179 AH',
    description: 'The earliest extant compilation combining prophetic traditions with the practice of Madinah.',
    engEdition: 'eng-malik',
    araEdition: 'ara-malik',
    urdEdition: 'urd-malik',
    approxHadiths: '1,858',
  },
  {
    id: 'nawawi',
    title: 'Forty Hadith of an-Nawawi',
    arabicTitle: 'الأربعون النووية',
    compiler: 'Imam Yahya an-Nawawi',
    era: '631–676 AH',
    description: 'Concise selection of foundational traditions encapsulating the core principles of Islam.',
    engEdition: 'eng-nawawi',
    araEdition: 'ara-nawawi',
    approxHadiths: '42',
  },
];

export const HADITH_PROBLEM_SOLUTIONS: HadithProblemSolution[] = [
  {
    id: 'anxiety-worry',
    title: 'Anxiety, Worry & Overthinking',
    arabicLabel: 'الهم والحزن',
    urduTitle: 'پریشانی، غم اور ذہنی دباؤ',
    category: 'Heart & Mind',
    summary: 'Prophetic supplications and mindset shifts to calm a restless heart and release grief.',
    practicalSteps: [
      'Recite the prophetic dua for anxiety morning and evening with presence of heart.',
      'Remind yourself that hardship is expiation for sins and elevates your rank.',
      'Focus on today’s beneficial actions and entrust tomorrow’s outcome to Allah.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 5641',
        grade: 'Sahih',
        arabic: 'مَا يُصِيبُ الْمُسْلِمَ مِنْ نَصَبٍ وَلَا وَصَبٍ وَلَا هَمٍّ وَلَا حُزْنٍ وَلَا أَذًى وَلَا غَمٍّ حَتَّى الشَّوْكَةِ يُشَاكُهَا إِلَّا كَفَّرَ اللَّهُ بِهَا مِنْ خَطَايَاهُ',
        english: 'No fatigue, nor disease, nor sorrow, nor sadness, nor hurt, nor distress befalls a Muslim, even if it were the prick he receives from a thorn, but that Allah expiates some of his sins for that.',
        urdu: 'مسلمان کو کوئی تھکاوٹ، بیماری، فکر، غم، تکلیف یا رنج نہیں پہنچتا یہاں تک کہ اگر اسے کانٹا بھی چبھے تو اللہ اس کے بدلے اس کے گناہ معاف فرما دیتا ہے۔',
        takeaway: 'Every quiet worry you endure with patience carries hidden mercy and purification.',
      },
      {
        reference: 'Sahih al-Bukhari 6369',
        grade: 'Sahih',
        arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ وَالْجُبْنِ وَالْبُخْلِ وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
        english: 'O Allah, I seek refuge in You from worry and grief, from helplessness and laziness, from cowardice and miserliness, and from being overwhelmed by debt and the dominance of others.',
        urdu: 'اے اللہ! میں تیری پناہ مانگتا ہوں فکر اور غم سے، عاجزی اور سستی سے، بزدلی اور بخل سے، قرض کے بوجھ سے اور لوگوں کے غالب آ جانے سے۔',
        takeaway: 'The Prophet ﷺ regularly sought refuge from both future anxiety and past grief.',
      },
    ],
  },
  {
    id: 'anger-temper',
    title: 'Controlling Anger & Temper',
    arabicLabel: 'كظم الغيظ والغضب',
    urduTitle: 'غصہ پر قابو اور برداشت',
    category: 'Heart & Mind',
    summary: 'Immediate practical steps taught by the Prophet ﷺ to cool anger before words cause harm.',
    practicalSteps: [
      'Say “A’udhu billahi minash-shaytanir-rajeem” the moment frustration rises.',
      'Change your posture: sit down if standing, lie down if sitting.',
      'Step away silently and perform wudu (ablution) with cool water.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 6114',
        grade: 'Sahih',
        arabic: 'لَيْسَ الشَّدِيدُ بِالصُّرَعَةِ إِنَّمَا الشَّدِيدُ الَّذِي يَمْلِكُ نَفْسَهُ عِنْدَ الْغَضَبِ',
        english: 'The strong person is not the one who can wrestle someone down. The strong person is the one who controls himself when he is angry.',
        urdu: 'پہلوان (طاقتور) وہ نہیں جو کسی کو پچھاڑ دے، بلکہ اصل طاقتور وہ ہے جو غصے کے وقت اپنے آپ پر قابو رکھے۔',
        takeaway: 'True strength is measured by emotional restraint in heated moments.',
      },
      {
        reference: 'Sunan Abi Dawud 4782',
        grade: 'Sahih',
        arabic: 'إِذَا غَضِبَ أَحَدُكُمْ وَهُوَ قَائِمٌ فَلْيَجْلِسْ فَإِنْ ذَهَبَ عَنْهُ الْغَضَبُ وَإِلَّا فَلْيَضْطَجِعْ',
        english: 'When one of you becomes angry while standing, he should sit down. If the anger leaves him, well and good; otherwise he should lie down.',
        urdu: 'جب تم میں سے کسی کو کھڑے کھڑے غصہ آ جائے تو اسے چاہیے کہ بیٹھ جائے، اگر غصہ چلا جائے تو بہتر ورنہ لیٹ جائے۔',
        takeaway: 'Shifting your physical state interrupts impulsive reaction.',
      },
    ],
  },
  {
    id: 'financial-debt',
    title: 'Financial Hardship, Rizq & Debt',
    arabicLabel: 'الرزق وقضاء الدين',
    urduTitle: 'مالی تنگی، رزق اور قرض کی ادائیگی',
    category: 'Provision & Work',
    summary: 'Guidance on seeking blessed sustenance, paying off debt, and trusting the Provider.',
    practicalSteps: [
      'Seek forgiveness (Istighfar) consistently and ask Allah for halal, sufficient provision.',
      'Keep sincere intention to repay every debt; Allah aids the honest borrower.',
      'Give even small charity regularly—it brings barakah rather than loss.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 2387',
        grade: 'Sahih',
        arabic: 'مَنْ أَخَذَ أَمْوَالَ النَّاسِ يُرِيدُ أَدَاءَهَا أَدَّى اللَّهُ عَنْهُ',
        english: 'Whoever takes the money of the people with the intention of repaying it, Allah will repay it on his behalf.',
        urdu: 'جو شخص لوگوں کا مال ادا کرنے کی نیت سے لیتا ہے تو اللہ تعالیٰ اس کی طرف سے ادا فرما دیتا ہے۔',
        takeaway: 'Sincere integrity and effort attract unseen help when clearing obligations.',
      },
      {
        reference: 'Sahih Muslim 2588',
        grade: 'Sahih',
        arabic: 'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ',
        english: 'Charity does not decrease wealth.',
        urdu: 'صدقہ کرنے سے مال میں کبھی کمی نہیں آتی۔',
        takeaway: 'Generosity opens doors to blessing and peace in what remains.',
      },
    ],
  },
  {
    id: 'business-halal',
    title: 'Business Integrity & Halal Earnings',
    arabicLabel: 'الصدق في التجارة',
    urduTitle: 'حلال روزی اور کاروبار میں ایمانداری',
    category: 'Provision & Work',
    summary: 'Earning blessed livelihood through honesty, clear agreements, and avoiding deception.',
    practicalSteps: [
      'Disclose flaws truthfully in every sale or professional service.',
      'Avoid false oaths, interest (riba), and delayed payment of workers’ wages.',
      'Trust that halal earnings carry lasting peace and barakah for your family.',
    ],
    hadiths: [
      {
        reference: 'Jami at-Tirmidhi 1209',
        grade: 'Hasan',
        arabic: 'التَّاجِرُ الصَّدُوقُ الْأَمِينُ مَعَ النَّبِيِّينَ وَالصِّدِّيقِينَ وَالشُّهَدَاءِ',
        english: 'The truthful, trustworthy merchant will be with the Prophets, the truthful ones, and the martyrs.',
        urdu: 'سچا اور امانت دار تاجر قیامت کے دن نبیوں، صدیقوں اور شہیدوں کے ساتھ ہوگا۔',
        takeaway: 'Everyday honesty in trade elevates work into an act of noble worship.',
      },
    ],
  },
  {
    id: 'family-parents',
    title: 'Conflict With Parents or Family',
    arabicLabel: 'بر الوالدين وصلة الرحم',
    urduTitle: 'والدین کی خدمت اور خاندانی معاملات',
    category: 'Relationships',
    summary: 'How to preserve kinship ties, honor parents, and bring mercy back into the home.',
    practicalSteps: [
      'Keep your tone gentle and pause before replying defensively.',
      'Be the first to offer Salam or a small act of service even when hurt.',
      'Pray silently for the guidance and softening of hearts in your family.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 5971',
        grade: 'Sahih',
        arabic: 'أُمُّكَ، قَالَ ثُمَّ مَنْ قَالَ أُمُّكَ، قَالَ ثُمَّ مَنْ قَالَ أُمُّكَ، قَالَ ثُمَّ مَنْ قَالَ ثُمَّ أَبُوكَ',
        english: 'A man asked: Who is most deserving of my good companionship? The Prophet replied: Your mother. Then who? Your mother. Then who? Your mother. Then who? Your father.',
        urdu: 'ایک شخص نے پوچھا: میرے حسنِ سلوک کا سب سے زیادہ حقدار کون ہے؟ فرمایا: تمہاری ماں۔ پھر کون؟ تمہاری ماں۔ پھر کون؟ تمہاری ماں۔ پھر کون؟ تمہارے والد۔',
        takeaway: 'Patience and kindness toward parents remain the highest path to honor.',
      },
      {
        reference: 'Sahih al-Bukhari 5991',
        grade: 'Sahih',
        arabic: 'لَيْسَ الْوَاصِلُ بِالْمُكَافِئِ وَلَكِنِ الْوَاصِلُ الَّذِي إِذَا قَطَعَتْ رَحِمُهُ وَصَلَهَا',
        english: 'The one who maintains ties of kinship is not the one who merely reciprocates; rather, it is the one who reconnects when relatives cut ties.',
        urdu: 'صلہ رحمی کرنے والا وہ نہیں جو بدلے میں احسان کرے، بلکہ اصل صلہ رحمی کرنے والا وہ ہے جو رشتہ توڑنے والوں سے جوڑے۔',
        takeaway: 'True character shines when you repair ties rather than keeping score.',
      },
    ],
  },
  {
    id: 'marriage-spouse',
    title: 'Marriage Harmony & Spouse Respect',
    arabicLabel: 'حسن العشرة الزوجية',
    urduTitle: 'ازدواجی زندگی میں سکون اور محبت',
    category: 'Relationships',
    summary: 'Building a gentle, forgiving home anchored in appreciation and mutual kindness.',
    practicalSteps: [
      'Highlight and thank your spouse for good qualities before focusing on small faults.',
      'Speak softly during disagreements and resolve issues privately without humiliation.',
      'Pray together for righteous companionship and tranquility in your home.',
    ],
    hadiths: [
      {
        reference: 'Jami at-Tirmidhi 1162',
        grade: 'Sahih',
        arabic: 'أَكْمَلُ الْمُؤْمِنِينَ إِيمَانًا أَحْسَنُهُمْ خُلُقًا وَخِيَارُكُمْ خِيَارُكُمْ لِنِسَائِهِمْ',
        english: 'The most complete of believers in faith are those with the best character, and the best of you are those who are best to their wives.',
        urdu: 'مومنوں میں سب سے کامل ایمان والا وہ ہے جس کے اخلاق سب سے اچھے ہوں، اور تم میں سب سے بہترین وہ ہے جو اپنی بیویوں کے ساتھ بہترین سلوک کرے۔',
        takeaway: 'Faith is tested most honestly by our gentleness behind closed doors.',
      },
    ],
  },
  {
    id: 'children-parenting',
    title: 'Raising Righteous Children',
    arabicLabel: 'تربية الأبناء',
    urduTitle: 'اولاد کی نیک تربیت',
    category: 'Relationships',
    summary: 'Nurturing faith, mercy, and strong moral character through love and example.',
    practicalSteps: [
      'Show visible warmth, affection, and fairness equally among children.',
      'Teach prayer and good manners gradually with encouragement rather than harshness.',
      'Make consistent dua for your children’s guidance and steadfastness.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 5997',
        grade: 'Sahih',
        arabic: 'مَنْ لَا يَرْحَمُ لَا يُرْحَمُ',
        english: 'He who does not show mercy will not be shown mercy.',
        urdu: 'جو رحم نہیں کرتا، اس پر رحم نہیں کیا جاتا۔',
        takeaway: 'A loving home plants the deepest seeds of lasting faith.',
      },
    ],
  },
  {
    id: 'sadness-loss',
    title: 'Sadness, Grief & Bereavement',
    arabicLabel: 'الصبر عند المصيبة',
    urduTitle: 'رنج، صدمہ اور صبر',
    category: 'Heart & Mind',
    summary: 'Comforting traditions reminding the grieving heart of Allah’s closeness and reward.',
    practicalSteps: [
      'Allow natural tears and grief while guarding the tongue from despair.',
      'Say “Inna lillahi wa inna ilayhi raji’un” and ask Allah to replace loss with better.',
      'Remember loved ones with charity (Sadaqah Jariyah) and ongoing dua.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 1303',
        grade: 'Sahih',
        arabic: 'إِنَّ الْعَيْنَ تَدْمَعُ وَالْقَلْبَ يَحْزَنُ وَلَا نَقُولُ إِلَّا مَا يَرْضَى رَبُّنَا',
        english: 'The eyes shed tears and the heart grieves, yet we say nothing except what pleases our Lord.',
        urdu: 'آنکھیں آنسو بہاتی ہیں اور دل غمگین ہے، مگر ہم زبان سے وہی بات کہتے ہیں جس سے ہمارا رب راضی ہو۔',
        takeaway: 'Feeling deep sorrow is human and compassionate; faith anchors how we respond.',
      },
      {
        reference: 'Sahih Muslim 918',
        grade: 'Sahih',
        arabic: 'إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ اللَّهُمَّ أْجُرْنِي فِي مُصِيبَتِي وَأَخْلِفْ لِي خَيْرًا مِنْهَا',
        english: 'Indeed, to Allah we belong and to Him we return. O Allah, reward me in my affliction and replace it for me with something better.',
        urdu: 'بے شک ہم اللہ ہی کے ہیں اور اسی کی طرف لوٹنے والے ہیں۔ اے اللہ! مجھے میری مصیبت میں اجر عطا فرما اور اس کے بدلے مجھے بہتر نعمت دے۔',
        takeaway: 'Turning immediately to Allah transforms loss into a doorway of renewal.',
      },
    ],
  },
  {
    id: 'laziness-motivation',
    title: 'Laziness & Lack of Motivation',
    arabicLabel: 'ترك الكسل والهمة',
    urduTitle: 'سستی، کاہلی اور مستقل مزاجی',
    category: 'Worship & Habits',
    summary: 'Building steady, small, sustainable habits without burnout or procrastination.',
    practicalSteps: [
      'Commit to one small daily deed (even 5 minutes of Quran or dhikr) and keep it consistent.',
      'Start important tasks early in the morning after Fajr when blessings peak.',
      'Ask Allah for beneficial knowledge and protection from inability and sluggishness.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 6464',
        grade: 'Sahih',
        arabic: 'أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ تَعَالَى أَدْوَمُهَا وَإِنْ قَلَّ',
        english: 'The most beloved deeds to Allah are those that are most consistent, even if they are small.',
        urdu: 'اللہ تعالیٰ کے نزدیک سب سے پسندیدہ عمل وہ ہے جو ہمیشگی کے ساتھ کیا جائے، خواہ تھوڑا ہی کیوں نہ ہو۔',
        takeaway: 'Small daily fidelity beats short bursts of intense effort.',
      },
      {
        reference: 'Sahih Muslim 2664',
        grade: 'Sahih',
        arabic: 'احْرِصْ عَلَى مَا يَنْفَعُكَ وَاسْتَعِنْ بِاللَّهِ وَلَا تَعْجَزْ',
        english: 'Strive earnestly for that which benefits you, seek help from Allah, and do not feel helpless.',
        urdu: 'اس چیز کی حرص رکھو جو تمہیں نفع دے، اللہ سے مدد مانگو اور ہمت نہ ہارو۔',
        takeaway: 'Pair concrete effort with reliance on Allah rather than giving up.',
      },
    ],
  },
  {
    id: 'sins-tawbah',
    title: 'Guilt Over Sins & Returning (Tawbah)',
    arabicLabel: 'التوبة والاستغفار',
    urduTitle: 'گناہوں پر ندامت اور سچی توبہ',
    category: 'Protection & Tawbah',
    summary: 'Overcoming shame and despair by rushing back to the Most Forgiving immediately.',
    practicalSteps: [
      'Stop the sin sincerely, feel remorse, and resolve never to return to it.',
      'Follow any mistake right away with two rak’ahs of prayer or an act of charity.',
      'Never believe your sins are greater than Allah’s boundless mercy.',
    ],
    hadiths: [
      {
        reference: 'Sunan Ibn Majah 4250',
        grade: 'Hasan',
        arabic: 'التَّائِبُ مِنَ الذَّنْبِ كَمَنْ لَا ذَنْبَ لَهُ',
        english: 'The one who repents from sin is like the one who has no sin.',
        urdu: 'گناہ سے سچی توبہ کرنے والا ایسا ہے جیسے اس نے گناہ کیا ہی نہیں۔',
        takeaway: 'Sincere repentance erases the past completely and invites a fresh start.',
      },
    ],
  },
  {
    id: 'evil-eye-protection',
    title: 'Protection, Evil Eye & Nightmares',
    arabicLabel: 'الأذكار والحفظ',
    urduTitle: 'نظرِ بد، خوف اور برے خوابوں سے حفاظت',
    category: 'Protection & Tawbah',
    summary: 'Daily prophetic shields through Ayat al-Kursi, the three Quls, and morning/evening adhkar.',
    practicalSteps: [
      'Recite Surah Al-Ikhlas, Al-Falaq, and An-Nas three times morning, evening, and before bed.',
      'Recite Ayat al-Kursi after every obligatory prayer and before sleeping.',
      'Keep gratitude and reliance on Allah stronger than fear of unseen harm.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 5017',
        grade: 'Sahih',
        arabic: 'كَانَ إِذَا أَوَى إِلَى فِرَاشِهِ كُلَّ لَيْلَةٍ جَمَعَ كَفَّيْهِ ثُمَّ نَفَثَ فِيهِمَا فَقَرَأَ قُلْ هُوَ اللَّهُ أَحَدٌ وَقُلْ أَعُوذُ بِرَبِّ الْفَلَقِ وَقُلْ أَعُوذُ بِرَبِّ النَّاسِ',
        english: 'Every night before sleeping, the Prophet ﷺ cupped his hands, blew softly into them, recited Surahs Al-Ikhlas, Al-Falaq, and An-Nas, and wiped them over his body three times.',
        urdu: 'نبی کریم ﷺ ہر رات سونے سے پہلے اپنی ہتھیلیاں جمع فرما کر ان میں پھونکتے، سورۂ اخلاص، فلق اور ناس پڑھتے اور جسم پر پھیرتے۔',
        takeaway: 'Simple daily adherence to prophetic adhkar wraps your night in peace.',
      },
    ],
  },
  {
    id: 'backbiting-tongue',
    title: 'Backbiting, Gossip & Guarding Speech',
    arabicLabel: 'حفظ اللسان',
    urduTitle: 'غیبت سے بچاؤ اور زبان کی حفاظت',
    category: 'Relationships',
    summary: 'Protecting your deeds and peace by speaking only goodness or remaining silent.',
    practicalSteps: [
      'Gently redirect conversations whenever someone’s reputation is attacked behind their back.',
      'Ask yourself before speaking: Is this true, kind, and genuinely helpful?',
      'Make istighfar and dua for anyone you have previously spoken harshly about.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 6018',
        grade: 'Sahih',
        arabic: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الْآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ',
        english: 'Whoever believes in Allah and the Last Day should speak a good word or remain silent.',
        urdu: 'جو شخص اللہ اور آخرت کے دن پر ایمان رکھتا ہے، اسے چاہیے کہ اچھی بات کہے یا خاموش رہے۔',
        takeaway: 'Restrained speech spares the heart from endless regret and conflict.',
      },
    ],
  },
  {
    id: 'forgiveness-grudges',
    title: 'Holding Grudges & Letting Go',
    arabicLabel: 'العفو وصفاء القلب',
    urduTitle: 'معاف کرنا اور دل کی صفائی',
    category: 'Relationships',
    summary: 'Freeing the heart from bitterness and earning honor through gracious pardon.',
    practicalSteps: [
      'Make a quiet dua for someone who wronged you to lighten your own heart.',
      'Separate healthy boundaries from lingering resentment.',
      'Sleep each night intending zero malice toward any believer.',
    ],
    hadiths: [
      {
        reference: 'Sahih Muslim 2588',
        grade: 'Sahih',
        arabic: 'وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلَّا عِزًّا',
        english: 'Allah only increases a servant in honor when he forgives.',
        urdu: 'معاف کرنے سے اللہ تعالیٰ بندے کی عزت ہی میں اضافہ فرماتا ہے۔',
        takeaway: 'Forgiving elevates your dignity; it never diminishes your worth.',
      },
    ],
  },
  {
    id: 'jealousy-envy',
    title: 'Envy, Jealousy & Comparison',
    arabicLabel: 'الحسد والقناعة',
    urduTitle: 'حسد سے بچاؤ اور قناعت',
    category: 'Heart & Mind',
    summary: 'Protecting your own peace by replacing comparison with gratitude and blessings.',
    practicalSteps: [
      'When admiring someone’s blessing, say “Allahumma barik” (May Allah bless it).',
      'Look toward those with less in worldly wealth to nurture contentment.',
      'Focus faithfully on cultivating the specific gifts Allah placed in your life.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 6490',
        grade: 'Sahih',
        arabic: 'انْظُرُوا إِلَى مَنْ أَسْفَلَ مِنْكُمْ وَلَا تَنْظُرُوا إِلَى مَنْ هُوَ فَوْقَكُمْ فَهُوَ أَجْدَرُ أَنْ لَا تَزْدَرُوا نِعْمَةَ اللَّهِ',
        english: 'Look at those who are below you, and do not look at those who are above you, for that is more likely to keep you from belittling the favors of Allah upon you.',
        urdu: 'ان لوگوں کو دیکھو جو تم سے نیچے ہیں اور انہیں نہ دیکھو جو تم سے اوپر ہیں، یہ اس بات کے زیادہ قریب ہے کہ تم اللہ کی نعمتوں کی ناقدری نہ کرو۔',
        takeaway: 'Contentment grows when you count your own blessings instead of comparing.',
      },
    ],
  },
  {
    id: 'illness-healing',
    title: 'Illness, Pain & Seeking Healing',
    arabicLabel: 'المرض والشفاء',
    urduTitle: 'بیماری، تکلیف اور شفا کی دعا',
    category: 'Protection & Tawbah',
    summary: 'Balancing medical care with heartfelt prophetic prayers for recovery.',
    practicalSteps: [
      'Pursue sound medical treatment while knowing healing comes from Allah alone.',
      'Place your hand where it hurts, say “Bismillah” three times, and recite the healing dua.',
      'Thank Allah for every moment of relief and seek reward in patience.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 5678',
        grade: 'Sahih',
        arabic: 'مَا أَنْزَلَ اللَّهُ دَاءً إِلَّا أَنْزَلَ لَهُ شِفَاءً',
        english: 'Allah has not sent down any disease without sending down a cure for it.',
        urdu: 'اللہ نے کوئی بیماری نہیں اتاری مگر اس کی شفا بھی اتاری ہے۔',
        takeaway: 'Seek treatment with hope; Allah paired every ailment with a path of healing.',
      },
      {
        reference: 'Sahih Muslim 2202',
        grade: 'Sahih',
        arabic: 'أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ',
        english: 'I seek refuge in Allah and His power from the evil of what I find and fear.',
        urdu: 'میں اللہ اور اس کی قدرت کی پناہ مانگتا ہوں اس تکلیف کے شر سے جو میں محسوس کرتا ہوں اور جس سے ڈرتا ہوں۔',
        takeaway: 'Repeat seven times with your hand on the area of pain.',
      },
    ],
  },
  {
    id: 'distraction-prayer',
    title: 'Weak Focus & Distraction in Salah',
    arabicLabel: 'الخشوع في الصلاة',
    urduTitle: 'نماز میں خشوع اور دل لگانا',
    category: 'Worship & Habits',
    summary: 'Restoring stillness, sincerity, and presence of heart during daily prayers.',
    practicalSteps: [
      'Pause briefly before Takbeer and silence notifications before standing.',
      'Reflect slowly on the meaning of Al-Fatihah as a direct conversation with Allah.',
      'Pray as though it is your farewell prayer, unhurried in ruku and sujud.',
    ],
    hadiths: [
      {
        reference: 'Sunan Ibn Majah 4171',
        grade: 'Hasan',
        arabic: 'إِذَا قُمْتَ فِي صَلَاتِكَ فَصَلِّ صَلَاةَ مُوَدِّعٍ',
        english: 'When you stand in your prayer, pray as if it is your farewell prayer.',
        urdu: 'جب تم نماز کے لیے کھڑے ہو تو ایسی نماز پڑھو جیسے دنیا سے رخصت ہونے والا پڑھتا ہے۔',
        takeaway: 'Presence arises naturally when you realize the pricelessness of this moment with Allah.',
      },
    ],
  },
  {
    id: 'difficult-decisions',
    title: 'Confusion & Difficult Decisions',
    arabicLabel: 'الاستخارة وحسن القرار',
    urduTitle: 'مشکل فیصلے اور استخارہ',
    category: 'Provision & Work',
    summary: 'Seeking clarity and trusting Allah’s wisdom when facing major crossroads.',
    practicalSteps: [
      'Consult wise, trustworthy people (Shura) alongside gathering practical facts.',
      'Pray two voluntary rak’ahs of Istikhara and read the prophetic supplication.',
      'Move forward calmly after deciding; trust Allah will steer what is best.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 1166',
        grade: 'Sahih',
        arabic: 'إِذَا هَمَّ أَحَدُكُمْ بِالْأَمْرِ فَلْيَرْكَعْ رَكْعَتَيْنِ مِنْ غَيْرِ الْفَرِيضَةِ',
        english: 'If any one of you is concerned about a decision, let him pray two rak’ahs of non-obligatory prayer and ask Allah for what is best.',
        urdu: 'جب تم میں سے کوئی کسی اہم کام کا ارادہ کرے تو فرض کے علاوہ دو رکعت نماز پڑھے اور اللہ سے خیر طلب کرے۔',
        takeaway: 'Istikhara brings peace because you place the outcome in the hands of the All-Knowing.',
      },
    ],
  },
  {
    id: 'bad-company',
    title: 'Negative Friends & Peer Pressure',
    arabicLabel: 'الصحبة الصالحة',
    urduTitle: 'بری صحبت اور اچھے دوستوں کا انتخاب',
    category: 'Relationships',
    summary: 'Choosing companions whose character lifts your faith, dignity, and purpose.',
    practicalSteps: [
      'Notice who leaves you feeling calmer, kinder, and closer to Allah after meeting.',
      'Maintain politeness with everyone while keeping your closest circle spiritually grounded.',
      'Seek community around learning, service, and shared good habits.',
    ],
    hadiths: [
      {
        reference: 'Sunan Abi Dawud 4833',
        grade: 'Hasan',
        arabic: 'الرَّجُلُ عَلَى دِينِ خَلِيلِهِ فَلْيَنْظُرْ أَحَدُكُمْ مَنْ يُخَالِلُ',
        english: 'A person is upon the way of his close friend, so let each one of you look carefully at whom he befriends.',
        urdu: 'انسان اپنے دوست کے دین پر ہوتا ہے، لہٰذا تم میں سے ہر ایک دیکھے کہ وہ کس سے دوستی کرتا ہے۔',
        takeaway: 'Your closest circle quietly shapes your character over years.',
      },
    ],
  },
  {
    id: 'time-management',
    title: 'Wasted Time & Seeking Barakah',
    arabicLabel: 'بركة الوقت',
    urduTitle: 'وقت میں برکت اور صحیح استعمال',
    category: 'Worship & Habits',
    summary: 'Protecting health and free hours as priceless trusts before busyness arrives.',
    practicalSteps: [
      'Start your most meaningful work right after Fajr prayer.',
      'Cut idle scrolling windows and anchor the day around the five daily prayers.',
      'Honor your sleep and rest so you serve your family and work with excellence.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 6412',
        grade: 'Sahih',
        arabic: 'نِعْمَتَانِ مَغْبُونٌ فِيهِمَا كَثِيرٌ مِنَ النَّاسِ الصِّحَّةُ وَالْفَرَاغُ',
        english: 'Two blessings are wasted by many people: good health and free time.',
        urdu: 'دو نعمتیں ایسی ہیں جن کی قدر میں بہت سے لوگ خسارے میں رہتے ہیں: صحت اور فراغت۔',
        takeaway: 'Treating each quiet hour as a gift transforms daily productivity.',
      },
    ],
  },
  {
    id: 'loneliness-peace',
    title: 'Feeling Alone or Disconnected',
    arabicLabel: 'الأنس بالله',
    urduTitle: 'تنہائی کا احساس اور دل کا سکون',
    category: 'Heart & Mind',
    summary: 'Remembering Allah’s companionship while building gentle, faithful community ties.',
    practicalSteps: [
      'Spend quiet time in the Quran or last third of the night in intimate conversation with Allah.',
      'Join a local masjid gathering or circle of beneficial knowledge once a week.',
      'Offer a smile or greeting—even small kindnesses soften isolation.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 7405',
        grade: 'Sahih',
        arabic: 'أَنَا عِنْدَ ظَنِّ عَبْدِي بِي وَأَنَا مَعَهُ إِذَا ذَكَرَنِي',
        english: 'Allah says: I am as My servant thinks of Me, and I am with him when he remembers Me.',
        urdu: 'اللہ تعالیٰ فرماتا ہے: میں اپنے بندے کے گمان کے مطابق ہوں، اور جب وہ مجھے یاد کرتا ہے تو میں اس کے ساتھ ہوتا ہوں۔',
        takeaway: 'No soul who remembers Allah sincerely is ever truly alone.',
      },
    ],
  },
  {
    id: 'depression-hopelessness',
    title: 'Hopelessness & Heavy Despair',
    arabicLabel: 'حسن الظن بالله',
    urduTitle: 'مایوسی، ناامیدی اور حوصلہ',
    category: 'Heart & Mind',
    summary: 'Renewing hope in Allah’s unseen plan when life feels dark or exhausting.',
    practicalSteps: [
      'Never ask for harm or despair of mercy; Allah turns every night into dawn.',
      'Reach out to trustworthy loved ones and seek qualified care alongside prayer.',
      'Anchor each day with one small act of gratitude and Salah.',
    ],
    hadiths: [
      {
        reference: 'Sahih Muslim 2999',
        grade: 'Sahih',
        arabic: 'عَجَبًا لِأَمْرِ الْمُؤْمِنِ إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ',
        english: 'How wondrous is the affair of the believer, for all of his affair is good: in ease he is grateful, and in hardship he is patient.',
        urdu: 'مومن کا معاملہ عجیب ہے، اس کے ہر معاملے میں خیر ہے؛ خوشی میں شکر کرتا ہے اور مصیبت میں صبر کرتا ہے، دونوں اس کے لیے بہتر ہیں۔',
        takeaway: 'No season of pain is ever wasted in the eyes of the Most Merciful.',
      },
    ],
  },
  {
    id: 'work-stress-burnout',
    title: 'Work Stress, Exhaustion & Burnout',
    arabicLabel: 'الرفق بالنفس',
    urduTitle: 'کام کا دباؤ، تھکن اور ذہنی آرام',
    category: 'Provision & Work',
    summary: 'Balancing excellence in livelihood with gentle rest and honor for your body.',
    practicalSteps: [
      'Give your body its due right: sleep, nutritious food, and quiet breathing breaks.',
      'Work diligently without allowing harsh anxiety to steal family peace.',
      'Recite SubhanAllah 33x, Alhamdulillah 33x, and Allahu Akbar 34x before sleeping (Prophetic remedy for exhaustion).',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 5199',
        grade: 'Sahih',
        arabic: 'إِنَّ لِجَسَدِكَ عَلَيْكَ حَقًّا',
        english: 'Indeed, your body has a right over you.',
        urdu: 'بے شک تمہارے جسم کا بھی تم پر حق ہے۔',
        takeaway: 'Rest and balance are prophetic obligations, not selfishness.',
      },
    ],
  },
  {
    id: 'job-loss-uncertainty',
    title: 'Job Loss & Career Uncertainty',
    arabicLabel: 'التوكل في الرزق',
    urduTitle: 'ملازمت کا نقصان اور مستقبل کی فکر',
    category: 'Provision & Work',
    summary: 'Releasing panic during transitions while relying firmly on the True Provider.',
    practicalSteps: [
      'Apply, network, and upgrade skills with steady effort every morning.',
      'Remind yourself that your sustenance is written by Allah, never tied to a single employer.',
      'Recite “Hasbunallahu wa ni’mal-wakil” frequently for calm confidence.',
    ],
    hadiths: [
      {
        reference: 'Jami at-Tirmidhi 2344',
        grade: 'Sahih',
        arabic: 'لَوْ أَنَّكُمْ تَتَوَكَّلُونَ عَلَى اللَّهِ حَقَّ تَوَكُّلِهِ لَرَزَقَكُمْ كَمَا يَرْزُقُ الطَّيْرَ',
        english: 'If you relied upon Allah with true reliance, He would provide for you just as He provides for the birds: they leave hungry in the morning and return full in the evening.',
        urdu: 'اگر تم اللہ پر ایسا بھروسہ کرو جیسا بھروسے کا حق ہے تو وہ تمہیں ایسے رزق دے جیسے پرندوں کو دیتا ہے، جو صبح خالی پیٹ نکلتے ہیں اور شام کو سیر ہو کر لوٹتے ہیں۔',
        takeaway: 'Pair courageous daily action with unshakable trust in Allah.',
      },
    ],
  },
  {
    id: 'exam-study-pressure',
    title: 'Exam Stress & Seeking Success',
    arabicLabel: 'طلب العلم والنجاح',
    urduTitle: 'امتحانات کی تیاری اور کامیابی',
    category: 'Provision & Work',
    summary: 'Calming exam anxiety through honest preparation and prophetic prayers for understanding.',
    practicalSteps: [
      'Study consistently rather than cramming; start with “Rabbi zidni ‘ilma”.',
      'Honor your sleep before exam day so memory stays sharp and clear.',
      'Pray two rak’ahs before stepping out and ask Allah to make difficult questions easy.',
    ],
    hadiths: [
      {
        reference: 'Sahih Muslim 2699',
        grade: 'Sahih',
        arabic: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
        english: 'Whoever travels a path in search of knowledge, Allah makes easy for him a path to Paradise.',
        urdu: 'جو شخص علم کی تلاش میں کسی راستے پر چلتا ہے، اللہ تعالیٰ اس کے لیے جنت کا راستہ آسان فرما دیتا ہے۔',
        takeaway: 'Sincere learning with pure intention is an honored act of worship.',
      },
    ],
  },
  {
    id: 'addictions-bad-habits',
    title: 'Breaking Addictions & Bad Habits',
    arabicLabel: 'مجاهدة النفس',
    urduTitle: 'بری عادتوں اور لت سے چھٹکارا',
    category: 'Protection & Tawbah',
    summary: 'Gradual, compassionate steps to reclaim willpower and replace harm with light.',
    practicalSteps: [
      'Remove easy triggers from your phone, desk, and daily routine immediately.',
      'Replace empty idle moments with Quran, exercise, service, or good company.',
      'Whenever you slip, stand back up with fresh wudu and Tawbah right away.',
    ],
    hadiths: [
      {
        reference: 'Sahih Muslim 2664',
        grade: 'Sahih',
        arabic: 'الْمُؤْمِنُ الْقَوِيُّ خَيْرٌ وَأَحَبُّ إِلَى اللَّهِ مِنَ الْمُؤْمِنِ الضَّعِيفِ',
        english: 'The strong believer is better and more beloved to Allah than the weak believer, while there is good in both.',
        urdu: 'طاقتور (مضبوط ارادے والا) مومن کمزور مومن سے بہتر اور اللہ کے زیادہ محبوب ہے، حالانکہ دونوں میں خیر ہے۔',
        takeaway: 'Every disciplined “no” builds spiritual muscle and self-respect.',
      },
    ],
  },
  {
    id: 'pride-ego-arrogance',
    title: 'Overcoming Pride, Ego & Arrogance',
    arabicLabel: 'التواضع ولين الجانب',
    urduTitle: 'تکبر کا خاتمہ اور عاجزی',
    category: 'Heart & Mind',
    summary: 'Cultivating humility before Allah and gentleness toward every human being.',
    practicalSteps: [
      'Greet everyone warmly first, regardless of status or wealth.',
      'Accept sincere advice gratefully without getting defensive.',
      'Serve others quietly where no applause or recognition awaits.',
    ],
    hadiths: [
      {
        reference: 'Sahih Muslim 2588',
        grade: 'Sahih',
        arabic: 'وَمَا تَوَاضَعَ أَحَدٌ لِلَّهِ إِلَّا رَفَعَهُ اللَّهُ',
        english: 'No one humbles himself for the sake of Allah except that Allah elevates him.',
        urdu: 'جو شخص اللہ کی خاطر عاجزی اختیار کرتا ہے، اللہ تعالیٰ اسے بلندی عطا فرماتا ہے۔',
        takeaway: 'Quiet humility wins lasting respect from both Allah and people.',
      },
    ],
  },
  {
    id: 'injustice-wronged',
    title: 'Being Wronged & Facing Injustice',
    arabicLabel: 'نصرة المظلوم',
    urduTitle: 'ظلم کا سامنا اور صبر و دعا',
    category: 'Relationships',
    summary: 'Holding dignity, seeking lawful justice, and trusting the Supreme Judge.',
    practicalSteps: [
      'Take fair, lawful steps to protect your rights without descending into cruelty.',
      'Guard your own speech from injustice even toward someone who harmed you.',
      'Remember that the heartfelt dua of the oppressed is heard swiftly by Allah.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 2448',
        grade: 'Sahih',
        arabic: 'اتَّقِ دَعْوَةَ الْمَظْلُومِ فَإِنَّهُ لَيْسَ بَيْنَهَا وَبَيْنَ اللَّهِ حِجَابٌ',
        english: 'Beware of the supplication of the oppressed, for there is no barrier between it and Allah.',
        urdu: 'مظلوم کی بددعا (دعا) سے بچو، کیونکہ اس کے اور اللہ کے درمیان کوئی پردہ نہیں ہوتا۔',
        takeaway: 'Even when worldly doors shut, the court of Allah remains completely open.',
      },
    ],
  },
  {
    id: 'screen-distraction',
    title: 'Phone Addiction & Distracted Mind',
    arabicLabel: 'حفظ الوقت والقلب',
    urduTitle: 'موبائل کی لت اور ذہنی یکسوئی',
    category: 'Worship & Habits',
    summary: 'Reclaiming quiet attention for Quran, family presence, and meaningful deeds.',
    practicalSteps: [
      'Keep the phone outside arm’s reach for the first 30 minutes after Fajr and before sleep.',
      'Leave meaningful curiosity open and mute unnecessary alerts.',
      'Turn screen breaks into one minute of dhikr or walking outdoors.',
    ],
    hadiths: [
      {
        reference: 'Jami at-Tirmidhi 2317',
        grade: 'Hasan',
        arabic: 'مِنْ حُسْنِ إِسْلَامِ الْمَرْءِ تَرْكُهُ مَا لَا يَعْنِيهِ',
        english: 'Part of the perfection of a person’s Islam is leaving alone that which does not concern him.',
        urdu: 'انسان کے اسلام کی خوبیوں میں سے یہ ہے کہ وہ لایعنی (بے فائدہ) چیزوں کو چھوڑ دے۔',
        takeaway: 'Protecting your focus protects your peace and your Hereafter.',
      },
    ],
  },
  {
    id: 'greed-contentment',
    title: 'Greed, Restlessness & Lack of Contentment',
    arabicLabel: 'الغنى غنى النفس',
    urduTitle: 'لالچ سے نجات اور دل کی قناعت',
    category: 'Provision & Work',
    summary: 'Discovering true richness inside a calm, grateful heart rather than endless accumulation.',
    practicalSteps: [
      'Write or reflect on three blessings you already hold every morning.',
      'Avoid impulse spending driven by comparison or envy.',
      'Celebrate simplicity and share excess generously with those in need.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 6446',
        grade: 'Sahih',
        arabic: 'لَيْسَ الْغِنَى عَنْ كَثْرَةِ الْعَرَضِ وَلَكِنَّ الْغِنَى غِنَى النَّفْسِ',
        english: 'Richness is not having many worldly possessions; rather, true richness is the richness of the soul.',
        urdu: 'اصل مالداری ساز و سامان کی کثرت سے نہیں ہے، بلکہ اصل مالداری دل کی بے نیازی (قناعت) ہے۔',
        takeaway: 'A contented heart owns more peace than a house full of silver.',
      },
    ],
  },
  {
    id: 'fear-death-uncertainty',
    title: 'Fear of Death & Tomorrow’s Uncertainty',
    arabicLabel: 'حسن الختام',
    urduTitle: 'موت کا خوف اور آخرت کی تیاری',
    category: 'Protection & Tawbah',
    summary: 'Transforming fear of the end into serene hope, love of Allah, and daily readiness.',
    practicalSteps: [
      'Fulfill daily prayers gently and clear any owed apologies or debts.',
      'Give quiet charity that brings comfort to others and lightness to your heart.',
      'Balance mindful awe with bright hope in Allah’s boundless mercy.',
    ],
    hadiths: [
      {
        reference: 'Sahih al-Bukhari 6507',
        grade: 'Sahih',
        arabic: 'مَنْ أَحَبَّ لِقَاءَ اللَّهِ أَحَبَّ اللَّهُ لِقَاءَهُ',
        english: 'Whoever loves to meet Allah, Allah loves to meet him.',
        urdu: 'جو شخص اللہ سے ملاقات کو پسند کرتا ہے، اللہ بھی اس سے ملاقات کو پسند فرماتا ہے۔',
        takeaway: 'Good deeds turn uncertainty about the future into quiet anticipation of mercy.',
      },
    ],
  },
];
