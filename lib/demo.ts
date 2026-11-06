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
].map((item) => ({
  ...item,
  stage: 0,
  status: "બાકી",
  note: "",
  history: [{ text: "નમૂના અરજી દાખલ થઈ", time: "05/11/2026" }],
}));
export function sampleHelp(item: Case) {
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
