// Practice datasets for the SQL IDE labs — modeled on open-source AML data:
//   • sdn_list / screening_applicants ← OFAC SDN list (public domain, US Gov)
//   • kyc_customers                 ← synthetic EDD/KYC risk records
//     (shape after Customer-KYC-EDD & aml-fraud-analytics-52-weeks datasets)
//   • ibm_trans                     ← IBM Transactions-for-AML (HI-Small) schema
//     with laundering labels + typology patterns

/* ---------------- sanctions screening (OFAC SDN format) ---------------- */

export type SdnEntry = [name: string, entryType: "person" | "entity", program: string, dob: string, pob: string, nationality: string];

/** Real OFAC SDN entries — person names stored in OFAC "SURNAME, Given" order.
 *  DOB normalised to ISO where OFAC publishes a complete date. */
export const SDN_SEED: SdnEntry[] = [
  ["POTANIN, Vladimir Olegovich", "person", "RUSSIA-EO14024", "1961-01-03", "Moscow, Russia", "Russia"],
  ["POTANINA, Ekaterina Viktorovna", "person", "RUSSIA-EO14024", "1976-04-18", "Moscow, Russia", "Russia"],
  ["TIMCHENKO, Gennady Nikolayevich", "person", "UKRAINE-EO13661/RUSSIA-EO14024", "1952-11-09", "Leninakan, Armenia", "Finland"],
  ["KHALIMOV, Gulmurod", "person", "SDGT", "1975-05-14", "Varzob, Tajikistan", "Tajikistan"],
  ["GEREMEYEV, Suleiman Sadulayevich", "person", "RUSSIA-EO14024", "1971-01-20", "", "Russia"],
  ["MOROZOV, Sergey Ivanovich", "person", "RUSSIA-EO14024", "1959-09-06", "", "Russia"],
  ["KUZNETSOV, Eduard Anatolievich", "person", "RUSSIA-EO14024", "1972-05-29", "", "Russia"],
  ["KOLESNIKOV, Oleg Alekseyevich", "person", "RUSSIA-EO14024", "1968-09-11", "", "Russia"],
  ["TSYBULSKIY, Aleksandr Vitalevich", "person", "RUSSIA-EO14024", "1979-07-15", "Moscow, Russia", "Russia"],
  ["VOROBYEV, Maxim Yuryevich", "person", "RUSSIA-EO14024", "1976-08-09", "Krasnoyarsk, Russia", "Russia"],
  ["PRONIN, Kirill", "person", "RUSSIA-EO14024", "1979-08-14", "Kazan, Russia", "Russia"],
  ["KRUGLY, Vladimir Igorevich", "person", "RUSSIA-EO14024", "1955-05-27", "", "Russia"],
  ["LITVINENKO, Vladimir Stefanovich", "person", "RUSSIA-EO14024", "1955-08-14", "Krasnodar territory, Russia", "Russia"],
  ["MILEKHIN, Yuriy Mikhailovich", "person", "RUSSIA-EO14024", "1947-05-27", "Tambov, Russia", "Russia"],
  ["GLADKOV, Vyacheslav Vladimirovich", "person", "RUSSIA-EO14024", "1969-01-15", "Kuchki, Russia", "Russia"],
  ["YUDAYEVA, Kseniya Valentinovna", "person", "RUSSIA-EO14024", "1970-03-17", "Moscow, Russia", "Russia"],
  ["OO, Myo Myint", "person", "BURMA-EO14014", "1960-06-23", "Yangon, Burma", "Burma"],
  ["MYINT, Tun Aung", "person", "BURMA-EO14014", "1942-02-16", "", "Burma"],
  ["THET, Naing Win", "person", "SDNTK", "1972-06-04", "", "Burma"],
  ["KO, Maung", "person", "BURMA-EO14014", "1950-06-17", "", "Burma"],
  ["MEHRI, Mahdi", "person", "IRAN-HR", "1990-06-08", "Ahar, Iran", "Iran"],
  ["JAFARI, Mehrdad", "person", "IRAN-CON-ARMS-EO", "1986-12-25", "", "Iran"],
  ["AZADKHANI, Amirhossein", "person", "IRAN-HR", "1996-01-23", "Shemiran, Iran", "Iran"],
  ["FORUZANDEH, Ahmed", "person", "SDGT/IRAQ3/IRGC", "1960", "", "Iran"],
  ["KOLAHDOZMAHALEH, Mohammad Ali Riazi", "person", "SDGT", "1965-07-11", "Lahijan, Iran", "Iran"],
  ["TAMADDON, Morteza", "person", "IRAN-TRA", "1959", "Shahr Kord-Isfahan, Iran", ""],
  ["ROSTAMI CHESHMEH GACHI, Mohammad", "person", "IRAN-HR", "1976-1977", "", "Iran"],
  ["BEN ATTIA, Nabil Ben Mohamed Ben Ali", "person", "SDGT", "1966-05-11", "Tunis, Tunisia", "Tunisia"],
  ["FARIAS ALVAREZ, Juan Jose", "person", "SDGT/ILLICIT-DRUGS-EO14059", "1970-08-10", "Tepalcatepec, Mexico", "Mexico"],
  ["NAVARRO QUEZADA, Luis Alonso", "person", "ILLICIT-DRUGS-EO14059", "1986-04-18", "Nayarit, Mexico", "Mexico"],
  ["ARZATE GOMEZ, Kevin", "person", "ILLICIT-DRUGS-EO14059", "1992-06-23", "Guerrero, Mexico", "Mexico"],
  ["QUINTERO ARCE, Juan Francisco", "person", "SDNTK", "1959-08-26", "Mocorito, Sinaloa, Mexico", "Mexico"],
  ["SHAKEEL, Chhota", "person", "SDNTK", "1955-12-31", "Mumbai, India", "India"],
  ["NAGARAJAN, Sundar", "person", "SDGT", "1957-08-27", "Madurai, India", "India"],
  ["AZAD, Khan Mohammad", "person", "GLOMAG", "1974-10-15", "Barisal, Bangladesh", "Bangladesh"],
  ["AL-TIKRITI, Bashar Sabawi Ibrahim Hasan", "person", "IRAQ2", "1970-07-17", "Baghdad, Iraq", "Iraq"],
  ["AL-UBAIDI, Ghazi Hammud", "person", "IRAQ2", "1944", "Baghdad, Iraq", "Iraq"],
  ["AL-GHANIMI, Karim Ja'far Muhsin", "person", "SDGT", "1968", "al-Amarah, Iraq", "Iraq"],
  ["HAJJ, Umar Ahmad Umar Ahmad", "person", "SDGT", "1994-02-03", "Hodaidah, Yemen", "Yemen"],
  ["NOFAL, Ayman", "person", "SDGT", "1965", "Gaza Strip", "Palestinian"],
  ["AL-RIDA, Karim Hasan", "person", "IRAQ2", "1944", "", "Iraq"],
  ["DIXON, Ian Thomas", "person", "TCO", "1989-09-17", "Dublin, Ireland", "Ireland"],
  ["VERA FERNANDEZ, Nestor Gregorio", "person", "SDGT", "1974-10-08", "Penon, Colombia", "Colombia"],
  ["DUQUE BOTERO, Mateo Andres", "person", "SUDAN-EO14098", "1975-04-07", "Bogota, Colombia", "Colombia"],
  ["DERMAN GUZMAN, Jack Peter", "person", "SUDAN-EO14098", "1988-06-23", "Panama", "Panama"],
  ["CARRETERO NAPOLITANO, Roberto", "person", "VENEZUELA-EO13850", "1976-08-20", "Colon, Panama", "Panama"],
  ["BASKAU, Dzmitriy Yurievich", "person", "BELARUS-EO14038", "1978-08-25", "Minsk, Belarus", "Belarus"],
  ["VENKOV, Vladimir Dmitriyevich", "person", "CYBER2/ELECTION-EO13848", "1990-05-28", "", ""],
  ["HARIS NIZAR, Mohamad Irshad Mohamad", "person", "SDGT", "1971-04-27", "Beruwala, Sri Lanka", "Sri Lanka"],
  ["BUISIR, Ibrahim", "person", "SDGT", "circa 1962", "Libya", "Libya"],
  ["ADAM, Noureddine", "person", "CAR", "1969-1971", "Ndele, Central African Republic", "Central African Republic"],
  // ---- entities (natural-order names on the real list) ----
  ["ISLAMIC STATE OF IRAQ AND THE LEVANT", "entity", "FTO/SDGT", "", "", ""],
  ["AL-QA'IDA IN THE ARABIAN PENINSULA", "entity", "FTO/SDGT", "", "", ""],
  ["AL-QA'IDA IN THE INDIAN SUBCONTINENT", "entity", "FTO/SDGT", "", "", ""],
  ["PRIVATE MILITARY COMPANY 'WAGNER'", "entity", "TCO/UKRAINE-EO13660/RUSSIA-EO14024", "", "", "Russia"],
  ["WAGNER GROUP", "entity", "TCO/UKRAINE-EO13660/RUSSIA-EO14024", "", "", "Russia"],
  ["GAZPROMBANK JOINT STOCK COMPANY", "entity", "UKRAINE-EO13662/RUSSIA-EO14024", "", "", "Russia"],
  ["GAZPROMBANK (SWITZERLAND) LTD", "entity", "UKRAINE-EO13662/RUSSIA-EO14024", "", "", "Switzerland"],
  ["LUKOIL OAO", "entity", "UKRAINE-EO13662/RUSSIA-EO14024", "", "", "Russia"],
  ["AIR KORYO", "entity", "DPRK3", "", "", "North Korea"],
  ["KORYO BANK", "entity", "DPRK3", "", "", "North Korea"],
  ["KORYO CREDIT DEVELOPMENT BANK", "entity", "DPRK3", "", "", "North Korea"],
  ["ANSAR-E HEZBOLLAH", "entity", "IRAN-HR", "", "", "Lebanon"],
  ["CARTEL DE SANTA ROSA DE LIMA", "entity", "TCO", "", "", "Mexico"],
  ["AL-QATIRJI COMPANY", "entity", "SDGT/IFSR", "", "", ""],
];

