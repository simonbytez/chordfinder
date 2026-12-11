// The Documents page: what to bring and do, official links, and printables.

export type DocStep = { id: string; text: string; note?: string };
export type DocStage = { title: string; steps: DocStep[] };

export const PAPERWORK: DocStage[] = [
  {
    title: "Before your permit (CLP)",
    steps: [
      { id: "license", text: "A valid regular driver's license from the state you live in" },
      { id: "identity", text: "Proof of identity and U.S. citizenship or lawful presence", note: "Usually a passport or a certified birth certificate. Many states want REAL ID documents." },
      { id: "ssn", text: "Your Social Security number", note: "Bring the card or another document that shows it." },
      { id: "residency", text: "Proof of where you live", note: "Often two documents, like a lease, utility bill or bank statement. Check your state's list." },
      { id: "history", text: "A list of every state you've been licensed in for the last 10 years" },
      { id: "medical", text: "DOT physical and medical card", note: "From a certified medical examiner listed on FMCSA's National Registry. Good for up to 24 months." },
      { id: "selfcert", text: "Self-certify your type of driving", note: "Interstate or intrastate, excepted or non-excepted. Most new drivers are non-excepted interstate (NI)." },
      { id: "fees", text: "Permit and testing fees", note: "They vary by state." },
      { id: "manual", text: "Get your state's CDL manual", note: "Free from your DMV's website. Rig Ready follows the same model manual." },
      { id: "vision", text: "Pass the vision test" },
      { id: "tests", text: "Pass General Knowledge, Air Brakes and Combination Vehicles", note: "Plus any endorsement tests you want now (Tanker, Doubles/Triples, HazMat)." },
    ],
  },
  {
    title: "Before your skills test",
    steps: [
      { id: "eldt", text: "Finish Entry-Level Driver Training (ELDT)", note: "With a school on FMCSA's Training Provider Registry. The school reports your completion to FMCSA." },
      { id: "fourteen", text: "Hold your permit at least 14 days" },
      { id: "practice", text: "Practice the pre-trip, backing and road driving with a CDL holder", note: "Your supervising driver needs a CDL of the right class and sits in the passenger seat." },
      { id: "vehicle", text: "Line up a test vehicle that matches the class", note: "A Class A combination with air brakes and a manual transmission avoids restrictions on your license." },
      { id: "schedule", text: "Schedule the skills test", note: "Bring your permit, ID, medical card, and the truck's registration and insurance." },
    ],
  },
  {
    title: "Once you're licensed",
    steps: [
      { id: "clearinghouse", text: "Register with the FMCSA Drug & Alcohol Clearinghouse", note: "Employers need your consent in the Clearinghouse before they can hire you." },
      { id: "medrenew", text: "Put your medical card's expiration date on your calendar", note: "Get a new physical before it runs out, or your CDL privileges get downgraded." },
      { id: "hme", text: "Going for HazMat? Start the TSA background check early", note: "It takes fingerprints and can take weeks." },
    ],
  },
];

export const LINKS = [
  { title: "FMCSA: Commercial driver's license program", url: "https://www.fmcsa.dot.gov/registration/commercial-drivers-license", text: "The federal rules behind every state's CDL." },
  { title: "Training Provider Registry", url: "https://tpr.fmcsa.dot.gov/", text: "Find an approved ELDT school, and check that yours is listed." },
  { title: "What ELDT covers and who needs it", url: "https://tpr.fmcsa.dot.gov/Learn/ELDT", text: "FMCSA's plain-English explainer on Entry-Level Driver Training." },
  { title: "National Registry of Certified Medical Examiners", url: "https://nationalregistry.fmcsa.dot.gov/", text: "Find a doctor who can do your DOT physical." },
  { title: "Drug & Alcohol Clearinghouse", url: "https://clearinghouse.fmcsa.dot.gov/", text: "Register as a driver and respond to employer consent requests." },
  { title: "FMCSA: Hours of service", url: "https://www.fmcsa.dot.gov/regulations/hours-of-service", text: "The driving-time rules, straight from the source." },
  { title: "TSA: HAZMAT endorsement", url: "https://www.tsa.gov/for-industry/hazmat-endorsement", text: "Apply for the security threat assessment the H endorsement needs." },
  { title: "PHMSA: Emergency Response Guidebook", url: "https://www.phmsa.dot.gov/hazmat/erg/emergency-response-guidebook-erg", text: "The orange book every hazmat driver keeps in the cab." },
];

export const SHEETS = [
  { slug: "key-numbers", title: "Key numbers cheat sheet", text: "Every number the knowledge tests ask about, on one page." },
  { slug: "pre-trip", title: "Pre-trip inspection checklist", text: "All nine areas with the callouts, for practicing at the truck." },
  { slug: "air-brake-check", title: "Air brake check card", text: "The in-cab check, step by step, with the pass numbers." },
];
