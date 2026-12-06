export interface DistrictPortal {
  slug: string;
  nameEn: string;
  nameBn: string;
  url: string;
  upazilas: { nameEn: string; nameBn: string }[];
}

export interface DivisionInfo {
  slug: string;
  nameEn: string;
  nameBn: string;
  portalUrl: string;
  districts: DistrictPortal[];
}

export const BANGLADESH_DIVISIONS: DivisionInfo[] = [
  {
    slug: 'dhaka',
    nameEn: 'Dhaka Division',
    nameBn: 'ঢাকা বিভাগ',
    portalUrl: 'https://dhakadiv.gov.bd',
    districts: [
      {
        slug: 'dhaka',
        nameEn: 'Dhaka',
        nameBn: 'ঢাকা',
        url: 'https://www.dhaka.gov.bd',
        upazilas: [
          { nameEn: 'Dhamrai', nameBn: 'ধামরাই' },
          { nameEn: 'Dohar', nameBn: 'দোহার' },
          { nameEn: 'Keraniganj', nameBn: 'কেরানীগঞ্জ' },
          { nameEn: 'Nawabganj', nameBn: 'নবাবগঞ্জ' },
          { nameEn: 'Savar', nameBn: 'সাভার' },
        ],
      },
      {
        slug: 'gazipur',
        nameEn: 'Gazipur',
        nameBn: 'গাজীপুর',
        url: 'https://www.gazipur.gov.bd',
        upazilas: [
          { nameEn: 'Gazipur Sadar', nameBn: 'গাজীপুর সদর' },
          { nameEn: 'Kaliakair', nameBn: 'কালিয়াকৈর' },
          { nameEn: 'Kaliganj', nameBn: 'কালীগঞ্জ' },
          { nameEn: 'Kapasia', nameBn: 'কাপাসিয়া' },
          { nameEn: 'Sreepur', nameBn: 'শ্রীপুর' },
        ],
      },
      {
        slug: 'narayanganj',
        nameEn: 'Narayanganj',
        nameBn: 'নারায়ণগঞ্জ',
        url: 'https://www.narayanganj.gov.bd',
        upazilas: [
          { nameEn: 'Araihazar', nameBn: 'আড়াইহাজার' },
          { nameEn: 'Bandar', nameBn: 'বন্দর' },
          { nameEn: 'Narayanganj Sadar', nameBn: 'নারায়ণগঞ্জ সদর' },
          { nameEn: 'Rupganj', nameBn: 'রূপগঞ্জ' },
          { nameEn: 'Sonargaon', nameBn: 'সোনারগাঁও' },
        ],
      },
      {
        slug: 'tangail',
        nameEn: 'Tangail',
        nameBn: 'টাঙ্গাইল',
        url: 'https://www.tangail.gov.bd',
        upazilas: [
          { nameEn: 'Tangail Sadar', nameBn: 'টাঙ্গাইল সদর' },
          { nameEn: 'Mirzapur', nameBn: 'মির্জাপুর' },
          { nameEn: 'Sakhipur', nameBn: 'সখিপুর' },
          { nameEn: 'Kalihati', nameBn: 'কালিহাতী' },
          { nameEn: 'Madhupur', nameBn: 'মধুপুর' },
        ],
      },
      {
        slug: 'narsingdi',
        nameEn: 'Narsingdi',
        nameBn: 'নরসিংদী',
        url: 'https://www.narsingdi.gov.bd',
        upazilas: [
          { nameEn: 'Narsingdi Sadar', nameBn: 'নরসিংদী সদর' },
          { nameEn: 'Belabo', nameBn: 'বেলাবো' },
          { nameEn: 'Monohardi', nameBn: 'মনোহরদী' },
          { nameEn: 'Palash', nameBn: 'পলাশ' },
          { nameEn: 'Raipura', nameBn: 'রায়পুরা' },
          { nameEn: 'Shibpur', nameBn: 'শিবপুর' },
        ],
      },
      {
        slug: 'munshiganj',
        nameEn: 'Munshiganj',
        nameBn: 'মুন্সীগঞ্জ',
        url: 'https://www.munshiganj.gov.bd',
        upazilas: [
          { nameEn: 'Munshiganj Sadar', nameBn: 'মুন্সীগঞ্জ সদর' },
          { nameEn: 'Gazaria', nameBn: 'গজারিয়া' },
          { nameEn: 'Lohajang', nameBn: 'লৌহজং' },
          { nameEn: 'Sirajdikhan', nameBn: 'সিরাজদিখান' },
          { nameEn: 'Sreenagar', nameBn: 'শ্রীনগর' },
          { nameEn: 'Tongibari', nameBn: 'টঙ্গীবাড়ি' },
        ],
      },
      {
        slug: 'manikganj',
        nameEn: 'Manikganj',
        nameBn: 'মানিকগঞ্জ',
        url: 'https://www.manikganj.gov.bd',
        upazilas: [
          { nameEn: 'Manikganj Sadar', nameBn: 'মানিকগঞ্জ সদর' },
          { nameEn: 'Singair', nameBn: 'সিংগাইর' },
          { nameEn: 'Shivalaya', nameBn: 'শিবালয়' },
          { nameEn: 'Saturia', nameBn: 'সাটুরিয়া' },
        ],
      },
      {
        slug: 'faridpur',
        nameEn: 'Faridpur',
        nameBn: 'ফরিদপুর',
        url: 'https://www.faridpur.gov.bd',
        upazilas: [
          { nameEn: 'Faridpur Sadar', nameBn: 'ফরিদপুর সদর' },
          { nameEn: 'Bhanga', nameBn: 'ভাঙ্গা' },
          { nameEn: 'Boalmari', nameBn: 'বোয়ালমারী' },
        ],
      },
      {
        slug: 'kishoreganj',
        nameEn: 'Kishoreganj',
        nameBn: 'কিশোরগঞ্জ',
        url: 'https://www.kishoreganj.gov.bd',
        upazilas: [
          { nameEn: 'Kishoreganj Sadar', nameBn: 'কিশোরগঞ্জ সদর' },
          { nameEn: 'Bhairab', nameBn: 'ভৈরব' },
          { nameEn: 'Bajitpur', nameBn: 'বাজিতপুর' },
        ],
      },
      {
        slug: 'gopalganj',
        nameEn: 'Gopalganj',
        nameBn: 'গোপালগঞ্জ',
        url: 'https://www.gopalganj.gov.bd',
        upazilas: [
          { nameEn: 'Gopalganj Sadar', nameBn: 'গোপালগঞ্জ সদর' },
          { nameEn: 'Tungipara', nameBn: 'টুঙ্গিপাড়া' },
          { nameEn: 'Kotalipara', nameBn: 'কোটালীপাড়া' },
        ],
      },
      {
        slug: 'madaripur',
        nameEn: 'Madaripur',
        nameBn: 'মাদারীপুর',
        url: 'https://www.madaripur.gov.bd',
        upazilas: [
          { nameEn: 'Madaripur Sadar', nameBn: 'মাদারীপুর সদর' },
          { nameEn: 'Kalkini', nameBn: 'কালকিনি' },
          { nameEn: 'Rajoir', nameBn: 'রাজৈর' },
          { nameEn: 'Shibchar', nameBn: 'শিবচর' },
        ],
      },
      {
        slug: 'rajbari',
        nameEn: 'Rajbari',
        nameBn: 'রাজবাড়ী',
        url: 'https://www.rajbari.gov.bd',
        upazilas: [
          { nameEn: 'Rajbari Sadar', nameBn: 'রাজবাড়ী সদর' },
          { nameEn: 'Goalanda', nameBn: 'গোয়ালন্দ' },
          { nameEn: 'Pangsha', nameBn: 'পাংশা' },
        ],
      },
      {
        slug: 'shariatpur',
        nameEn: 'Shariatpur',
        nameBn: 'শরীয়তপুর',
        url: 'https://www.shariatpur.gov.bd',
        upazilas: [
          { nameEn: 'Shariatpur Sadar', nameBn: 'শরীয়তপুর সদর' },
          { nameEn: 'Damudya', nameBn: 'ডামুড্যা' },
          { nameEn: 'Naria', nameBn: 'নড়িয়া' },
          { nameEn: 'Zajira', nameBn: 'জাজিরা' },
        ],
      },
    ],
  },
  {
    slug: 'chattogram',
    nameEn: 'Chattogram Division',
    nameBn: 'চট্টগ্রাম বিভাগ',
    portalUrl: 'https://chittagongdiv.gov.bd',
    districts: [
      {
        slug: 'chattogram',
        nameEn: 'Chattogram',
        nameBn: 'চট্টগ্রাম',
        url: 'https://www.chittagong.gov.bd',
        upazilas: [
          { nameEn: 'Hathazari', nameBn: 'হাটহাজারী' },
          { nameEn: 'Patiya', nameBn: 'পটিয়া' },
          { nameEn: 'Sitakunda', nameBn: 'সীতাকুণ্ড' },
          { nameEn: 'Raozan', nameBn: 'রাউজান' },
          { nameEn: 'Mirsharai', nameBn: 'মীরসরাই' },
        ],
      },
      {
        slug: 'coxsbazar',
        nameEn: "Cox's Bazar",
        nameBn: 'কক্সবাজার',
        url: 'https://www.coxsbazar.gov.bd',
        upazilas: [
          { nameEn: "Cox's Bazar Sadar", nameBn: 'কক্সবাজার সদর' },
          { nameEn: 'Chakaria', nameBn: 'চকরিয়া' },
          { nameEn: 'Teknaf', nameBn: 'টেকনাফ' },
          { nameEn: 'Ukhiya', nameBn: 'উখিয়া' },
          { nameEn: 'Maheshkhali', nameBn: 'মহেশখালী' },
        ],
      },
      {
        slug: 'cumilla',
        nameEn: 'Cumilla',
        nameBn: 'কুমিল্লা',
        url: 'https://www.comilla.gov.bd',
        upazilas: [
          { nameEn: 'Cumilla Adarsha Sadar', nameBn: 'কুমিল্লা আদর্শ সদর' },
          { nameEn: 'Daudkandi', nameBn: 'দাউদকান্দি' },
          { nameEn: 'Laksam', nameBn: 'লাকসাম' },
          { nameEn: 'Chandina', nameBn: 'চান্দিনা' },
        ],
      },
      {
        slug: 'brahmanbaria',
        nameEn: 'Brahmanbaria',
        nameBn: 'ব্রাহ্মণবাড়িয়া',
        url: 'https://www.brahmanbaria.gov.bd',
        upazilas: [
          { nameEn: 'Brahmanbaria Sadar', nameBn: 'ব্রাহ্মণবাড়িয়া সদর' },
          { nameEn: 'Ashuganj', nameBn: 'আশুগঞ্জ' },
          { nameEn: 'Kasba', nameBn: 'কসবা' },
        ],
      },
      {
        slug: 'chandpur',
        nameEn: 'Chandpur',
        nameBn: 'চাঁদপুর',
        url: 'https://www.chandpur.gov.bd',
        upazilas: [
          { nameEn: 'Chandpur Sadar', nameBn: 'চাঁদপুর সদর' },
          { nameEn: 'Hajiganj', nameBn: 'হাজীগঞ্জ' },
          { nameEn: 'Matlab Uttar', nameBn: 'মতলব উত্তর' },
        ],
      },
      {
        slug: 'feni',
        nameEn: 'Feni',
        nameBn: 'ফেনী',
        url: 'https://www.feni.gov.bd',
        upazilas: [
          { nameEn: 'Feni Sadar', nameBn: 'ফেনী সদর' },
          { nameEn: 'Chhagalnaiya', nameBn: 'ছাগলনাইয়া' },
          { nameEn: 'Daganbhuiyan', nameBn: 'দাগনভূঞা' },
        ],
      },
      {
        slug: 'noakhali',
        nameEn: 'Noakhali',
        nameBn: 'নোয়াখালী',
        url: 'https://www.noakhali.gov.bd',
        upazilas: [
          { nameEn: 'Noakhali Sadar', nameBn: 'নোয়াখালী সদর' },
          { nameEn: 'Begumganj', nameBn: 'বেগমগঞ্জ' },
          { nameEn: 'Companiganj', nameBn: 'কোম্পানীগঞ্জ' },
        ],
      },
      {
        slug: 'lakshmipur',
        nameEn: 'Lakshmipur',
        nameBn: 'লক্ষ্মীপুর',
        url: 'https://www.lakshmipur.gov.bd',
        upazilas: [
          { nameEn: 'Lakshmipur Sadar', nameBn: 'লক্ষ্মীপুর সদর' },
          { nameEn: 'Raipur', nameBn: 'রায়পুর' },
          { nameEn: 'Ramganj', nameBn: 'রামগঞ্জ' },
        ],
      },
      {
        slug: 'rangamati',
        nameEn: 'Rangamati',
        nameBn: 'রাঙ্গামাটি',
        url: 'https://www.rangamati.gov.bd',
        upazilas: [
          { nameEn: 'Rangamati Sadar', nameBn: 'রাঙ্গামাটি সদর' },
          { nameEn: 'Kaptai', nameBn: 'কাপ্তাই' },
          { nameEn: 'Baghaichhari', nameBn: 'বাঘাইছড়ি' },
        ],
      },
      {
        slug: 'bandarban',
        nameEn: 'Bandarban',
        nameBn: 'বান্দরবান',
        url: 'https://www.bandarban.gov.bd',
        upazilas: [
          { nameEn: 'Bandarban Sadar', nameBn: 'বান্দরবান সদর' },
          { nameEn: 'Lama', nameBn: 'লামা' },
          { nameEn: 'Thanchi', nameBn: 'থানচি' },
        ],
      },
      {
        slug: 'khagrachhari',
        nameEn: 'Khagrachhari',
        nameBn: 'খাগড়াছড়ি',
        url: 'https://www.khagrachhari.gov.bd',
        upazilas: [
          { nameEn: 'Khagrachhari Sadar', nameBn: 'খাগড়াছড়ি সদর' },
          { nameEn: 'Dighinala', nameBn: 'দিঘীনালা' },
          { nameEn: 'Ramgarh', nameBn: 'রামগড়' },
        ],
      },
    ],
  },
  {
    slug: 'rajshahi',
    nameEn: 'Rajshahi Division',
    nameBn: 'রাজশাহী বিভাগ',
    portalUrl: 'https://rajshahidiv.gov.bd',
    districts: [
      {
        slug: 'rajshahi',
        nameEn: 'Rajshahi',
        nameBn: 'রাজশাহী',
        url: 'https://www.rajshahi.gov.bd',
        upazilas: [
          { nameEn: 'Paba', nameBn: 'পবা' },
          { nameEn: 'Godagari', nameBn: 'গোদাগাড়ী' },
          { nameEn: 'Tanore', nameBn: 'তানোর' },
          { nameEn: 'Bagha', nameBn: 'বাঘা' },
        ],
      },
      {
        slug: 'bogura',
        nameEn: 'Bogura',
        nameBn: 'বগুড়া',
        url: 'https://www.bogra.gov.bd',
        upazilas: [
          { nameEn: 'Bogura Sadar', nameBn: 'বগুড়া সদর' },
          { nameEn: 'Sherpur', nameBn: 'শেরপুর' },
          { nameEn: 'Shibganj', nameBn: 'শিবগঞ্জ' },
        ],
      },
      {
        slug: 'pabna',
        nameEn: 'Pabna',
        nameBn: 'পাবনা',
        url: 'https://www.pabna.gov.bd',
        upazilas: [
          { nameEn: 'Pabna Sadar', nameBn: 'পাবনা সদর' },
          { nameEn: 'Ishwardi', nameBn: 'ঈশ্বরদী' },
          { nameEn: 'Bera', nameBn: 'বেড়া' },
        ],
      },
      {
        slug: 'sirajganj',
        nameEn: 'Sirajganj',
        nameBn: 'সিরাজগঞ্জ',
        url: 'https://www.sirajganj.gov.bd',
        upazilas: [
          { nameEn: 'Sirajganj Sadar', nameBn: 'সিরাজগঞ্জ সদর' },
          { nameEn: 'Shahjadpur', nameBn: 'শাহজাদপুর' },
          { nameEn: 'Ullapara', nameBn: 'উল্লাপাড়া' },
        ],
      },
      {
        slug: 'naogaon',
        nameEn: 'Naogaon',
        nameBn: 'নওগাঁ',
        url: 'https://www.naogaon.gov.bd',
        upazilas: [
          { nameEn: 'Naogaon Sadar', nameBn: 'নওগাঁ সদর' },
          { nameEn: 'Badalgachhi', nameBn: 'বদলগাছী' },
          { nameEn: 'Mohadevpur', nameBn: 'মহাদেবপুর' },
        ],
      },
      {
        slug: 'natore',
        nameEn: 'Natore',
        nameBn: 'নাটোর',
        url: 'https://www.natore.gov.bd',
        upazilas: [
          { nameEn: 'Natore Sadar', nameBn: 'নাটোর সদর' },
          { nameEn: 'Singra', nameBn: 'সিংড়া' },
          { nameEn: 'Baraigram', nameBn: 'বড়াইগ্রাম' },
        ],
      },
      {
        slug: 'chapainawabganj',
        nameEn: 'Chapainawabganj',
        nameBn: 'চাঁপাইনবাবগঞ্জ',
        url: 'https://www.chapainawabganj.gov.bd',
        upazilas: [
          { nameEn: 'Chapainawabganj Sadar', nameBn: 'চাঁপাইনবাবগঞ্জ সদর' },
          { nameEn: 'Shibganj', nameBn: 'শিবগঞ্জ' },
          { nameEn: 'Nachole', nameBn: 'নাচোল' },
        ],
      },
      {
        slug: 'joypurhat',
        nameEn: 'Joypurhat',
        nameBn: 'জয়পুরহাট',
        url: 'https://www.joypurhat.gov.bd',
        upazilas: [
          { nameEn: 'Joypurhat Sadar', nameBn: 'জয়পুরহাট সদর' },
          { nameEn: 'Kalai', nameBn: 'কালাই' },
          { nameEn: 'Panchbibi', nameBn: 'পাঁচবিবি' },
        ],
      },
    ],
  },
  {
    slug: 'khulna',
    nameEn: 'Khulna Division',
    nameBn: 'খুলনা বিভাগ',
    portalUrl: 'https://khulnadiv.gov.bd',
    districts: [
      {
        slug: 'khulna',
        nameEn: 'Khulna',
        nameBn: 'খুলনা',
        url: 'https://www.khulna.gov.bd',
        upazilas: [
          { nameEn: 'Dumuria', nameBn: 'ডুমুরিয়া' },
          { nameEn: 'Phultala', nameBn: 'ফুলতলা' },
          { nameEn: 'Batiaghata', nameBn: 'বটিয়াঘাটা' },
          { nameEn: 'Dacope', nameBn: 'দাকোপ' },
        ],
      },
      {
        slug: 'jashore',
        nameEn: 'Jashore',
        nameBn: 'যশোর',
        url: 'https://www.jessore.gov.bd',
        upazilas: [
          { nameEn: 'Jashore Sadar', nameBn: 'যশোর সদর' },
          { nameEn: 'Jhikargachha', nameBn: 'ঝিকরগাছা' },
          { nameEn: 'Sharsha', nameBn: 'শার্শা' },
        ],
      },
      {
        slug: 'satkhira',
        nameEn: 'Satkhira',
        nameBn: 'সাতক্ষীরা',
        url: 'https://www.satkhira.gov.bd',
        upazilas: [
          { nameEn: 'Satkhira Sadar', nameBn: 'সাতক্ষীরা সদর' },
          { nameEn: 'Shyamnagar', nameBn: 'শ্যামনগর' },
          { nameEn: 'Kaliganj', nameBn: 'কালীগঞ্জ' },
        ],
      },
      {
        slug: 'bagerhat',
        nameEn: 'Bagerhat',
        nameBn: 'বাগেরহাট',
        url: 'https://www.bagerhat.gov.bd',
        upazilas: [
          { nameEn: 'Bagerhat Sadar', nameBn: 'বাগেরহাট সদর' },
          { nameEn: 'Mongla', nameBn: 'মোংলা' },
          { nameEn: 'Rampal', nameBn: 'রামপাল' },
        ],
      },
      {
        slug: 'kushtia',
        nameEn: 'Kushtia',
        nameBn: 'কুষ্টিয়া',
        url: 'https://www.kushtia.gov.bd',
        upazilas: [
          { nameEn: 'Kushtia Sadar', nameBn: 'কুষ্টিয়া সদর' },
          { nameEn: 'Kumarkhali', nameBn: 'কুমারখালী' },
          { nameEn: 'Bheramara', nameBn: 'ভেড়ামারা' },
        ],
      },
      {
        slug: 'jhenaidah',
        nameEn: 'Jhenaidah',
        nameBn: 'ঝিনাইদহ',
        url: 'https://www.jhenaidah.gov.bd',
        upazilas: [
          { nameEn: 'Jhenaidah Sadar', nameBn: 'ঝিনাইদহ সদর' },
          { nameEn: 'Kaliganj', nameBn: 'কালীগঞ্জ' },
          { nameEn: 'Shailkupa', nameBn: 'শৈলকুপা' },
        ],
      },
      {
        slug: 'magura',
        nameEn: 'Magura',
        nameBn: 'মাগুরা',
        url: 'https://www.magura.gov.bd',
        upazilas: [
          { nameEn: 'Magura Sadar', nameBn: 'মাগুরা সদর' },
          { nameEn: 'Shalikha', nameBn: 'শালিখা' },
          { nameEn: 'Sreepur', nameBn: 'শ্রীপুর' },
        ],
      },
      {
        slug: 'narail',
        nameEn: 'Narail',
        nameBn: 'নড়াইল',
        url: 'https://www.narail.gov.bd',
        upazilas: [
          { nameEn: 'Narail Sadar', nameBn: 'নড়াইল সদর' },
          { nameEn: 'Kalia', nameBn: 'কালিয়া' },
          { nameEn: 'Lohagara', nameBn: 'লোহাগড়া' },
        ],
      },
      {
        slug: 'chuadanga',
        nameEn: 'Chuadanga',
        nameBn: 'চুয়াডাঙ্গা',
        url: 'https://www.chuadanga.gov.bd',
        upazilas: [
          { nameEn: 'Chuadanga Sadar', nameBn: 'চুয়াডাঙ্গা সদর' },
          { nameEn: 'Alamdanga', nameBn: 'আলমডাঙ্গা' },
          { nameEn: 'Damurhuda', nameBn: 'দামুড়হুদা' },
        ],
      },
      {
        slug: 'meherpur',
        nameEn: 'Meherpur',
        nameBn: 'মেহেরপুর',
        url: 'https://www.meherpur.gov.bd',
        upazilas: [
          { nameEn: 'Meherpur Sadar', nameBn: 'মেহেরপুর সদর' },
          { nameEn: 'Gangni', nameBn: 'গাংনী' },
          { nameEn: 'Mujibnagar', nameBn: 'মুজিবনগর' },
        ],
      },
    ],
  },
  {
    slug: 'barishal',
    nameEn: 'Barishal Division',
    nameBn: 'বরিশাল বিভাগ',
    portalUrl: 'https://barisaldiv.gov.bd',
    districts: [
      {
        slug: 'barishal',
        nameEn: 'Barishal',
        nameBn: 'বরিশাল',
        url: 'https://www.barisal.gov.bd',
        upazilas: [
          { nameEn: 'Barishal Sadar', nameBn: 'বরিশাল সদর' },
          { nameEn: 'Bakerganj', nameBn: 'বাকেরগঞ্জ' },
          { nameEn: 'Babuganj', nameBn: 'বাবুগঞ্জ' },
        ],
      },
      {
        slug: 'bhola',
        nameEn: 'Bhola',
        nameBn: 'ভোলা',
        url: 'https://www.bhola.gov.bd',
        upazilas: [
          { nameEn: 'Bhola Sadar', nameBn: 'ভোলা সদর' },
          { nameEn: 'Char Fasson', nameBn: 'চরফ্যাশন' },
          { nameEn: 'Lalmohan', nameBn: 'লালমোহন' },
        ],
      },
      {
        slug: 'patuakhali',
        nameEn: 'Patuakhali',
        nameBn: 'পটুয়াখালী',
        url: 'https://www.patuakhali.gov.bd',
        upazilas: [
          { nameEn: 'Patuakhali Sadar', nameBn: 'পটুয়াখালী সদর' },
          { nameEn: 'Kalapara', nameBn: 'কলাপাড়া' },
          { nameEn: 'Galachipa', nameBn: 'গলাচিপা' },
        ],
      },
      {
        slug: 'pirojpur',
        nameEn: 'Pirojpur',
        nameBn: 'পিরোজপুর',
        url: 'https://www.pirojpur.gov.bd',
        upazilas: [
          { nameEn: 'Pirojpur Sadar', nameBn: 'পিরোজপুর সদর' },
          { nameEn: 'Mathbaria', nameBn: 'মঠবাড়িয়া' },
          { nameEn: 'Bhandaria', nameBn: 'ভান্ডারিয়া' },
        ],
      },
      {
        slug: 'jhalokati',
        nameEn: 'Jhalokati',
        nameBn: 'ঝালকাঠি',
        url: 'https://www.jhalokathi.gov.bd',
        upazilas: [
          { nameEn: 'Jhalokati Sadar', nameBn: 'ঝালকাঠি সদর' },
          { nameEn: 'Kathalia', nameBn: 'কাঁঠালিয়া' },
          { nameEn: 'Nalchity', nameBn: 'নলছিটি' },
        ],
      },
      {
        slug: 'barguna',
        nameEn: 'Barguna',
        nameBn: 'বরগুনা',
        url: 'https://www.barguna.gov.bd',
        upazilas: [
          { nameEn: 'Barguna Sadar', nameBn: 'বরগুনা সদর' },
          { nameEn: 'Amtali', nameBn: 'আমতলী' },
          { nameEn: 'Patharghata', nameBn: 'পাথরঘাটা' },
        ],
      },
    ],
  },
  {
    slug: 'sylhet',
    nameEn: 'Sylhet Division',
    nameBn: 'সিলেট বিভাগ',
    portalUrl: 'https://sylhetdiv.gov.bd',
    districts: [
      {
        slug: 'sylhet',
        nameEn: 'Sylhet',
        nameBn: 'সিলেট',
        url: 'https://www.sylhet.gov.bd',
        upazilas: [
          { nameEn: 'Sylhet Sadar', nameBn: 'সিলেট সদর' },
          { nameEn: 'Beanibazar', nameBn: 'বিয়ানীবাজার' },
          { nameEn: 'Golapganj', nameBn: 'গোলাপগঞ্জ' },
          { nameEn: 'Companiganj', nameBn: 'কোম্পানীগঞ্জ' },
        ],
      },
      {
        slug: 'moulvibazar',
        nameEn: 'Moulvibazar',
        nameBn: 'মৌলভীবাজার',
        url: 'https://www.moulvibazar.gov.bd',
        upazilas: [
          { nameEn: 'Moulvibazar Sadar', nameBn: 'মৌলভীবাজার সদর' },
          { nameEn: 'Sreemangal', nameBn: 'শ্রীমঙ্গল' },
          { nameEn: 'Kulaura', nameBn: 'কুলাউড়া' },
        ],
      },
      {
        slug: 'habiganj',
        nameEn: 'Habiganj',
        nameBn: 'হবিগঞ্জ',
        url: 'https://www.habiganj.gov.bd',
        upazilas: [
          { nameEn: 'Habiganj Sadar', nameBn: 'হবিগঞ্জ সদর' },
          { nameEn: 'Madhabpur', nameBn: 'মাধবপুর' },
          { nameEn: 'Chunarughat', nameBn: 'চুনারুঘাট' },
        ],
      },
      {
        slug: 'sunamganj',
        nameEn: 'Sunamganj',
        nameBn: 'সুনামগঞ্জ',
        url: 'https://www.sunamganj.gov.bd',
        upazilas: [
          { nameEn: 'Sunamganj Sadar', nameBn: 'সুনামগঞ্জ সদর' },
          { nameEn: 'Chhatak', nameBn: 'ছাতক' },
          { nameEn: 'Tahirpur', nameBn: 'তাহিরপুর' },
        ],
      },
    ],
  },
  {
    slug: 'rangpur',
    nameEn: 'Rangpur Division',
    nameBn: 'রংপুর বিভাগ',
    portalUrl: 'https://rangpurdiv.gov.bd',
    districts: [
      {
        slug: 'rangpur',
        nameEn: 'Rangpur',
        nameBn: 'রংপুর',
        url: 'https://www.rangpur.gov.bd',
        upazilas: [
          { nameEn: 'Rangpur Sadar', nameBn: 'রংপুর সদর' },
          { nameEn: 'Badarganj', nameBn: 'বদরগঞ্জ' },
          { nameEn: 'Pirganj', nameBn: 'পীরগঞ্জ' },
        ],
      },
      {
        slug: 'dinajpur',
        nameEn: 'Dinajpur',
        nameBn: 'দিনাজপুর',
        url: 'https://www.dinajpur.gov.bd',
        upazilas: [
          { nameEn: 'Dinajpur Sadar', nameBn: 'দিনাজপুর সদর' },
          { nameEn: 'Birampur', nameBn: 'বিরামপুর' },
          { nameEn: 'Parbatipur', nameBn: 'পার্বতীপুর' },
        ],
      },
      {
        slug: 'gaibandha',
        nameEn: 'Gaibandha',
        nameBn: 'গাইবান্ধা',
        url: 'https://www.gaibandha.gov.bd',
        upazilas: [
          { nameEn: 'Gaibandha Sadar', nameBn: 'গাইবান্ধা সদর' },
          { nameEn: 'Gobindaganj', nameBn: 'গোবিন্দগঞ্জ' },
          { nameEn: 'Sundarganj', nameBn: 'সুন্দরগঞ্জ' },
        ],
      },
      {
        slug: 'kurigram',
        nameEn: 'Kurigram',
        nameBn: 'কুড়িগ্রাম',
        url: 'https://www.kurigram.gov.bd',
        upazilas: [
          { nameEn: 'Kurigram Sadar', nameBn: 'কুড়িগ্রাম সদর' },
          { nameEn: 'Nageshwari', nameBn: 'নাগেশ্বরী' },
          { nameEn: 'Ulipur', nameBn: 'উলিপুর' },
        ],
      },
      {
        slug: 'lalmonirhat',
        nameEn: 'Lalmonirhat',
        nameBn: 'লালমনিরহাট',
        url: 'https://www.lalmonirhat.gov.bd',
        upazilas: [
          { nameEn: 'Lalmonirhat Sadar', nameBn: 'লালমনিরহাট সদর' },
          { nameEn: 'Hatibandha', nameBn: 'হাতীবান্ধা' },
          { nameEn: 'Patgram', nameBn: 'পাটগ্রাম' },
        ],
      },
      {
        slug: 'nilphamari',
        nameEn: 'Nilphamari',
        nameBn: 'নীলফামারী',
        url: 'https://www.nilphamari.gov.bd',
        upazilas: [
          { nameEn: 'Nilphamari Sadar', nameBn: 'নীলফামারী সদর' },
          { nameEn: 'Saidpur', nameBn: 'সৈয়দপুর' },
          { nameEn: 'Jaldhaka', nameBn: 'জলঢাকা' },
        ],
      },
      {
        slug: 'panchagarh',
        nameEn: 'Panchagarh',
        nameBn: 'পঞ্চগড়',
        url: 'https://www.panchagarh.gov.bd',
        upazilas: [
          { nameEn: 'Panchagarh Sadar', nameBn: 'পঞ্চগড় সদর' },
          { nameEn: 'Tetulia', nameBn: 'তেঁতুলিয়া' },
          { nameEn: 'Debiganj', nameBn: 'দেবীগঞ্জ' },
        ],
      },
      {
        slug: 'thakurgaon',
        nameEn: 'Thakurgaon',
        nameBn: 'ঠাকুরগাঁও',
        url: 'https://www.thakurgaon.gov.bd',
        upazilas: [
          { nameEn: 'Thakurgaon Sadar', nameBn: 'ঠাকুরগাঁও সদর' },
          { nameEn: 'Pirganj', nameBn: 'পীরগঞ্জ' },
          { nameEn: 'Ranisankail', nameBn: 'রাণীশংকৈল' },
        ],
      },
    ],
  },
  {
    slug: 'mymensingh',
    nameEn: 'Mymensingh Division',
    nameBn: 'ময়মনসিংহ বিভাগ',
    portalUrl: 'https://mymensinghdiv.gov.bd',
    districts: [
      {
        slug: 'mymensingh',
        nameEn: 'Mymensingh',
        nameBn: 'ময়মনসিংহ',
        url: 'https://www.mymensingh.gov.bd',
        upazilas: [
          { nameEn: 'Mymensingh Sadar', nameBn: 'ময়মনসিংহ সদর' },
          { nameEn: 'Bhaluka', nameBn: 'ভালুকা' },
          { nameEn: 'Trishal', nameBn: 'ত্রিশাল' },
          { nameEn: 'Muktagachha', nameBn: 'মুক্তাগাছা' },
        ],
      },
      {
        slug: 'jamalpur',
        nameEn: 'Jamalpur',
        nameBn: 'জামালপুর',
        url: 'https://www.jamalpur.gov.bd',
        upazilas: [
          { nameEn: 'Jamalpur Sadar', nameBn: 'জামালপুর সদর' },
          { nameEn: 'Islampur', nameBn: 'ইসলামপুর' },
          { nameEn: 'Sarishabari', nameBn: 'সরিষাবাড়ী' },
        ],
      },
      {
        slug: 'netrokona',
        nameEn: 'Netrokona',
        nameBn: 'নেত্রকোণা',
        url: 'https://www.netrokona.gov.bd',
        upazilas: [
          { nameEn: 'Netrokona Sadar', nameBn: 'নেত্রকোণা সদর' },
          { nameEn: 'Durgapur', nameBn: 'দুর্গাপুর' },
          { nameEn: 'Kendua', nameBn: 'কেন্দুয়া' },
        ],
      },
      {
        slug: 'sherpur',
        nameEn: 'Sherpur',
        nameBn: 'শেরপুর',
        url: 'https://www.sherpur.gov.bd',
        upazilas: [
          { nameEn: 'Sherpur Sadar', nameBn: 'শেরপুর সদর' },
          { nameEn: 'Nalitabari', nameBn: 'নালিতাবাড়ী' },
          { nameEn: 'Nakla', nameBn: 'নকলা' },
        ],
      },
    ],
  },
];