export interface ScreeningApplicant {
  id: number;
  fullName: string;
  firstName: string;
  lastName: string;
  dob: string;
  nationality: string;
  applicantType: "individual" | "company";
}

/** Screening queue — mix of true matches (name + DOB), same-name
 *  different-person false positives, and clean applicants. */
export const SCREENING_APPLICANTS: ScreeningApplicant[] = [
  // ---- confirmed-design true matches (surname tokens + DOB agree) ----
  { id: 1, fullName: "Vladimir Olegovich Potanin", firstName: "Vladimir", lastName: "Potanin", dob: "1961-01-03", nationality: "Russia", applicantType: "individual" },
  { id: 2, fullName: "Ekaterina Viktorovna Potanina", firstName: "Ekaterina", lastName: "Potanina", dob: "1976-04-18", nationality: "Russia", applicantType: "individual" },
  { id: 3, fullName: "Gennady Nikolayevich Timchenko", firstName: "Gennady", lastName: "Timchenko", dob: "1952-11-09", nationality: "Finland", applicantType: "individual" },
  { id: 4, fullName: "Gulmurod Khalimov", firstName: "Gulmurod", lastName: "Khalimov", dob: "1975-05-14", nationality: "Tajikistan", applicantType: "individual" },
  { id: 5, fullName: "Nabil Ben Attia", firstName: "Nabil", lastName: "Ben Attia", dob: "1966-05-11", nationality: "Tunisia", applicantType: "individual" },
  { id: 6, fullName: "Juan Jose Farias Alvarez", firstName: "Juan Jose", lastName: "Farias Alvarez", dob: "1970-08-10", nationality: "Mexico", applicantType: "individual" },
  { id: 7, fullName: "Jack Peter Derman Guzman", firstName: "Jack Peter", lastName: "Derman Guzman", dob: "1988-06-23", nationality: "Panama", applicantType: "individual" },
  { id: 8, fullName: "Sergey Ivanovich Morozov", firstName: "Sergey", lastName: "Morozov", dob: "1959-09-06", nationality: "Russia", applicantType: "individual" },
  { id: 9, fullName: "Eduard Anatolievich Kuznetsov", firstName: "Eduard", lastName: "Kuznetsov", dob: "1972-05-29", nationality: "Russia", applicantType: "individual" },
  { id: 10, fullName: "Oleg Alekseyevich Kolesnikov", firstName: "Oleg", lastName: "Kolesnikov", dob: "1968-09-11", nationality: "Russia", applicantType: "individual" },
  { id: 11, fullName: "Myo Myint Oo", firstName: "Myo Myint", lastName: "Oo", dob: "1960-06-23", nationality: "Burma", applicantType: "individual" },
  { id: 12, fullName: "Tun Aung Myint", firstName: "Tun Aung", lastName: "Myint", dob: "1942-02-16", nationality: "Burma", applicantType: "individual" },
  { id: 13, fullName: "Naing Win Thet", firstName: "Naing Win", lastName: "Thet", dob: "1972-06-04", nationality: "Burma", applicantType: "individual" },
  { id: 14, fullName: "Amirhossein Azadkhani", firstName: "Amirhossein", lastName: "Azadkhani", dob: "1996-01-23", nationality: "Iran", applicantType: "individual" },
  { id: 15, fullName: "Mahdi Mehri", firstName: "Mahdi", lastName: "Mehri", dob: "1990-06-08", nationality: "Iran", applicantType: "individual" },
  // ---- same-name / partial-name false positives ----
  { id: 16, fullName: "Mohammad Ali Riazi", firstName: "Mohammad Ali", lastName: "Riazi", dob: "1965-07-11", nationality: "Iran", applicantType: "individual" },
  { id: 17, fullName: "Vladimir Potanin", firstName: "Vladimir", lastName: "Potanin", dob: "1985-03-12", nationality: "Russia", applicantType: "individual" },
  { id: 18, fullName: "Gulmurod Khalimov", firstName: "Gulmurod", lastName: "Khalimov", dob: "1990-02-11", nationality: "Tajikistan", applicantType: "individual" },
  { id: 19, fullName: "Sergey Morozov", firstName: "Sergey", lastName: "Morozov", dob: "1975-01-30", nationality: "Russia", applicantType: "individual" },
  { id: 20, fullName: "Nabil Ben Ali", firstName: "Nabil", lastName: "Ben Ali", dob: "1966-05-11", nationality: "Tunisia", applicantType: "individual" },
  { id: 21, fullName: "Mohammed Ali Hassan", firstName: "Mohammed Ali", lastName: "Hassan", dob: "1972-03-04", nationality: "Egypt", applicantType: "individual" },
  { id: 22, fullName: "Ekaterina Potapova", firstName: "Ekaterina", lastName: "Potapova", dob: "1988-09-09", nationality: "Russia", applicantType: "individual" },
  // ---- entity applicants ----
  { id: 23, fullName: "GAZPROMBANK JOINT STOCK COMPANY", firstName: "", lastName: "", dob: "", nationality: "Russia", applicantType: "company" },
  { id: 24, fullName: "Gazprombank (Switzerland) Ltd", firstName: "", lastName: "", dob: "", nationality: "Switzerland", applicantType: "company" },
  { id: 25, fullName: "Lukoil OAO", firstName: "", lastName: "", dob: "", nationality: "Russia", applicantType: "company" },
  { id: 26, fullName: "Koryo Bank", firstName: "", lastName: "", dob: "", nationality: "North Korea", applicantType: "company" },
  { id: 27, fullName: "Koryo Credit Development Bank", firstName: "", lastName: "", dob: "", nationality: "North Korea", applicantType: "company" },
  { id: 28, fullName: "Air Koryo Trading Corporation", firstName: "", lastName: "", dob: "", nationality: "North Korea", applicantType: "company" },
  { id: 29, fullName: "Wagner Group Logistics LLC", firstName: "", lastName: "", dob: "", nationality: "Russia", applicantType: "company" },
  { id: 30, fullName: "Gazprom Export LLC", firstName: "", lastName: "", dob: "", nationality: "Russia", applicantType: "company" },
  { id: 31, fullName: "Nord Stream Trading SA", firstName: "", lastName: "", dob: "", nationality: "Switzerland", applicantType: "company" },
  // ---- clean applicants ----
  { id: 32, fullName: "John Michael Smith", firstName: "John", lastName: "Smith", dob: "1980-05-05", nationality: "United States", applicantType: "individual" },
  { id: 33, fullName: "Priya Raghavan Sharma", firstName: "Priya", lastName: "Sharma", dob: "1990-11-11", nationality: "India", applicantType: "individual" },
  { id: 34, fullName: "Hans-Peter Mueller", firstName: "Hans-Peter", lastName: "Mueller", dob: "1975-08-08", nationality: "Germany", applicantType: "individual" },
  { id: 35, fullName: "Fatima Al-Sayed", firstName: "Fatima", lastName: "Al-Sayed", dob: "1988-03-03", nationality: "Lebanon", applicantType: "individual" },
  { id: 36, fullName: "Carlos Eduardo Mendez", firstName: "Carlos", lastName: "Mendez", dob: "1982-12-12", nationality: "Mexico", applicantType: "individual" },
  { id: 37, fullName: "Anna Kowalska", firstName: "Anna", lastName: "Kowalska", dob: "1995-07-07", nationality: "Poland", applicantType: "individual" },
  { id: 38, fullName: "David Jonathan Cohen", firstName: "David", lastName: "Cohen", dob: "1970-01-01", nationality: "United Kingdom", applicantType: "individual" },
  { id: 39, fullName: "Acme Trading Ltd", firstName: "", lastName: "", dob: "", nationality: "United Kingdom", applicantType: "company" },
  { id: 40, fullName: "BluePeak Retail GmbH", firstName: "", lastName: "", dob: "", nationality: "Germany", applicantType: "company" },
];

