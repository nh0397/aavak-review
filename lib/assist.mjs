import record from "./case.json" with { type: "json" };

export async function reviewCase(input = record, lang = "gu") {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("missing_key");
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) +
      ":generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      signal: AbortSignal.timeout(55000),
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text:
                  (lang === "en"
                    ? "Assist an income-certificate reviewer. In English, quote a short verbatim excerpt from the evidence, explain what the evidence establishes and its limitations given the period and household scope, and ask one neutral follow-up question. Never infer eligibility or invent figures. Case: "
                    : "Assist a Gujarati income-certificate reviewer. In Gujarati, quote a short verbatim excerpt from the evidence, explain what the evidence establishes and its limitations given the period and household scope, and ask one neutral follow-up question. Never infer eligibility or invent figures. Case: ") +
                  JSON.stringify(input),
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              quote: { type: "STRING" },
              finding: { type: "STRING" },
              question: { type: "STRING" },
            },
            required: ["quote", "finding", "question"],
          },
        },
      }),
    },
  );
  if (!response.ok)
    throw new Error(response.status === 429 ? "quota" : "provider");
  const data = await response.json();
  const draft = JSON.parse(
    data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") ||
      "{}",
  );
  if (
    ![draft.quote, draft.finding, draft.question].every(
      (v) =>
        typeof v === "string" &&
        (lang === "en"
          ? /[A-Za-z]/u.test(v) && !/[\u0A80-\u0AFF]/u.test(v)
          : /[\u0A80-\u0AFF]/u.test(v)),
    ) ||
    !(
      typeof input.evidence === "string"
        ? input.evidence
        : input.evidence.map((document) => document.text).join("\n")
    ).includes(draft.quote)
  )
    throw new Error("invalid_draft");
  return {
    quote: draft.quote,
    finding: draft.finding,
    question: draft.question,
  };
}
