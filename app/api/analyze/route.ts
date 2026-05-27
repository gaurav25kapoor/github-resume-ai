export const maxDuration = 60;

import { NextRequest, NextResponse } from "next/server";

import { getRepoData } from "../../lib/github";
import { generateResumeContent, evaluateAIResponse } from "../../lib/openai";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        const { repoUrl } = body;

        // =========================
        // Validation
        // =========================
        if (!repoUrl) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Repository URL is required",
                },
                {
                    status: 400,
                }
            );
        }

        // =========================
        // Fetch Repository Intelligence
        // =========================
        const repoData = await getRepoData(
            repoUrl
        );

        // =========================
        // Generate AI Resume Content
        // =========================
        const aiResponse =
            await generateResumeContent(
                repoData
            );

        const evaluation =
            await evaluateAIResponse(
                repoData,
                aiResponse
            );

        // =========================
        // Final Response
        // =========================
        return NextResponse.json({
            success: true,

            repoData,

            aiResponse,

            evaluation,
        });
    } catch (error: any) {
        console.error(error);

        return NextResponse.json(
            {
                success: false,
                error:
                    error.message ||
                    "Failed to analyze repository",
            },
            {
                status: 500,
            }
        );
    }
}