/* ---------------- KYC / EDD risk records ---------------- */

export interface KycCustomer {
  id: string;
  name: string;
  customerType: string;
  geography: string;
  countryRisk: string;
  pepStatus: number;
  sanctionsFlag: number;
  adverseMedia: number;
  ownershipComplexity: number;
  cashIntensity: number;
  crossBorder: number;
  activityMismatch: number;
  txnSpike: number;
  profileChange: number;
  kycComplete: number;
  monthlyTurnover: number;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const KYC_NAMES = [
  "Atlas Import Group", "Bright Side Retail", "Cedar Family Office",
  "Delta Community Health", "Evergreen Payments LLC", "Frontier Logistics",
  "Granite Travel Co", "Harbor Local Markets", "Ironwood Capital Partners",
  "Juniper Foods Ltd", "Kestrel Air Charter", "Lakeside Property Holdings",
  "Meridian Textiles", "Northgate Freight", "Orchard Mutual Insurance",
  "Pinnacle Security Services", "Quartz Marine Supplies", "Redwood Ventures",
  "Silverline Pharma", "Tidewater Shipping", "Umbra Consulting",
  "Vantage Education", "Westbrook Law Group", "Yellowstone Energy",
  "Zephyr Media Holdings", "Anchor Seafood Export", "Bramble & Vine Foods",
  "Cascade Building Supplies", "Driftwood Yachts", "Eastgate Electronics",
  "Fairhaven Clinics", "Golden Gate Produce", "Highland Wool Mills",
  "Ivory Coast Cocoa", "Jade Palace Restaurants", "Kodiak Fisheries",
  "Lotus Wellness Centers", "Magnolia Boutiques", "Nimbus Cloud Services",
];

const KYC_TYPES = ["Business", "Retail", "Private wealth", "MSB", "NGO", "Real estate"];
const KYC_GEO = ["Domestic", "Domestic", "Domestic", "Cross-border", "Cross-border"];

/** ~72 EDD-style customer records. Risk attributes are correlated so a
 *  flag-count >= 4 approximates the EDD queue (~18% of book). */
export function generateKyc(seed: number): KycCustomer[] {
  const rnd = mulberry32(seed);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];
  const out: KycCustomer[] = [];
  for (let i = 0; i < 72; i++) {
    const highRisk = rnd() < 0.22;
    const medRisk = !highRisk && rnd() < 0.4;
    const riskW = highRisk ? 4 : medRisk ? 2 : 0;
    const flag = (p: number) => (rnd() < p + riskW * 0.09 ? 1 : 0);
    const pep = flag(0.06);
    const sanctions = flag(0.02);
    const adverse = flag(0.08);
    const ownership = flag(0.12);
    const cash = flag(0.14);
    const cross = flag(0.16);
    const mismatch = flag(0.13);
    const spike = flag(0.15);
    const change = flag(0.12);
    const incomplete = rnd() < 0.1 + riskW * 0.12 ? 0 : 1;
    out.push({
      id: `KYC-${String(i + 1).padStart(3, "0")}`,
      name: KYC_NAMES[i % KYC_NAMES.length] + (i >= KYC_NAMES.length ? ` ${Math.floor(i / KYC_NAMES.length) + 1}` : ""),
      customerType: pick(KYC_TYPES),
      geography: pick(KYC_GEO),
      countryRisk: highRisk ? "High" : medRisk ? "Medium" : "Low",
      pepStatus: pep,
      sanctionsFlag: sanctions,
      adverseMedia: adverse,
      ownershipComplexity: ownership,
      cashIntensity: cash,
      crossBorder: cross,
      activityMismatch: mismatch,
      txnSpike: spike,
      profileChange: change,
      kycComplete: incomplete,
      monthlyTurnover: Math.round((rnd() * 900 + 20) * (highRisk ? 3 : 1)),
    });
  }
  return out;
}

