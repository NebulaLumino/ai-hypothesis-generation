import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const getClient = () => new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "sk-placeholder",
  baseURL: "https://api.deepseek.com/v1",
});

export async function POST(req: NextRequest) {
  try {
    const { researchQuestion, field, knownData, constraints } = await req.json();

    if (!researchQuestion) {
      return NextResponse.json({ error: "Research question is required" }, { status: 400 });
    }

    const prompt = `You are an expert research scientist and experimental design specialist. Generate a comprehensive hypothesis generation and experimental design plan.

**Research Question:** ${researchQuestion}
**Research Field:** ${field || "General Science"}
**Known Data/Background:** ${knownData || "None provided"}
**Constraints:** ${constraints || "None specified"}

Please provide a structured output with:

## 1. Primary Hypothesis (H1)
State the main testable hypothesis clearly and specifically.

## 2. Secondary Hypotheses (H2, H3)
Formulate 2-3 secondary hypotheses that branch from or support the primary hypothesis.

## 3. Null Hypotheses (H0)
Define the null hypotheses that correspond to each above hypothesis.

## 4. Variables Identification
### Independent Variables (IV)
List and describe the independent variables you will manipulate.

### Dependent Variables (DV)
List and describe the dependent variables you will measure.

### Controlled Variables
List variables that must be controlled to ensure internal validity.

### Extraneous Variables
Identify potential confounding variables and how to manage them.

## 5. Experimental Design
Specify the research design (e.g., RCT, quasi-experimental, factorial, within-subjects, between-subjects, mixed design). Include:
- Sample size rationale
- Allocation method
- Blinding procedures
- Control groups

## 6. Operationalization
Define precisely how each variable will be measured, including:
- Measurement instruments
- Scales and units
- Data collection timeline

## 7. Statistical Analysis Plan
- Primary statistical tests to be used
- Effect size considerations
- Multiple comparison corrections

## 8. Success Metrics
Define clear, measurable criteria for:
- Statistical significance thresholds
- Practical/significance thresholds
- Minimum detectable effect sizes

## 9. Ethical Considerations
Address IRB/ethics requirements, informed consent, risk mitigation.

## 10. Limitations & Threats to Validity
Discuss internal and external validity threats and mitigation strategies.

Format with markdown headers, bullet points, and tables. Be precise and scientifically rigorous.`;

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "You are an expert research scientist and experimental design specialist. Provide thorough, scientifically rigorous hypothesis generation and experimental design plans."
        },
        { role: "user", content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const result = completion.choices[0]?.message?.content || "No result generated.";
    return NextResponse.json({ result });
  } catch (error: any) {
    console.error("Generation error:", error);
    return NextResponse.json({ error: error?.message || "Failed to generate" }, { status: 500 });
  }
}
