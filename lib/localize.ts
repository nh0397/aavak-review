import type { Case } from "./demo";

/**
 * Backend localization for case data.
 *
 * Canonical stored data stays Gujarati (the language of the real process).
 * When a client asks for English (`?lang=en` / `{ lang: "en" }`), the API
 * localizes every seeded/system string at the boundary using the translation
 * map below, so the whole payload — names, villages, attention lines,
 * documents, history, status — is consistently in one language.
 *
 * Officer-entered free text (notes, and the note part of history events) is
 * never machine-translated: unknown strings pass through unchanged.
 */
export type Lang = "gu" | "en";
export const parseLang = (value: unknown): Lang => (value === "en" ? "en" : "gu");

/** Language-neutral status code so clients never branch on display text. */
export const statusCodes: Record<string, string> = {
  "બાકી": "pending",
  "મંજૂર": "approved",
  "નામંજૂર": "rejected",
  "પરત મોકલેલ": "returned",
};

/** Gujarati -> English for every seeded/system string in the case data. */
const en: Record<string, string> = {
  // Applicant names (transliterated)
  "મીના પરમાર": "Meena Parmar",
  "જયેશ પટેલ": "Jayesh Patel",
  "કિરણ મકવાણા": "Kiran Makwana",
  "રમેશ ચૌધરી": "Ramesh Chaudhary",
  "સુનિતા રાઠોડ": "Sunita Rathod",
  "મહેશ ઠાકોર": "Mahesh Thakor",
  "ગીતા મકવાણા": "Geeta Makwana",
  "ભરત પરમાર": "Bharat Parmar",
  "પ્રિયા જોશી": "Priya Joshi",
  // Villages
  "સાણંદ": "Sanand",
  "ધોળકા": "Dholka",
  "બાવળા": "Bavla",
  "દસક્રોઈ": "Daskroi",
  "વિરમગામ": "Viramgam",
  "ધંધુકા": "Dhandhuka",
  // Attention lines
  "આવકની સ્પષ્ટતા બાકી": "Income clarification pending",
  "રહેઠાણનો પુરાવો બાકી": "Residence proof pending",
  "પ્રાથમિક તપાસ બાકી": "Initial review pending",
  "ક્ષેત્ર ચકાસણી બાકી": "Field verification pending",
  "નિર્ણય બાકી": "Decision pending",
  "ઓળખનો પુરાવો અસ્પષ્ટ": "Identity proof unclear",
  "નિર્ણય નોંધાયો": "Decision recorded",
  "સુધારા માટે પરત": "Returned for correction",
  // Document names
  "વેતન પત્રક": "Wage slip",
  "અરજીમાં આપેલ નિવેદન": "Statement in the application",
  "આવકનું નિવેદન": "Income statement",
  "ચકાસણી નોંધ": "Verification note",
  "રહેઠાણનો પુરાવો": "Residence proof",
  // Document texts
  "સપ્ટેમ્બર મહિનામાં મીના પરમારને ₹12,000 પગાર ચૂકવવામાં આવ્યો.":
    "Meena Parmar was paid a salary of ₹12,000 in the month of September.",
  "પરિવારની કુલ વાર્ષિક આવક ₹1,80,000 છે.":
    "The family's total annual income is ₹1,80,000.",
  "પરિવારની જાહેર કરેલી વાર્ષિક આવક ₹1,44,000 છે. રહેઠાણનો પુરાવો જોડાયેલ નથી.":
    "The family's declared annual income is ₹1,44,000. Residence proof is not attached.",
  "પરિવારની કુલ વાર્ષિક આવક ₹96,000 છે.":
    "The family's total annual income is ₹96,000.",
  "નમૂના ચકાસણીમાં પરિવારની વાર્ષિક આવક ₹96,000 નોંધાઈ છે. અધિકારીની સમીક્ષા બાકી છે.":
    "The sample verification records the family's annual income as ₹96,000. Officer review is pending.",
  "પરિવારની કુલ વાર્ષિક આવક ₹1,20,000 છે.":
    "The family's total annual income is ₹1,20,000.",
  "દસક્રોઈ ગામમાં રહેઠાણનો પુરાવો જોડાયેલ છે.":
    "Residence proof for Daskroi village is attached.",
  "પરિવારની કુલ વાર્ષિક આવક ₹84,000 છે.":
    "The family's total annual income is ₹84,000.",
  "ક્ષેત્ર ચકાસણીમાં આવક ₹84,000 નોંધાઈ છે.":
    "Field verification records the income as ₹84,000.",
  "પરિવારની કુલ વાર્ષિક આવક ₹1,56,000 છે. ઓળખનો પુરાવો અસ્પષ્ટ છે.":
    "The family's total annual income is ₹1,56,000. The identity proof is unclear.",
  "પરિવારની કુલ વાર્ષિક આવક ₹72,000 છે.":
    "The family's total annual income is ₹72,000.",
  "પરિવારની કુલ વાર્ષિક આવક ₹1,08,000 છે. આવકનો પુરાવો જોડાયેલ નથી.":
    "The family's total annual income is ₹1,08,000. Income proof is not attached.",
  "પરિવારની કુલ વાર્ષિક આવક ₹2,40,000 છે.":
    "The family's total annual income is ₹2,40,000.",
  // Status values
  "બાકી": "Pending",
  "મંજૂર": "Approved",
  "નામંજૂર": "Rejected",
  "પરત મોકલેલ": "Returned",
  // Seeded + system history events
  "નમૂના અરજી દાખલ થઈ": "Sample application submitted",
  "અરજી તપાસ પૂર્ણ": "Application review completed",
  "ચકાસણી પૂર્ણ": "Verification completed",
  "નિર્ણય પૂર્ણ": "Decision completed",
  "નોંધ સાચવી": "Note saved",
};

/** Translate one known string; unknown (officer-entered) text passes through. */
export const translate = (text: string, lang: Lang): string =>
  lang === "en" ? en[text] ?? text : text;

/**
 * History events are "<system event> — <officer note>". Localize the system
 * part; keep the officer's own words exactly as written.
 */
function localizeHistoryText(text: string, lang: Lang): string {
  if (lang !== "en") return text;
  if (en[text]) return en[text];
  const sep = text.indexOf(" — ");
  if (sep > 0 && en[text.slice(0, sep)])
    return en[text.slice(0, sep)] + text.slice(sep);
  return text;
}

export type LocalizedCase = Case & { statusCode: string };

/** Return the case in the requested language, with a stable statusCode. */
export function localizeCase(item: Case, lang: Lang): LocalizedCase {
  const statusCode = statusCodes[item.status] ?? item.status;
  if (lang !== "en") return { ...item, statusCode };
  return {
    ...item,
    statusCode,
    name: translate(item.name, lang),
    village: translate(item.village, lang),
    attention: translate(item.attention, lang),
    status: translate(item.status, lang),
    documents: item.documents.map((doc) => ({
      name: translate(doc.name, lang),
      text: translate(doc.text, lang),
    })),
    history: item.history.map((event) => ({
      ...event,
      text: localizeHistoryText(event.text, lang),
    })),
    // item.note is officer-entered: returned exactly as written.
  };
}

export const localizeCases = (items: Case[], lang: Lang): LocalizedCase[] =>
  items.map((item) => localizeCase(item, lang));