/* ---------------- IBM HI-Small schema laundering ledger ---------------- */

export interface IbmTxn {
  timestamp: string;
  fromBank: string;
  account: string;
  toBank: string;
  accountTo: string;
  amountReceived: number;
  receivingCurrency: string;
  amountPaid: number;
  paymentCurrency: string;
  paymentFormat: string;
  isLaundering: number;
  pattern: string;
}

const IBM_BANKS = ["Bank of America", "JPMorgan Chase", "Wells Fargo", "Citibank", "HSBC", "Deutsche Bank", "UBS", "Credit Suisse"];
const IBM_FORMATS = ["Credit Card", "Cheque", "REAST", "Money Gram", "ACH", "Wire", "Reinvestment", "Cash"];
const IBM_CCY = ["USD", "USD", "USD", "EUR", "GBP", "USD", "USD", "CAD"];

/** ~700 rows in the IBM Transactions-for-AML (HI-Small) schema.
 *  Laundering rows carry IBM pattern labels: Fan-In, Fan-Out, Cycle,
 *  Stacking, Scattering — the same typology names IBM publishes. */
export function generateIbm(seed: number): IbmTxn[] {
  const rnd = mulberry32(seed);
  const out: IbmTxn[] = [];
  const start = Date.UTC(2025, 0, 6);
  const acct = (bank: number, i: number) => `ACCT-${bank}-${String(i).padStart(4, "0")}`;
  const ts = (offsetH: number) =>
    new Date(start + offsetH * 3600000).toISOString().slice(0, 19).replace("T", " ");

  const legit = (bankA: number, acctA: number, bankB: number, acctB: number, h: number, amt?: number) => {
    const rc = IBM_CCY[Math.floor(rnd() * IBM_CCY.length)];
    const pc = rnd() < 0.85 ? rc : IBM_CCY[Math.floor(rnd() * IBM_CCY.length)];
    out.push({
      timestamp: ts(h + Math.floor(rnd() * 8)),
      fromBank: IBM_BANKS[bankA],
      account: acct(bankA, acctA),
      toBank: IBM_BANKS[bankB],
      accountTo: acct(bankB, acctB),
      amountReceived: amt ?? Math.round((rnd() * 7000 + 80) * 100) / 100,
      receivingCurrency: rc,
      amountPaid: Math.round((rnd() * 7000 + 80) * 100) / 100,
      paymentCurrency: pc,
      paymentFormat: IBM_FORMATS[Math.floor(rnd() * IBM_FORMATS.length)],
      isLaundering: 0,
      pattern: "Clean",
    });
  };

  const dirty = (bankA: number, acctA: number, bankB: number, acctB: number, h: number, amt: number, pattern: string) => {
    // ~35% of laundering rows cross currencies — the layering tell
    const crossCcy = rnd() < 0.35;
    const rc = crossCcy ? (rnd() < 0.5 ? "EUR" : "GBP") : "USD";
    out.push({
      timestamp: ts(h),
      fromBank: IBM_BANKS[bankA],
      account: acct(bankA, acctA),
      toBank: IBM_BANKS[bankB],
      accountTo: acct(bankB, acctB),
      amountReceived: amt,
      receivingCurrency: rc,
      amountPaid: crossCcy ? Math.round(amt * (rc === "EUR" ? 0.92 : 0.79) * 100) / 100 : amt,
      paymentCurrency: "USD",
      paymentFormat: "Wire",
      isLaundering: 1,
      pattern,
    });
  };

  // background noise across 8 banks × 20 accounts
  for (let i = 0; i < 640; i++) {
    legit(
      Math.floor(rnd() * 8), Math.floor(rnd() * 20),
      Math.floor(rnd() * 8), Math.floor(rnd() * 20),
      Math.floor(rnd() * 24 * 10)
    );
  }

  // ---- Fan-In: 10 collectors each fed by 8-12 sources ----
  for (let c = 0; c < 10; c++) {
    const collBank = c % 8, collAcct = 100 + c;
    const sources = 8 + (c % 5);
    for (let s = 0; s < sources; s++) {
      const srcBank = (collBank + 1 + s) % 8, srcAcct = (c * 7 + s * 3) % 20;
      dirty(srcBank, srcAcct, collBank, collAcct, 24 * 2 + s * 5 + c, 2400 + rnd() * 6800, "Fan-In");
    }
  }

  // ---- Fan-Out: 6 distributors pushing to 10-14 recipients each ----
  for (let d = 0; d < 6; d++) {
    const distBank = (d + 2) % 8, distAcct = 200 + d;
    const recips = 10 + (d % 5);
    for (let r = 0; r < recips; r++) {
      const rBank = (distBank + 3 + r) % 8, rAcct = (d * 5 + r * 2) % 20;
      dirty(distBank, distAcct, rBank, rAcct, 24 * 5 + r * 4 + d, 3000 + rnd() * 6500, "Fan-Out");
    }
  }

  // ---- Cycle: 5 layering loops of 4 accounts each ----
  for (let cy = 0; cy < 5; cy++) {
    const base = cy * 4;
    const amt = 45000 + cy * 3000;
    const seq = [base, base + 1, base + 2, base + 3];
    for (let k = 0; k < 4; k++) {
      dirty((cy + k) % 8, seq[k], (cy + k + 1) % 8, seq[(k + 1) % 4], 24 * 7 + cy * 6 + k * 2, amt, "Cycle");
    }
  }

  // ---- Stacking: 8 accounts receiving 4-6 sub-$10k wires in one day ----
  for (let s = 0; s < 8; s++) {
    const victimBank = (s + 4) % 8, victimAcct = 300 + s;
    const sends = 4 + (s % 3);
    for (let k = 0; k < sends; k++) {
      const srcBank = (victimBank + 2 + k) % 8, srcAcct = (s * 3 + k) % 20;
      dirty(srcBank, srcAcct, victimBank, victimAcct, 24 * 9 + k * 3 + (s % 2), 5500 + rnd() * 4200, "Stacking");
    }
  }

  // ---- Scattering: 6 mules each pushing small amounts to many targets ----
  for (let m = 0; m < 6; m++) {
    const muleBank = (m + 1) % 8, muleAcct = 400 + m;
    for (let t = 0; t < 9; t++) {
      const tBank = (muleBank + 4 + t) % 8, tAcct = (m * 4 + t) % 20;
      dirty(muleBank, muleAcct, tBank, tAcct, 24 * 11 + t * 2 + m, 900 + rnd() * 2400, "Scattering");
    }
  }

  out.sort((a, b) => (a.timestamp < b.timestamp ? -1 : 1));
  return out;
}

