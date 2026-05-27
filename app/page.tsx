"use client";

import { useState } from "react";

export default function Home() {
  const [repoUrl, setRepoUrl] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [repoData, setRepoData] =
    useState<any>(null);

  const [aiResponse, setAiResponse] =
    useState<any>(null);

  const [error, setError] =
    useState("");

  async function analyzeRepository() {
    try {
      if (!repoUrl) return;

      setLoading(true);

      setError("");

      setRepoData(null);

      setAiResponse(null);

      const response = await fetch(
        "/api/analyze",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            repoUrl,
          }),
        }
      );

      const data =
        await response.json();

      if (!data.success) {
        throw new Error(data.error);
      }

      setRepoData(data.repoData);

      setAiResponse(data.aiResponse);
    } catch (error: any) {
      setError(
        error.message ||
          "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-black text-white px-6 py-12">
      <div className="max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-4">
            GitHub Resume AI
          </h1>

          <p className="text-zinc-400 text-lg">
            Generate AI-powered
            resume descriptions from
            any public GitHub
            repository.
          </p>
        </div>

        {/* INPUT */}
        <div className="flex gap-4 mb-10">
          <input
            type="text"
            placeholder="https://github.com/owner/repo"
            value={repoUrl}
            onChange={(e) =>
              setRepoUrl(
                e.target.value
              )
            }
            className="flex-1 bg-zinc-900 border border-zinc-700 rounded-2xl px-5 py-4 outline-none focus:border-zinc-500"
          />

          <button
            onClick={
              analyzeRepository
            }
            disabled={loading}
            className="bg-white text-black px-8 rounded-2xl font-semibold disabled:opacity-50"
          >
            {loading
              ? "Analyzing..."
              : "Analyze"}
          </button>
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-400 rounded-2xl p-4 mb-8">
            {error}
          </div>
        )}

        {/* RESULTS */}
        {aiResponse && (
          <div className="space-y-8">
            {/* SHORT DESCRIPTION */}
            <section className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
              <h2 className="text-2xl font-bold mb-4">
                Short Description
              </h2>

              <p className="text-zinc-300 leading-7">
                {
                  aiResponse.shortDescription
                }
              </p>
            </section>

            {/* SUMMARY */}
            <section className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
              <h2 className="text-2xl font-bold mb-4">
                Project Summary
              </h2>

              <p className="text-zinc-300 whitespace-pre-wrap leading-7">
                {aiResponse.summary}
              </p>
            </section>

            {/* BULLET POINTS */}
            <section className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
              <h2 className="text-2xl font-bold mb-6">
                Resume Bullet Points
              </h2>

              <ul className="space-y-4 list-disc pl-6 text-zinc-300">
                {aiResponse.bulletPoints?.map(
                  (
                    bullet: string,
                    index: number
                  ) => (
                    <li
                      key={index}
                      className="leading-7"
                    >
                      {bullet}
                    </li>
                  )
                )}
              </ul>
            </section>

            {/* TECHNOLOGIES */}
            <section className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
              <h2 className="text-2xl font-bold mb-6">
                Technologies
              </h2>

              <div className="flex flex-wrap gap-3">
                {aiResponse.technologies?.map(
                  (
                    tech: string,
                    index: number
                  ) => (
                    <div
                      key={index}
                      className="bg-zinc-800 border border-zinc-700 px-4 py-2 rounded-full text-sm text-zinc-200"
                    >
                      {tech}
                    </div>
                  )
                )}
              </div>
            </section>

            {/* REPOSITORY DETAILS */}
            {repoData && (
              <section className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
                <h2 className="text-2xl font-bold mb-6">
                  Repository Details
                </h2>

                <div className="grid md:grid-cols-2 gap-4 text-zinc-300">
                  <div className="bg-zinc-800 rounded-2xl p-4">
                    <p className="text-sm text-zinc-500 mb-1">
                      Repository Name
                    </p>

                    <p className="font-medium">
                      {repoData.name}
                    </p>
                  </div>

                  <div className="bg-zinc-800 rounded-2xl p-4">
                    <p className="text-sm text-zinc-500 mb-1">
                      Default Branch
                    </p>

                    <p className="font-medium">
                      {
                        repoData.defaultBranch
                      }
                    </p>
                  </div>

                  <div className="bg-zinc-800 rounded-2xl p-4">
                    <p className="text-sm text-zinc-500 mb-1">
                      Stars
                    </p>

                    <p className="font-medium">
                      {repoData.stars}
                    </p>
                  </div>

                  <div className="bg-zinc-800 rounded-2xl p-4">
                    <p className="text-sm text-zinc-500 mb-1">
                      Forks
                    </p>

                    <p className="font-medium">
                      {repoData.forks}
                    </p>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}