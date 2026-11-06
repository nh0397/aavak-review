import { reviewCase } from "../lib/assist.mjs";
try {
  console.log(await reviewCase());
  console.log(
    "Review the Gujarati output: it should distinguish one person’s monthly wage from annual household income.",
  );
} catch (error) {
  console.error("Gemini check did not complete:", error.message);
  process.exitCode = 1;
}