/* ---------------- vessel & AIS screening lab ---------------- */
// Modeled on the sanctions-course maritime module: flag_state on each
// port call lets learners detect flag-hopping; days_dark_before and
// sts_transfer encode the AIS-evasion indicators.

export interface Vessel {
  vesselId: string;
  name: string;
  owner: string;
  sanctionsStatus: string; // CLEAR | SANCTIONED | WATCHLIST
}

export const VESSEL_SEED: Vessel[] = [
  { vesselId: "V-001", name: "Pacific Aurora", owner: "Harborline Maritime", sanctionsStatus: "CLEAR" },
  { vesselId: "V-002", name: "Meridian Star", owner: "Baltic Shipping Group", sanctionsStatus: "SANCTIONED" },
  { vesselId: "V-003", name: "Coral Empress", owner: "Gulf Energy Trading", sanctionsStatus: "WATCHLIST" },
  { vesselId: "V-004", name: "Nordic Pioneer", owner: "Oslo Bulk Carriers", sanctionsStatus: "CLEAR" },
  { vesselId: "V-005", name: "Silver Wind", owner: "Volga Marine Services", sanctionsStatus: "SANCTIONED" },
  { vesselId: "V-006", name: "Atlantic Kestrel", owner: "Atlantic Freight Co", sanctionsStatus: "CLEAR" },
  { vesselId: "V-007", name: "Desert Falcon", owner: "Gulf Energy Trading", sanctionsStatus: "WATCHLIST" },
  { vesselId: "V-008", name: "Iron Cove", owner: "Baltic Shipping Group", sanctionsStatus: "SANCTIONED" },
  { vesselId: "V-009", name: "Blue Horizon", owner: "BlueWater Logistics", sanctionsStatus: "CLEAR" },
  { vesselId: "V-010", name: "Red Compass", owner: "Unknown (discreet owner)", sanctionsStatus: "WATCHLIST" },
  { vesselId: "V-011", name: "Golden Gate", owner: "Pacific Rim Holdings", sanctionsStatus: "CLEAR" },
  { vesselId: "V-012", name: "Storm Petrel", owner: "Volga Marine Services", sanctionsStatus: "SANCTIONED" },
];

