// Official 34 Gujarat Districts & 309 Talukas/City Revenue Zones (incl. Vav-Tharad & all 17 Sept 2025 new talukas) for cascading District -> Taluka selectors

export interface GujaratTaluka {
  gu: string;
  en: string;
}

export interface GujaratDistrict {
  gu: string;
  en: string;
  aliases?: string[];
  talukas: GujaratTaluka[];
}

export const GUJARAT_DISTRICTS: GujaratDistrict[] = [
  {
    gu: "અમદાવાદ",
    en: "Ahmedabad",
    talukas: [
      { gu: "અસારવા", en: "Asarwa" },
      { gu: "ઘાટલોડીયા", en: "Ghatlodia" },
      { gu: "દશક્રોઈ", en: "Daskroi" },
      { gu: "દેત્રોજ-રામપુરા", en: "Detroj-Rampura" },
      { gu: "ધંધુકા", en: "Dhandhuka" },
      { gu: "ધોલેરા", en: "Dholera" },
      { gu: "ધોળકા", en: "Dholka" },
      { gu: "બાવળા", en: "Bavla" },
      { gu: "મણિનગર", en: "Maninagar" },
      { gu: "માંડલ", en: "Mandal" },
      { gu: "વટવા", en: "Vatva" },
      { gu: "વિરમગામ", en: "Viramgam" },
      { gu: "વેજલપુર", en: "Vejalpur" },
      { gu: "સાણંદ", en: "Sanand" },
      { gu: "સાબરમતી", en: "Sabarmati" },
    ],
  },
  {
    gu: "અમરેલી",
    en: "Amreli",
    talukas: [
      { gu: "અમરેલી", en: "Amreli" },
      { gu: "અમરેલી શહેર", en: "Amreli City" },
      { gu: "કુંકાવાવ વડિયા", en: "Kunkavav Vadia" },
      { gu: "ખાંભા", en: "Khambha" },
      { gu: "જાફરાબાદ", en: "Jafrabad" },
      { gu: "ધારી", en: "Dhari" },
      { gu: "બગસરા", en: "Bagasara" },
      { gu: "બાબરા", en: "Babra" },
      { gu: "રાજુલા", en: "Rajula" },
      { gu: "લાઠી", en: "Lathi" },
      { gu: "લિલિયા", en: "Lilia" },
      { gu: "સાવરકુંડલા", en: "Savarkundla" },
    ],
  },
  {
    gu: "અરવલ્લી",
    en: "Aravalli",
    talukas: [
      { gu: "ધનસુરા", en: "Dhansura" },
      { gu: "બાયડ", en: "Bayad" },
      { gu: "ભિલોડા", en: "Bhiloda" },
      { gu: "માલપુર", en: "Malpur" },
      { gu: "મેઘરજ", en: "Meghraj" },
      { gu: "મોડાસા", en: "Modasa" },
      { gu: "શામળાજી", en: "Shamlaji" },
      { gu: "સાથંબા", en: "Sathamba" },
    ],
  },
  {
    gu: "આણંદ",
    en: "Anand",
    talukas: [
      { gu: "આંકલાવ", en: "Anklav" },
      { gu: "આણંદ", en: "Anand" },
      { gu: "આણંદ શહેર", en: "Anand City" },
      { gu: "ઉમરેઠ", en: "Umreth" },
      { gu: "ખંભાત", en: "Khambhat" },
      { gu: "તારાપુર", en: "Tarapur" },
      { gu: "પેટલાદ", en: "Petlad" },
      { gu: "બોરસદ", en: "Borsad" },
      { gu: "સોજિત્રા", en: "Sojitra" },
    ],
  },
  {
    gu: "કચ્છ",
    en: "Kutch",
    aliases: ["Kachchh"],
    talukas: [
      { gu: "અંજાર", en: "Anjar" },
      { gu: "અબડાસા", en: "Abdasa" },
      { gu: "ગાંધીધામ", en: "Gandhidham" },
      { gu: "નખત્રાણા", en: "Nakhatrana" },
      { gu: "ભચાઉ", en: "Bhachau" },
      { gu: "ભુજ", en: "Bhuj" },
      { gu: "ભુજ (શહેર)", en: "Bhuj City" },
      { gu: "માંડવી", en: "Mandvi" },
      { gu: "મુંદ્રા", en: "Mundra" },
      { gu: "રાપર", en: "Rapar" },
      { gu: "લખપત", en: "Lakhpat" },
    ],
  },
  {
    gu: "ખેડા",
    en: "Kheda",
    talukas: [
      { gu: "કઠલાલ", en: "Kathlal" },
      { gu: "કપડવંજ", en: "Kapadvanj" },
      { gu: "ખેડા", en: "Kheda" },
      { gu: "ગળતેશ્વર", en: "Galteshwar" },
      { gu: "ઠાસરા", en: "Thasra" },
      { gu: "નડીયાદ ગ્રામ્ય", en: "Nadiad Rural" },
      { gu: "નડીયાદ શહેર", en: "Nadiad City" },
      { gu: "ફાગવેલ", en: "Fagvel" },
      { gu: "મહુધા", en: "Mahudha" },
      { gu: "મહેમદાવાદ", en: "Mehmedabad" },
      { gu: "માતર", en: "Matar" },
      { gu: "વસો", en: "Vaso" },
    ],
  },
  {
    gu: "ગાંધીનગર",
    en: "Gandhinagar",
    talukas: [
      { gu: "કલોલ", en: "Kalol" },
      { gu: "કલોલ શહેર", en: "Kalol City" },
      { gu: "ગાંધીનગર", en: "Gandhinagar" },
      { gu: "દહેગામ", en: "Dehgam" },
      { gu: "માણસા", en: "Mansa" },
    ],
  },
  {
    gu: "ગીર સોમનાથ",
    en: "Gir Somnath",
    talukas: [
      { gu: "ઉના", en: "Una" },
      { gu: "કોડીનાર", en: "Kodinar" },
      { gu: "ગીર ગઢડા", en: "Gir Gadhada" },
      { gu: "તાલાલા", en: "Talala" },
      { gu: "પાટણ-વેરાવળ", en: "Patan-Veraval" },
      { gu: "વેરાવળ શહેર", en: "Veraval City" },
      { gu: "સુત્રાપાડા", en: "Sutrapada" },
    ],
  },
  {
    gu: "છોટાઉદેપુર",
    en: "Chhota Udaipur",
    talukas: [
      { gu: "કદવાલ", en: "Kadval" },
      { gu: "ક્વાંટ", en: "Kavant" },
      { gu: "છોટાઉદેપુર", en: "Chhota Udaipur" },
      { gu: "જેતપુર પાવી", en: "Jetpur Pavi" },
      { gu: "નસવાડી", en: "Naswadi" },
      { gu: "બોડેલી", en: "Bodeli" },
      { gu: "સંખેડા", en: "Sankheda" },
    ],
  },
  {
    gu: "જામનગર",
    en: "Jamnagar",
    talukas: [
      { gu: "કાલાવડ", en: "Kalavad" },
      { gu: "જામજોધપુર", en: "Jamjodhpur" },
      { gu: "જામનગર ગ્રામ્ય", en: "Jamnagar Rural" },
      { gu: "જામનગર શહેર", en: "Jamnagar City" },
      { gu: "જોડિયા", en: "Jodiya" },
      { gu: "ધ્રોલ", en: "Dhrol" },
      { gu: "લાલપુર", en: "Lalpur" },
    ],
  },
  {
    gu: "જુનાગઢ",
    en: "Junagadh",
    aliases: ["જૂનાગઢ"],
    talukas: [
      { gu: "કેશોદ", en: "Keshod" },
      { gu: "જુનાગઢ", en: "Junagadh" },
      { gu: "જુનાગઢ શહેર", en: "Junagadh City" },
      { gu: "ભેસાણ", en: "Bhesan" },
      { gu: "માંગરોળ", en: "Mangrol" },
      { gu: "માણાવદર", en: "Manavadar" },
      { gu: "માળીયા હાટીના", en: "Maliya Hatina" },
      { gu: "મેંદરડા", en: "Mendarda" },
      { gu: "વંથલી", en: "Vanthali" },
      { gu: "વિસાવદર", en: "Visavadar" },
    ],
  },
  {
    gu: "ડાંગ",
    en: "Dang",
    aliases: ["The Dangs"],
    talukas: [
      { gu: "ડાંગ-આહવા", en: "Ahwa (Dang)" },
      { gu: "વઘઇ", en: "Waghai" },
      { gu: "સુબીર", en: "Subir" },
    ],
  },
  {
    gu: "તાપી",
    en: "Tapi",
    talukas: [
      { gu: "ઉકાઈ", en: "Ukai" },
      { gu: "ઉચ્છલ", en: "Uchchhal" },
      { gu: "કુકરમુંડા", en: "Kukarmunda" },
      { gu: "ડોલવણ", en: "Dolvan" },
      { gu: "નિઝર", en: "Nizar" },
      { gu: "વાલોડ", en: "Valod" },
      { gu: "વ્યારા", en: "Vyara" },
      { gu: "સોનગઢ", en: "Songadh" },
    ],
  },
  {
    gu: "દાહોદ",
    en: "Dahod",
    talukas: [
      { gu: "ગરબાડા", en: "Garbada" },
      { gu: "ગુરુ ગોવિંદ લીમડી", en: "Guru Govind Limdi" },
      { gu: "ઝાલોદ", en: "Jhalod" },
      { gu: "દાહોદ", en: "Dahod" },
      { gu: "દેવગઢ બારીયા", en: "Devgadh Baria" },
      { gu: "ધાનપુર", en: "Dhanpur" },
      { gu: "ફતેપુરા", en: "Fatepura" },
      { gu: "લીમખેડા", en: "Limkheda" },
      { gu: "સંજેલી", en: "Sanjeli" },
      { gu: "સિંગવડ", en: "Singvad" },
      { gu: "સુખસર", en: "Sukhsar" },
    ],
  },
  {
    gu: "દેવભુમિ દ્વારકા",
    en: "Devbhumi Dwarka",
    aliases: ["દેવભૂમિ દ્વારકા", "Devbhoomi Dwarka"],
    talukas: [
      { gu: "કલ્યાણપુર", en: "Kalyanpur" },
      { gu: "ખંભાળિયા", en: "Khambhalia" },
      { gu: "દ્વારકા", en: "Dwarka" },
      { gu: "ભાણવડ", en: "Bhanvad" },
    ],
  },
  {
    gu: "નર્મદા",
    en: "Narmada",
    talukas: [
      { gu: "ગરુડેશ્વર", en: "Garudeshwar" },
      { gu: "ચીકડા", en: "Chikda" },
      { gu: "તિલકવાડા", en: "Tilakwada" },
      { gu: "દેડીયાપાડા", en: "Dediapada" },
      { gu: "નાંદોદ (રાજપીપળા)", en: "Nandod (Rajpipla)" },
      { gu: "સાગબારા", en: "Sagbara" },
    ],
  },
  {
    gu: "નવસારી",
    en: "Navsari",
    talukas: [
      { gu: "ખેરગામ", en: "Khergam" },
      { gu: "ગણદેવી", en: "Gandevi" },
      { gu: "ચીખલી", en: "Chikhli" },
      { gu: "જલાલપોર", en: "Jalalpore" },
      { gu: "નવસારી", en: "Navsari" },
      { gu: "નવસારી શહેર", en: "Navsari City" },
      { gu: "વાંસદા", en: "Vansda" },
    ],
  },
  {
    gu: "પંચમહાલ",
    en: "Panchmahal",
    talukas: [
      { gu: "કાલોલ", en: "Kalol" },
      { gu: "ગોધરા", en: "Godhra" },
      { gu: "ગોધરા શહેર", en: "Godhra City" },
      { gu: "ઘોઘંબા", en: "Ghoghamba" },
      { gu: "જાંબુઘોડા", en: "Jambughoda" },
      { gu: "મોરવા હડફ", en: "Morva Hadaf" },
      { gu: "શહેરા", en: "Shehra" },
      { gu: "હાલોલ", en: "Halol" },
    ],
  },
  {
    gu: "પાટણ",
    en: "Patan",
    talukas: [
      { gu: "ચાણસ્મા", en: "Chanasma" },
      { gu: "પાટણ", en: "Patan" },
      { gu: "પાટણ શહેર", en: "Patan City" },
      { gu: "રાધનપુર", en: "Radhanpur" },
      { gu: "શંખેશ્વર", en: "Sankheshwar" },
      { gu: "સમી", en: "Sami" },
      { gu: "સરસ્વતી", en: "Saraswati" },
      { gu: "સાંતલપુર", en: "Santalpur" },
      { gu: "સિધ્ધપુર", en: "Sidhpur" },
      { gu: "હારીજ", en: "Harij" },
    ],
  },
  {
    gu: "પોરબંદર",
    en: "Porbandar",
    talukas: [
      { gu: "કુતિયાણા", en: "Kutiyana" },
      { gu: "પોરબંદર", en: "Porbandar" },
      { gu: "પોરબંદર શહેર", en: "Porbandar City" },
      { gu: "રાણાવાવ", en: "Ranavav" },
    ],
  },
  {
    gu: "બનાસકાંઠા",
    en: "Banaskantha",
    talukas: [
      { gu: "અમીરગઢ", en: "Amirgadh" },
      { gu: "ઓગડ", en: "Ogad" },
      { gu: "કાંકરેજ", en: "Kankrej" },
      { gu: "ડીસા", en: "Deesa" },
      { gu: "ડીસા શહેર", en: "Deesa City" },
      { gu: "દાંતા", en: "Danta" },
      { gu: "દાંતીવાડા", en: "Dantiwada" },
      { gu: "ધાનેરા", en: "Dhanera" },
      { gu: "પાલનપુર", en: "Palanpur" },
      { gu: "પાલનપુર શહેર", en: "Palanpur City" },
      { gu: "વડગામ", en: "Vadgam" },
      { gu: "હડાદ", en: "Hadad" },
    ],
  },
  {
    gu: "બોટાદ",
    en: "Botad",
    talukas: [
      { gu: "ગઢડા", en: "Gadhada" },
      { gu: "બરવાળા", en: "Barwala" },
      { gu: "બોટાદ", en: "Botad" },
      { gu: "બોટાદ શહેર", en: "Botad City" },
      { gu: "રાણપુર", en: "Ranpur" },
    ],
  },
  {
    gu: "ભરુચ",
    en: "Bharuch",
    aliases: ["ભરૂચ"],
    talukas: [
      { gu: "અંકલેશ્વર", en: "Ankleshwar" },
      { gu: "આમોદ", en: "Amod" },
      { gu: "જંબુસર", en: "Jambusar" },
      { gu: "ઝગડિયા", en: "Jhagadia" },
      { gu: "નેત્રંગ", en: "Netrang" },
      { gu: "ભરુચ", en: "Bharuch" },
      { gu: "ભરુચ શહેર", en: "Bharuch City" },
      { gu: "વાગરા", en: "Vagra" },
      { gu: "વાલિયા", en: "Valia" },
      { gu: "હાંસોટ", en: "Hansot" },
    ],
  },
  {
    gu: "ભાવનગર",
    en: "Bhavnagar",
    talukas: [
      { gu: "ઉમરાળા", en: "Umrala" },
      { gu: "ગારિયાધાર", en: "Gariadhar" },
      { gu: "ઘોઘા", en: "Ghogha" },
      { gu: "જેસર", en: "Jesar" },
      { gu: "તળાજા", en: "Talaja" },
      { gu: "પાલિતાણા", en: "Palitana" },
      { gu: "ભાવનગર", en: "Bhavnagar" },
      { gu: "ભાવનગર શહેર", en: "Bhavnagar City" },
      { gu: "મહુવા", en: "Mahuva" },
      { gu: "વલ્લભીપુર", en: "Vallabhipur" },
      { gu: "શિહોર", en: "Sihor" },
    ],
  },
  {
    gu: "મહિસાગર",
    en: "Mahisagar",
    aliases: ["મહીસાગર"],
    talukas: [
      { gu: "કડાણા", en: "Kadana" },
      { gu: "કોઠંબા", en: "Kothamba" },
      { gu: "ખાનપુર", en: "Khanpur" },
      { gu: "ગોધર", en: "Godhar" },
      { gu: "બાલાસિનોર", en: "Balasinor" },
      { gu: "લુણાવાડા", en: "Lunawada" },
      { gu: "વિરપુર", en: "Virpur" },
      { gu: "સંતરામપુર", en: "Santrampur" },
    ],
  },
  {
    gu: "મહેસાણા",
    en: "Mehsana",
    aliases: ["Mahesana"],
    talukas: [
      { gu: "ઉંઝા", en: "Unjha" },
      { gu: "કડી", en: "Kadi" },
      { gu: "ખેરાલુ", en: "Kheralu" },
      { gu: "જોટાણા", en: "Jotana" },
      { gu: "બેચરાજી", en: "Becharaji" },
      { gu: "મહેસાણા", en: "Mehsana" },
      { gu: "મહેસાણા શહેર", en: "Mehsana City" },
      { gu: "વડનગર", en: "Vadnagar" },
      { gu: "વિજાપુર", en: "Vijapur" },
      { gu: "વિસનગર", en: "Visnagar" },
      { gu: "સતલાસણા", en: "Satlasana" },
    ],
  },
  {
    gu: "મોરબી",
    en: "Morbi",
    talukas: [
      { gu: "ટંકારા", en: "Tankara" },
      { gu: "માળિયા", en: "Maliya" },
      { gu: "મોરબી", en: "Morbi" },
      { gu: "મોરબી શહેર", en: "Morbi City" },
      { gu: "વાંકાનેર", en: "Wankaner" },
      { gu: "હળવદ", en: "Halvad" },
    ],
  },
  {
    gu: "રાજકોટ",
    en: "Rajkot",
    talukas: [
      { gu: "ઉપલેટા", en: "Upleta" },
      { gu: "કોટડા સાંગાણી", en: "Kotda Sangani" },
      { gu: "ગોંડલ ગ્રામ્ય", en: "Gondal Rural" },
      { gu: "ગોંડલ શહેર", en: "Gondal City" },
      { gu: "જસદણ", en: "Jasdan" },
      { gu: "જામકંડોરણા", en: "Jamkandorna" },
      { gu: "જેતપુર ગ્રામ્ય", en: "Jetpur Rural" },
      { gu: "જેતપુર શહેર", en: "Jetpur City" },
      { gu: "ધોરાજી", en: "Dhoraji" },
      { gu: "પડધરી", en: "Paddhari" },
      { gu: "રાજકોટ ગ્રામ્ય", en: "Rajkot Rural" },
      { gu: "રાજકોટ શહેર (દક્ષિણ)", en: "Rajkot City (South)" },
      { gu: "રાજકોટ શહેર (પશ્ચિમ)", en: "Rajkot City (West)" },
      { gu: "રાજકોટ શહેર (પૂર્વ)", en: "Rajkot City (East)" },
      { gu: "લોધિકા", en: "Lodhika" },
      { gu: "વિંછિયા", en: "Vinchhiya" },
    ],
  },
  {
    gu: "વડોદરા",
    en: "Vadodara",
    talukas: [
      { gu: "કરજણ", en: "Karjan" },
      { gu: "ડભોઇ", en: "Dabhoi" },
      { gu: "દેસર", en: "Desar" },
      { gu: "પાદરા", en: "Padra" },
      { gu: "વડોદરા", en: "Vadodara" },
      { gu: "વડોદરા શહેર (ઉત્તર)", en: "Vadodara City (North)" },
      { gu: "વડોદરા શહેર (દક્ષિણ)", en: "Vadodara City (South)" },
      { gu: "વડોદરા શહેર (પશ્ચિમ)", en: "Vadodara City (West)" },
      { gu: "વડોદરા શહેર (પૂર્વ)", en: "Vadodara City (East)" },
      { gu: "વાઘોડિયા", en: "Waghodia" },
      { gu: "સાવલી", en: "Savli" },
      { gu: "સિનોર", en: "Shinor" },
    ],
  },
  {
    gu: "વલસાડ",
    en: "Valsad",
    talukas: [
      { gu: "ઉમરગામ", en: "Umbergaon" },
      { gu: "કપરાડા", en: "Kaprada" },
      { gu: "ધરમપુર", en: "Dharampur" },
      { gu: "નાનાપોંઢા", en: "Nanapondha" },
      { gu: "પારડી", en: "Pardi" },
      { gu: "વલસાડ", en: "Valsad" },
      { gu: "વલસાડ શહેર", en: "Valsad City" },
      { gu: "વાપી", en: "Vapi" },
      { gu: "વાપી શહેર", en: "Vapi City" },
    ],
  },
  {
    gu: "વાવ-થરાદ",
    en: "Vav-Tharad",
    aliases: ["વાવ થરાદ"],
    talukas: [
      { gu: "થરાદ", en: "Tharad" },
      { gu: "દિયોદર", en: "Deodar" },
      { gu: "ધરણીધર", en: "Dharnidhar" },
      { gu: "ભાભર", en: "Bhabhar" },
      { gu: "રાહ", en: "Rah" },
      { gu: "લાખણી", en: "Lakhani" },
      { gu: "વાવ", en: "Vav" },
      { gu: "સુઈગામ", en: "Suigam" },
    ],
  },
  {
    gu: "સાબરકાંઠા",
    en: "Sabarkantha",
    talukas: [
      { gu: "ઇડર", en: "Idar" },
      { gu: "ખેડબ્રહ્મા", en: "Khedbrahma" },
      { gu: "તલોદ", en: "Talod" },
      { gu: "પોશીના", en: "Poshina" },
      { gu: "પ્રાંતિજ", en: "Prantij" },
      { gu: "વડાલી", en: "Vadali" },
      { gu: "વિજયનગર", en: "Vijaynagar" },
      { gu: "હિંમતનગર", en: "Himatnagar" },
    ],
  },
  {
    gu: "સુરત",
    en: "Surat",
    talukas: [
      { gu: "અંબિકા", en: "Ambika" },
      { gu: "અડાજણ", en: "Adajan" },
      { gu: "અરેઠ", en: "Areth" },
      { gu: "ઉધના", en: "Udhna" },
      { gu: "ઉમરપાડા", en: "Umarpada" },
      { gu: "ઓલપાડ", en: "Olpad" },
      { gu: "કતારગામ", en: "Katargam" },
      { gu: "કામરેજ", en: "Kamrej" },
      { gu: "ચોરાસી", en: "Choryasi" },
      { gu: "પલસાણા", en: "Palsana" },
      { gu: "પુણા", en: "Puna" },
      { gu: "બારડોલી", en: "Bardoli" },
      { gu: "મજુરા", en: "Majura" },
      { gu: "મહુવા", en: "Mahuva" },
      { gu: "માંગરોળ", en: "Mangrol" },
      { gu: "માંડવી", en: "Mandvi" },
      { gu: "સુરત", en: "Surat" },
    ],
  },
  {
    gu: "સુરેન્દ્રનગર",
    en: "Surendranagar",
    talukas: [
      { gu: "ચુડા", en: "Chuda" },
      { gu: "ચોટીલા", en: "Chotila" },
      { gu: "થાનગઢ", en: "Thangadh" },
      { gu: "દસાડા", en: "Dasada" },
      { gu: "ધ્રાંગધ્રા", en: "Dhrangadhra" },
      { gu: "મુળી", en: "Muli" },
      { gu: "લખતર", en: "Lakhtar" },
      { gu: "લીંબડી", en: "Limbdi" },
      { gu: "વઢવાણ", en: "Wadhwan" },
      { gu: "સાયલા", en: "Sayla" },
      { gu: "સુરેન્દ્રનગર", en: "Surendranagar" },
      { gu: "સુરેન્દ્રનગર શહેર", en: "Surendranagar City" },
    ],
  },
];

