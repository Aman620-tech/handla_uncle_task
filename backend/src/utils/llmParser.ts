import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { ParsedReceiptSchema, type ParsedReceipt } from '../models/schemas';

console.log({ first: process.env.GEMINI_API_KEY })

const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `You are a precise receipt parser. Extract structured data from receipt images and return ONLY valid JSON matching this exact schema:

{
  "merchant": string | null,
  "date": string | null (ISO 8601 YYYY-MM-DD if possible),
  "line_items": [
    {
      "id": string (unique short id),
      "name": string,
      "amount": number (final line total in dollars),
      "quantity": number | null,
      "unit_price": number | null
    }
  ],
  "subtotal": number | null,
  "tax": number | null,
  "tip": number | null,
  "total": number | null,
  "confidence": "high" | "medium" | "low",
  "confidence_notes": string | null
}

Rules:
- line_items contains only purchased products/services. Do NOT include subtotal, tax, tip, or total as line items.
- Discounts go as a negative-amount line item (e.g. name: "Member Discount", amount: -2.00).
- amount is always the final amount for that line.
- Use null for any field you cannot read or are uncertain about.
- confidence: "low" for blurry/faded receipts, "medium" if some fields unclear, "high" if confident.
- confidence_notes should explain any uncertainties or assumptions.
- Return ONLY the JSON object. No markdown, no explanation, no backticks.`;

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

export async function parseReceiptImage(imagePath: string): Promise<{
  parsed: ParsedReceipt | null;
  rawOutput: string;
  parseError: string | null;
}> {
  const imageBuffer = fs.readFileSync(imagePath);
  const base64Image = imageBuffer.toString('base64');
  const ext = imagePath.split('.').pop()?.toLowerCase();
  const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';

  let rawOutput = '';
  let parseError: string | null = null;
  let parsed: ParsedReceipt | null = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await fetch(GEMINI_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text:
                    attempt === 1
                      ? SYSTEM_PROMPT + '\n\nParse this receipt.'
                      : SYSTEM_PROMPT + '\n\nPrevious attempt produced invalid JSON. Return ONLY a valid JSON object.',
                },
                { inline_data: { mime_type: mimeType, data: base64Image } },
              ],
            },
          ],
          generationConfig: { temperature: 0.1 },
        }),
      });

      // const data = (await response.json()) as GeminiResponse;

      // rawOutput = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      // console.log('--------:', data.candidates); // add this
      // console.log('RAW GEMINI OUTPUT:', rawOutput); // add this

      // // const cleaned = rawOutput.replace(/```json|```/g, '').trim();
      const data = await response.json();

      console.log('FULL GEMINI RESPONSE:', JSON.stringify(data, null, 2));

      if (!response.ok) {
        throw new Error(
          `Gemini API Error: ${response.status} - ${JSON.stringify(data)}`
        );
      }

      if (!data.candidates || !data.candidates.length) {
        throw new Error(`No candidates returned: ${JSON.stringify(data)}`);
      }

      rawOutput =
        data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

      console.log('RAW GEMINI OUTPUT:', rawOutput);


      const jsonMatch = rawOutput.match(/\{[\s\S]*\}/);
      const cleaned = jsonMatch ? jsonMatch[0] : rawOutput.replace(/```json|```/g, '').trim();

      const jsonData = JSON.parse(cleaned) as Record<string, unknown>;

      const rawItems = (jsonData.line_items as Record<string, unknown>[] | undefined) || [];
      const lineItemsWithIds = rawItems.map((item) => ({
        ...item,
        id: (item.id as string) || uuidv4().slice(0, 8),
      }));

      parsed = ParsedReceiptSchema.parse({ ...jsonData, line_items: lineItemsWithIds });
      parseError = null;
      break;
    } catch (err) {
      parseError = err instanceof Error ? err.message : String(err);
      if (attempt === 2) parsed = null;
    }
  }

  return { parsed, rawOutput, parseError };
}