export interface PortCall {
  callId: number;
  vesselId: string;
  voyageDate: string;
  port: string;
  country: string;
  flagState: string;
  daysDarkBefore: number; // AIS gap before this call
  stsTransfer: number;    // ship-to-ship transfer at this call
}

const PORTS: [string, string][] = [
  ["Jebel Ali", "UAE"], ["Houston", "US"], ["Rotterdam", "Netherlands"],
  ["Singapore", "Singapore"], ["Piraeus", "Greece"], ["Busan", "South Korea"],
  ["Hamburg", "Germany"], ["Valencia", "Spain"], ["Tangier", "Morocco"],
  ["Karachi", "Pakistan"], ["Nhava Sheva", "India"], ["Durres", "Albania"],
];

// sanctioned-adjacent / high-risk port countries used in the evasion scenarios
const RISK_COUNTRIES = ["Iran", "Russia", "North Korea", "Syria", "Myanmar", "Cuba"];

export function generateVesselCalls(seed: number): PortCall[] {
  const rnd = mulberry32(seed);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];
  const out: PortCall[] = [];
  let id = 1;

  // Clean vessels: normal traffic, single stable flag, small AIS gaps
  const cleanFlags = ["Malta", "Marshall Islands", "Liberia", "Panama"];
  for (const v of VESSEL_SEED.filter((x) => x.sanctionsStatus === "CLEAR")) {
    const homeFlag = cleanFlags[VESSEL_SEED.indexOf(v) % cleanFlags.length];
    for (let i = 0; i < 4; i++) {
      const [port, country] = pick(PORTS);
      out.push({
        callId: id++, vesselId: v.vesselId,
        voyageDate: `2025-0${(i % 9) + 1}-${String(10 + Math.floor(rnd() * 18)).padStart(2, "0")}`,
        port, country,
        flagState: homeFlag,
        daysDarkBefore: rnd() < 0.85 ? 0 : Math.floor(rnd() * 2),
        stsTransfer: 0,
      });
    }
  }

  // Watchlist vessels: flag-hopping + dark periods + risky port calls
  for (const v of VESSEL_SEED.filter((x) => x.sanctionsStatus === "WATCHLIST")) {
    const flags = ["Panama", "Palau", "Comoros", "Togo"];
    for (let i = 0; i < 5; i++) {
      const [port, country] = i === 4
        ? [pick(["Bandar Abbas", "Novorossiysk", "Wonsan"]), pick(RISK_COUNTRIES)]
        : pick(PORTS);
      out.push({
        callId: id++, vesselId: v.vesselId,
        voyageDate: `2025-0${(i % 9) + 1}-${String(5 + Math.floor(rnd() * 24)).padStart(2, "0")}`,
        port, country,
        flagState: flags[i % flags.length],
        daysDarkBefore: i === 2 ? 12 + Math.floor(rnd() * 8) : Math.floor(rnd() * 3),
        stsTransfer: i === 3 ? 1 : 0,
      });
    }
  }

  // Sanctioned vessels: heavy dark activity + STS + risky ports
  for (const v of VESSEL_SEED.filter((x) => x.sanctionsStatus === "SANCTIONED")) {
    for (let i = 0; i < 5; i++) {
      const risky = i >= 2;
      const [port, country] = risky
        ? [pick(["Bandar Abbas", "Novorossiysk", "Vostochny", "Puerto Cabello"]), pick(RISK_COUNTRIES)]
        : pick(PORTS);
      out.push({
        callId: id++, vesselId: v.vesselId,
        voyageDate: `2025-0${(i % 9) + 1}-${String(3 + Math.floor(rnd() * 26)).padStart(2, "0")}`,
        port, country,
        flagState: pick(["Palau", "Comoros", "Togo", "Sierra Leone"]),
        daysDarkBefore: risky ? 10 + Math.floor(rnd() * 15) : Math.floor(rnd() * 4),
        stsTransfer: risky && rnd() < 0.7 ? 1 : 0,
      });
    }
  }

  out.sort((a, b) => (a.voyageDate < b.voyageDate ? -1 : 1));
  return out;
}