export function findDistrictEntry(value: string): GujaratDistrict | undefined {
  const v = value.trim().toLowerCase();
  if (!v) return undefined;
  return GUJARAT_DISTRICTS.find((d) => {
    if (d.gu.toLowerCase() === v || d.en.toLowerCase() === v) return true;
    if (`${d.gu} (${d.en})`.toLowerCase() === v) return true;
    return Boolean(d.aliases?.some((a) => a.toLowerCase() === v));
  });
}

export function findTalukaEntry(district: GujaratDistrict | undefined, value: string): GujaratTaluka | undefined {
  if (!district) return undefined;
  const v = value.trim().toLowerCase();
  if (!v) return undefined;
  return district.talukas.find(
    (tk) => tk.gu.toLowerCase() === v || tk.en.toLowerCase() === v || `${tk.gu} (${tk.en})`.toLowerCase() === v,
  );
}

export function findDistrictByTaluka(talukaValue: string): GujaratDistrict | undefined {
  const v = talukaValue.trim().toLowerCase();
  if (!v) return undefined;
  return GUJARAT_DISTRICTS.find((d) => Boolean(findTalukaEntry(d, talukaValue)));
}

export type CascadingSchemaField = {
  id: string;
  type?: string;
  options?: string[];
  optionsSource?: 'gujarat_districts' | 'gujarat_talukas';
  dependsOn?: string;
};

