import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function generateResumeContent(
    repoData: any
) {
    try {
        const prompt = `
You are an expert resume writer and software engineering analyst.

Generate realistic, technically strong, and ATS-friendly resume content for a 3rd-year engineering student applying for internships and software engineering roles.

IMPORTANT RULES:

- ONLY mention technologies, features, and implementations explicitly supported by repository data.
- Keep the tone technically strong, professional, and internship-ready.
- Highlight meaningful engineering work, AI integrations, backend/frontend development, APIs, machine learning features, and practical implementation details.
- Mention the project name and core product functionality clearly when enough evidence exists.

AVOID exaggerated phrases like:
- enterprise-grade infrastructure
- highly scalable distributed systems
- world-class platform
- cutting-edge architecture
- architected massive systems
- production-scale infrastructure

DO:
- sound technically skilled and confident
- explain important features clearly
- mention real AI/ML functionality if present
- highlight practical engineering contributions
- use ATS-friendly resume wording
- keep the language concise and impactful

DO NOT:
- invent metrics or fake impact numbers
- invent unsupported technologies
- invent unsupported deployment systems
- overstate complexity beyond repository evidence

If repository information is limited:
- keep the response conservative
- avoid assumptions
- avoid over-explaining

Repository Intelligence:
${JSON.stringify(
            repoData.repositoryIntelligence,
            null,
            2
        )}

Repository Metadata:
${JSON.stringify(
            {
                name: repoData.name,
                description: repoData.description,
                topics: repoData.topics,
                languages: repoData.languages,
            },
            null,
            2
        )}

README:
${repoData.readme}

Code Signals:
${JSON.stringify(
            repoData.codeSamples?.slice(0, 5),
            null,
            2
        )}

Generate:
1. A professional 2-3 line project summary
2. 4 ATS-friendly resume bullet points
3. Main technologies used
4. A short one-line resume description

Return ONLY valid JSON in this exact format:

{
  "shortDescription": "",
  "summary": "",
  "bulletPoints": [],
  "technologies": []
}
`;
        const response =
            await openai.chat.completions.create({
                model: "gpt-4.1-mini",

                messages: [
                    {
                        role: "system",
                        content:
                            "You are an expert technical resume writer.",
                    },
                    {
                        role: "user",
                        content: prompt,
                    },
                ],

                temperature: 0.5,

                response_format: {
                    type: "json_object",
                },
            });

        const content =
            response.choices[0].message.content;

        if (!content) {
            throw new Error(
                "Failed to generate AI response"
            );
        }

        const parsedResponse = JSON.parse(content);

        console.log(
            "\n========== AI RESPONSE ==========\n"
        );

        console.log(
            JSON.stringify(
                parsedResponse,
                null,
                2
            )
        );

        console.log(
            "\n=================================\n"
        );

        return parsedResponse;
    } catch (error) {
        console.error(error);

        throw new Error(
            "Failed to generate resume content"
        );
    }
}

export async function evaluateAIResponse(
    repoData: any,
    aiResponse: any
) {
    try {
        const prompt = `
You are an expert AI evaluator.

Your task is to evaluate whether the generated resume content is accurate and grounded in the provided GitHub repository data.

Repository Data:
${JSON.stringify(repoData, null, 2)}

Generated AI Response:
${JSON.stringify(aiResponse, null, 2)}

Evaluate:
1. Technical accuracy
2. Hallucination risk
3. Whether technologies mentioned actually exist
4. Whether claims are supported by repository data
5. ATS quality

Return ONLY valid JSON in this format:

{
  "accuracyScore": 0,
  "hallucinationRisk": "",
  "groundedInRepo": true,
  "missingTechnologies": [],
  "fakeClaims": [],
  "evaluationSummary": ""
}
`;

        const response =
            await openai.chat.completions.create({
                model: "gpt-4.1-mini",

                messages: [
                    {
                        role: "system",
                        content:
                            "You are an expert evaluator of AI-generated technical content.",
                    },
                    {
                        role: "user",
                        content: prompt,
                    },
                ],

                temperature: 0.2,

                response_format: {
                    type: "json_object",
                },
            });

        const content =
            response.choices[0].message.content;

        if (!content) {
            throw new Error(
                "Failed to evaluate AI response"
            );
        }

        const parsedEvaluation =
            JSON.parse(content);

        console.log(
            "\n========== AI EVALUATION ==========\n"
        );

        console.log(
            JSON.stringify(
                parsedEvaluation,
                null,
                2
            )
        );

        console.log(
            "\n===================================\n"
        );

        return parsedEvaluation;
    } catch (error) {
        console.error(error);

        throw new Error(
            "Failed to evaluate AI response"
        );
    }
}