/* ---------------- hawala / IVTS lab ---------------- */
// Remittance records shaped like informal-value-transfer flows: fragmented
// senders, fast settlement lags (vs bank rails), corridor concentration.

export interface RemitAgent {
  agentId: string;
  name: string;
  country: string;
  licenseStatus: string; // LICENSED | UNLICENSED
}

export const REMIT_AGENT_SEED: RemitAgent[] = [
  { agentId: "AG-01", name: "Al-Noor Exchange", country: "UAE", licenseStatus: "LICENSED" },
  { agentId: "AG-02", name: "Gulf Remit Services", country: "Saudi Arabia", licenseStatus: "LICENSED" },
  { agentId: "AG-03", name: "Karachi QuickCash", country: "Pakistan", licenseStatus: "UNLICENSED" },
  { agentId: "AG-04", name: "Mumbai ValueLink", country: "India", licenseStatus: "LICENSED" },
  { agentId: "AG-05", name: "London Currency Point", country: "UK", licenseStatus: "LICENSED" },
  { agentId: "AG-06", name: "Hargeisa Money House", country: "Somalia", licenseStatus: "UNLICENSED" },
  { agentId: "AG-07", name: "Berlin EuroSend", country: "Germany", licenseStatus: "LICENSED" },
  { agentId: "AG-08", name: "Marseille Transfert", country: "France", licenseStatus: "LICENSED" },
];

