export const stages = ["અરજી તપાસ", "ચકાસણી", "નિર્ણય"];
export const outcomes = ["મંજૂર", "નામંજૂર", "પરત મોકલેલ"] as const;
export type Case = {
  version?: number;
  id: string;
  name: string;
  village: string;
  income: number;
  age: number;
  attention: string;
  documents: { name: string; text: string }[];
  stage: number;
  status: string;
  statusCode?: string;
  note: string;
  history: { text: string; time: string }[];
};
export const initialCases: Case[] = [
  {
    id: "AV-001",
    name: "મીના પરમાર",
    village: "સાણંદ",
    income: 180000,
    age: 5,
    attention: "આવકની સ્પષ્ટતા બાકી",
    documents: [
      {
        name: "વેતન પત્રક",
        text: "સપ્ટેમ્બર મહિનામાં મીના પરમારને ₹12,000 પગાર ચૂકવવામાં આવ્યો.",
      },
      {
        name: "અરજીમાં આપેલ નિવેદન",
        text: "પરિવારની કુલ વાર્ષિક આવક ₹1,80,000 છે.",
      },
    ],
  },
  {
    id: "AV-002",
    name: "જયેશ પટેલ",
    village: "ધોળકા",
    income: 144000,
    age: 3,
    attention: "રહેઠાણનો પુરાવો બાકી",
    documents: [
      {
        name: "આવકનું નિવેદન",
        text: "પરિવારની જાહેર કરેલી વાર્ષિક આવક ₹1,44,000 છે. રહેઠાણનો પુરાવો જોડાયેલ નથી.",
      },
    ],
  },
  {
    id: "AV-003",
    name: "કિરણ મકવાણા",
    village: "બાવળા",
    income: 96000,
    age: 1,
    attention: "પ્રાથમિક તપાસ બાકી",
    documents: [
      { name: "આવકનું નિવેદન", text: "પરિવારની કુલ વાર્ષિક આવક ₹96,000 છે." },
      {
        name: "ચકાસણી નોંધ",
        text: "નમૂના ચકાસણીમાં પરિવારની વાર્ષિક આવક ₹96,000 નોંધાઈ છે. અધિકારીની સમીક્ષા બાકી છે.",
      },
    ],
  },
  {
    id: "AV-004", name: "રમેશ ચૌધરી", village: "દસક્રોઈ", income: 120000, age: 6,
    attention: "ક્ષેત્ર ચકાસણી બાકી", stage: 1,
    documents: [{ name: "આવકનું નિવેદન", text: "પરિવારની કુલ વાર્ષિક આવક ₹1,20,000 છે." }, { name: "રહેઠાણનો પુરાવો", text: "દસક્રોઈ ગામમાં રહેઠાણનો પુરાવો જોડાયેલ છે." }],
  },
  {
    id: "AV-005", name: "સુનિતા રાઠોડ", village: "વિરમગામ", income: 84000, age: 8,
    attention: "નિર્ણય બાકી", stage: 2,
    documents: [{ name: "આવકનું નિવેદન", text: "પરિવારની કુલ વાર્ષિક આવક ₹84,000 છે." }, { name: "ચકાસણી નોંધ", text: "ક્ષેત્ર ચકાસણીમાં આવક ₹84,000 નોંધાઈ છે." }],
  },
  {
    id: "AV-006", name: "મહેશ ઠાકોર", village: "ધંધુકા", income: 156000, age: 4,
    attention: "ઓળખનો પુરાવો અસ્પષ્ટ", stage: 2,
    documents: [{ name: "આવકનું નિવેદન", text: "પરિવારની કુલ વાર્ષિક આવક ₹1,56,000 છે. ઓળખનો પુરાવો અસ્પષ્ટ છે." }],
  },
  {
    id: "AV-007", name: "ગીતા મકવાણા", village: "સાણંદ", income: 72000, age: 10,
    attention: "નિર્ણય નોંધાયો", stage: 2, status: "મંજૂર",
    documents: [{ name: "આવકનું નિવેદન", text: "પરિવારની કુલ વાર્ષિક આવક ₹72,000 છે." }],
  },
  {
    id: "AV-008", name: "ભરત પરમાર", village: "બાવળા", income: 108000, age: 7,
    attention: "સુધારા માટે પરત", stage: 1, status: "પરત મોકલેલ",
    documents: [{ name: "આવકનું નિવેદન", text: "પરિવારની કુલ વાર્ષિક આવક ₹1,08,000 છે. આવકનો પુરાવો જોડાયેલ નથી." }],
  },
  {
    id: "AV-009", name: "પ્રિયા જોશી", village: "ધોળકા", income: 240000, age: 9,
    attention: "નિર્ણય નોંધાયો", stage: 2, status: "નામંજૂર",
    documents: [{ name: "આવકનું નિવેદન", text: "પરિવારની કુલ વાર્ષિક આવક ₹2,40,000 છે." }],
  },
].map((item) => ({
  stage: 0,
  status: "બાકી",
  ...item,
  note: "",
  history: [
    { text: "નમૂના અરજી દાખલ થઈ", time: "05/11/2026" },
    ...((item.stage ?? 0) > 0 ? [{ text: "અરજી તપાસ પૂર્ણ", time: "06/11/2026" }] : []),
    ...((item.stage ?? 0) > 1 ? [{ text: "ચકાસણી પૂર્ણ", time: "07/11/2026" }] : []),
    ...(item.status && item.status !== "બાકી" ? [{ text: item.status, time: "08/11/2026" }] : []),
  ],
}));
export function sampleHelp(item: Case, lang: "gu" | "en" = "gu") {
  if (lang === "en") {
    if (item.stage === 1)
      return "Write the applicant's reply, the evidence you checked, and the questions still open in your verification note.";
    if (item.stage === 2)
      return "Read your verification note and the evidence. Record the reason for the decision clearly.";
    if (item.id === "AV-001")
      return "One person's salary for one month and the whole family's annual income cover different periods and scope. Ask about the family's other income besides this salary.";
    if (item.id === "AV-002")
      return "Residence proof is missing. The application can be returned to ask the applicant for the proof.";
    return "The income amount is the same in the statement and the sample verification note. Review the evidence before moving ahead.";
  }
  if (item.stage === 1)
    return "અરજદારનો જવાબ, તપાસેલા પુરાવા અને બાકી પ્રશ્નો તમારી ચકાસણી નોંધમાં લખો.";
  if (item.stage === 2)
    return "તમારી ચકાસણી નોંધ અને પુરાવા વાંચો. નિર્ણયનું કારણ સ્પષ્ટ રીતે નોંધો.";
  if (item.id === "AV-001")
    return "એક વ્યક્તિનો એક મહિનાનો પગાર અને સમગ્ર પરિવારની વાર્ષિક આવક અલગ સમયગાળો અને વ્યાપ દર્શાવે છે. પગાર ઉપરાંત પરિવારની બીજી આવક વિશે પૂછો.";
  if (item.id === "AV-002")
    return "રહેઠાણનો પુરાવો બાકી છે. અરજદાર પાસેથી પુરાવો માંગવા માટે અરજી પરત મોકલી શકાય.";
  return "નિવેદન અને નમૂના ચકાસણી નોંધમાં આવકની રકમ સમાન છે. આગળ વધતાં પહેલાં પુરાવાની સમીક્ષા કરો.";
}

/** Deterministic draft used when Gemini is unavailable, so AI help never dead-ends. */
export function fallbackDraft(item: Case, lang: "gu" | "en" = "gu") {
  const quote = item.documents[0]?.text ?? item.attention;
  const question = (lang === "en"
    ? [
        "What should the applicant be asked about all income sources and missing documents?",
        "What still needs to be confirmed in the field verification?",
        "Which question is still unresolved before the decision?",
      ]
    : [
        "આવકના બધા સ્ત્રોત અને ખૂટતા દસ્તાવેજો વિશે અરજદારને શું પૂછવું જોઈએ?",
        "ક્ષેત્ર ચકાસણીમાં કઈ બાબત હજુ ખાતરી કરવાની બાકી છે?",
        "નિર્ણય પહેલાં કયો પ્રશ્ન હજુ ઉકેલાયો નથી?",
      ])[item.stage] ??
    (lang === "en" ? "What information is still missing?" : "કઈ માહિતી હજુ બાકી છે?");
  return { quote, finding: sampleHelp(item, lang), question, source: "fallback" as const };
}