/**
 * Infers automatic Gujarat district -> taluka cascading for ANY plain text
 * `district` / `*_district` and `taluka` / `*_taluka` pair across all forms.
 */
export function resolveEffectiveCascadingFields<T extends CascadingSchemaField>(
  schema: readonly T[],
): Array<T & CascadingSchemaField & { autoCascading?: boolean }> {
  const idSet = new Set(schema.map((f) => f.id));
  return schema.map((f) => {
    if (f.optionsSource) return f;
    if (f.type && f.type !== 'text') return f;
    const idLower = f.id.toLowerCase();
    if (idLower === 'district' || idLower.endsWith('_district')) {
      return { ...f, optionsSource: 'gujarat_districts' as const, autoCascading: true };
    }
    if (idLower === 'taluka' || idLower.endsWith('_taluka')) {
      let parentId: string | undefined;
      if (idLower === 'taluka' && idSet.has('district')) {
        parentId = 'district';
      } else if (idLower.endsWith('_taluka')) {
        const prefix = f.id.slice(0, -'_taluka'.length);
        const candidate = `${prefix}_district`;
        if (idSet.has(candidate)) parentId = candidate;
        else if (idSet.has('district')) parentId = 'district';
      }
      if (parentId) {
        return { ...f, optionsSource: 'gujarat_talukas' as const, dependsOn: parentId, autoCascading: true };
      }
    }
    return f;
  });
}

export function resolveDynamicSelectOptions(
  field: CascadingSchemaField,
  values: Record<string, string>,
): string[] {
  if (field.optionsSource === 'gujarat_districts') {
    return GUJARAT_DISTRICTS.map((d) => d.gu);
  }
  if (field.optionsSource === 'gujarat_talukas') {
    const parentVal = field.dependsOn ? String(values[field.dependsOn] ?? '').trim() : '';
    const dist = findDistrictEntry(parentVal);
    return dist ? dist.talukas.map((tk) => tk.gu) : [];
  }
  return field.options || [];
}

export function applyCascadingFieldChange(
  schema: readonly CascadingSchemaField[],
  prevValues: Record<string, string>,
  fieldId: string,
  nextVal: string,
): Record<string, string> {
  const next = { ...prevValues, [fieldId]: nextVal };
  for (const child of schema) {
    if (child.dependsOn !== fieldId) continue;
    const currentChildVal = String(next[child.id] ?? '').trim();
    if (!currentChildVal) continue;
    const allowed = resolveDynamicSelectOptions(child, next);
    if (!allowed.includes(currentChildVal)) {
      next[child.id] = '';
    }
  }
  return next;
}