export interface Remittance {
  remitId: number;
  sender: string;
  receiver: string;
  sendCountry: string;
  receiveCountry: string;
  amountUsd: number;
  channel: string; // BANK_WIRE | CASH_PICKUP | MOBILE_MONEY | GIFT_CARD
  sendDate: string;
  settleLagDays: number; // days from send to beneficiary payout
  agentId: string;
}

const SEND_COUNTRIES = ["UAE", "Saudi Arabia", "UK", "Germany", "France", "US", "Malaysia", "Qatar"];
const RECEIVE_COUNTRIES = ["Pakistan", "India", "Philippines", "Nigeria", "Somalia", "Kenya", "Bangladesh", "Morocco"];
const SENDERS = ["Al-Rashid Trading", "Gulf Star Foods", "Falcon Logistics", "Desert Rose Imports", "Oasis Textiles", "Metro Freight", "Sahara Exports", "Pearl Commerce", "Cedar Holdings", "Nile Trading Co"];
const RECEIVERS = ["Hassan Family", "Priya Household", "Mohammed Yusuf", "Grace Okafor", "Ahmed Bello", "Fatima Noor", "Ravi Kumar", "Amina Diallo", "Omar Farouk", "Siti Rahman", "Joseph Mwangi", "Leila Haddad"];

export function generateRemittances(seed: number): Remittance[] {
  const rnd = mulberry32(seed);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];
  const out: Remittance[] = [];
  let id = 1;

  // Legitimate licensed-agent flows: moderate amounts, 2-4 day settlement
  for (let i = 0; i < 90; i++) {
    const agent = REMIT_AGENT_SEED.filter((a) => a.licenseStatus === "LICENSED");
    const ag = pick(agent);
    out.push({
      remitId: id++,
      sender: pick(SENDERS),
      receiver: pick(RECEIVERS),
      sendCountry: pick(SEND_COUNTRIES),
      receiveCountry: pick(RECEIVE_COUNTRIES),
      amountUsd: Math.round((200 + rnd() * 4800) * 100) / 100,
      channel: pick(["BANK_WIRE", "MOBILE_MONEY", "CASH_PICKUP"]),
      sendDate: `2025-0${(i % 10) + 1}-${String(1 + Math.floor(rnd() * 28)).padStart(2, "0")}`,
      settleLagDays: 2 + Math.floor(rnd() * 3),
      agentId: ag.agentId,
    });
  }

  // Hawala-pattern flows via unlicensed agents: sub-threshold clusters,
  // many senders → few receivers, sub-24h settlement
  const unlic = REMIT_AGENT_SEED.filter((a) => a.licenseStatus === "UNLICENSED");
  for (let i = 0; i < 42; i++) {
    const ag = pick(unlic);
    // funnel: receivers 0-3 get disproportionate volume
    const receiver = i < 30 ? RECEIVERS[i % 3] : pick(RECEIVERS.slice(3));
    out.push({
      remitId: id++,
      sender: SENDERS[i % SENDERS.length],
      receiver,
      sendCountry: pick(["UAE", "Saudi Arabia", "Qatar", "Malaysia"]),
      receiveCountry: pick(["Somalia", "Pakistan", "Yemen", "Afghanistan"]),
      amountUsd: 8000 + rnd() * 1900, // $8k-9.9k — under $10k reporting band
      channel: pick(["CASH_PICKUP", "MOBILE_MONEY", "GIFT_CARD"]),
      sendDate: `2025-0${(i % 10) + 1}-${String(1 + Math.floor(rnd() * 28)).padStart(2, "0")}`,
      settleLagDays: rnd() < 0.6 ? 0 : 1, // same-day settlement = hawala tell
      agentId: ag.agentId,
    });
  }

  out.sort((a, b) => (a.sendDate < b.sendDate ? -1 : 1));
  return out;
}
