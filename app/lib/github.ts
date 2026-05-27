import axios from "axios";

type Commit = {
  message: string;
  author: string;
};

type RepositoryIntelligence = {
  projectType: string[];

  frameworks: string[];

  databases: string[];

  authentication: string[];

  ai: string[];

  deployment: string[];

  styling: string[];

  payment: string[];

  languages: string[];

  architecture: string[];

  confidenceScore: number;
};

const github = axios.create({
  baseURL: "https://api.github.com",

  timeout: 10000,

  headers: {
    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,

    Accept: "application/vnd.github+json",
  },
});

// =====================================
// Extract Owner + Repo
// =====================================
export function extractRepoInfo(
  url: string
) {
  const regex =
    /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/?$/;

  const match = url.match(regex);

  if (!match) {
    throw new Error(
      "Invalid GitHub repository URL"
    );
  }

  return {
    owner: match[1],

    repo: match[2].replace(".git", ""),
  };
}

// =====================================
// Fetch File Content
// =====================================
export async function fetchFileContent(
  owner: string,
  repo: string,
  path: string
) {
  try {
    const response = await github.get(
      `/repos/${owner}/${repo}/contents/${path}`
    );

    const decodedContent = Buffer.from(
      response.data.content,
      "base64"
    ).toString("utf-8");

    return decodedContent;
  } catch (error) {
    return null;
  }
}

// =====================================
// Fetch Repository Structure
// =====================================
export async function getRepositoryStructure(
  owner: string,
  repo: string
) {
  try {
    const response = await github.get(
      `/repos/${owner}/${repo}/contents`
    );

    return response.data.map(
      (item: any) => ({
        name: item.name,

        path: item.path,

        type: item.type,
      })
    );
  } catch (error) {
    console.log(
      "Failed to fetch structure"
    );

    return [];
  }
}

// =====================================
// Recursively Find Important Files
// =====================================
export async function findImportantFiles(
  owner: string,
  repo: string,
  path = ""
): Promise<string[]> {
  try {
    const response = await github.get(
      `/repos/${owner}/${repo}/contents/${path}`
    );

    const files: string[] = [];

    for (const item of response.data) {
      // Avoid huge folders
      if (
        item.name === "node_modules" ||
        item.name === ".next" ||
        item.name === "dist" ||
        item.name === "build"
      ) {
        continue;
      }

      if (item.type === "file") {
        const importantExtensions = [
          ".ts",
          ".tsx",
          ".js",
          ".jsx",
          ".py",
        ];

        const importantNames = [
          "package.json",
          "Dockerfile",
          "schema.prisma",
        ];

        if (
          importantExtensions.some(
            (ext) =>
              item.name.endsWith(ext)
          ) ||
          importantNames.includes(
            item.name
          )
        ) {
          files.push(item.path);
        }
      }

      if (item.type === "dir") {
        const nestedFiles =
          await findImportantFiles(
            owner,
            repo,
            item.path
          );

        files.push(...nestedFiles);
      }
    }

    return files.slice(0, 20);
  } catch (error) {
    return [];
  }
}

// =====================================
// Sample Important Code Snippets
// =====================================
export async function getCodeSamples(
  owner: string,
  repo: string,
  filePaths: string[]
) {
  const samples = [];

  for (const path of filePaths) {
    try {
      const content =
        await fetchFileContent(
          owner,
          repo,
          path
        );

      if (!content) continue;

      samples.push({
        path,

        snippet: content.slice(
          0,
          1500
        ),
      });
    } catch (error) {
      continue;
    }
  }

  return samples;
}

// =====================================
// Deterministic Intelligence Extraction
// =====================================
function extractRepositoryIntelligence(
  packageJson: any,
  languages: any,
  codeSamples: any[],
  structure: any[]
): RepositoryIntelligence {
  const intelligence: RepositoryIntelligence =
    {
      projectType: [],

      frameworks: [],

      databases: [],

      authentication: [],

      ai: [],

      deployment: [],

      styling: [],

      payment: [],

      languages: [],

      architecture: [],

      confidenceScore: 0,
    };

  const dependencies = {
    ...(packageJson?.dependencies ||
      {}),

    ...(packageJson?.devDependencies ||
      {}),
  };

  // =====================================
  // Frameworks
  // =====================================
  if (dependencies.next) {
    intelligence.frameworks.push(
      "Next.js"
    );
  }

  if (dependencies.react) {
    intelligence.frameworks.push(
      "React"
    );
  }

  if (dependencies.express) {
    intelligence.frameworks.push(
      "Express.js"
    );
  }

  // =====================================
  // Databases
  // =====================================
  if (dependencies.prisma) {
    intelligence.databases.push(
      "Prisma ORM"
    );
  }

  if (dependencies.mongoose) {
    intelligence.databases.push(
      "MongoDB"
    );
  }

  if (
    dependencies.pg ||
    dependencies.postgresql
  ) {
    intelligence.databases.push(
      "PostgreSQL"
    );
  }

  // =====================================
  // Authentication
  // =====================================
  if (
    dependencies["@clerk/nextjs"]
  ) {
    intelligence.authentication.push(
      "Clerk"
    );
  }

  if (dependencies["next-auth"]) {
    intelligence.authentication.push(
      "NextAuth"
    );
  }

  // =====================================
  // AI
  // =====================================
  if (dependencies.openai) {
    intelligence.ai.push(
      "OpenAI"
    );
  }

  if (dependencies.langchain) {
    intelligence.ai.push(
      "LangChain"
    );
  }

  // =====================================
  // Deployment
  // =====================================
  if (
    structure.some(
      (item) =>
        item.name === "Dockerfile"
    )
  ) {
    intelligence.deployment.push(
      "Docker"
    );
  }

  // =====================================
  // Styling
  // =====================================
  if (dependencies.tailwindcss) {
    intelligence.styling.push(
      "Tailwind CSS"
    );
  }

  // =====================================
  // Payment
  // =====================================
  if (dependencies.razorpay) {
    intelligence.payment.push(
      "Razorpay"
    );
  }

  if (dependencies.stripe) {
    intelligence.payment.push(
      "Stripe"
    );
  }

  // =====================================
  // Languages
  // =====================================
  intelligence.languages =
    Object.keys(languages || {});

  // =====================================
  // Architecture Detection
  // =====================================
  const structureNames =
    structure.map((s) =>
      s.name.toLowerCase()
    );

  if (
    structureNames.includes(
      "frontend"
    ) &&
    structureNames.includes(
      "backend"
    )
  ) {
    intelligence.architecture.push(
      "Separated Frontend and Backend Architecture"
    );
  }

  if (
    structureNames.includes("apps") &&
    structureNames.includes(
      "packages"
    )
  ) {
    intelligence.architecture.push(
      "Monorepo Architecture"
    );
  }

  // =====================================
  // Semantic Code Analysis
  // =====================================
  const combinedCode =
    codeSamples
      .map((sample) =>
        sample.snippet.toLowerCase()
      )
      .join("\n");

  if (
    combinedCode.includes(
      "openai"
    ) ||
    combinedCode.includes(
      "chat.completions"
    )
  ) {
    if (
      !intelligence.ai.includes(
        "OpenAI"
      )
    ) {
      intelligence.ai.push(
        "OpenAI"
      );
    }
  }

  if (
    combinedCode.includes(
      "clerkmiddleware"
    ) ||
    combinedCode.includes(
      "auth()"
    )
  ) {
    if (
      !intelligence.authentication.includes(
        "Authentication System"
      )
    ) {
      intelligence.authentication.push(
        "Authentication System"
      );
    }
  }

  // =====================================
  // Project Type Inference
  // =====================================
  if (
    intelligence.ai.length > 0 &&
    structureNames.includes("forms")
  ) {
    intelligence.projectType.push(
      "AI-powered Form Platform"
    );
  }

  if (
    intelligence.payment.length > 0
  ) {
    intelligence.projectType.push(
      "SaaS Application"
    );
  }

  // =====================================
  // Confidence Scoring
  // =====================================
  let confidence = 0;

  if (
    intelligence.frameworks.length >
    0
  )
    confidence += 15;

  if (
    intelligence.databases.length >
    0
  )
    confidence += 15;

  if (
    intelligence.ai.length > 0
  )
    confidence += 20;

  if (
    intelligence.authentication
      .length > 0
  )
    confidence += 15;

  if (
    intelligence.projectType.length >
    0
  )
    confidence += 20;

  if (codeSamples.length > 0)
    confidence += 15;

  intelligence.confidenceScore =
    confidence;

  return intelligence;
}

// =====================================
// Main Function
// =====================================
export async function getRepoData(
  repoUrl: string
) {
  try {
    const { owner, repo } =
      extractRepoInfo(repoUrl);

    // =====================================
    // Metadata
    // =====================================
    const repoResponse = await github.get(
      `/repos/${owner}/${repo}`
    );

    // =====================================
    // README
    // =====================================
    let readme = "";

    try {
      const readmeResponse =
        await github.get(
          `/repos/${owner}/${repo}/readme`,
          {
            headers: {
              Accept:
                "application/vnd.github.raw",
            },
          }
        );

      readme = readmeResponse.data;
    } catch (error) {
      console.log(
        "README not found"
      );
    }

    // =====================================
    // Languages
    // =====================================
    const languagesResponse =
      await github.get(
        `/repos/${owner}/${repo}/languages`
      );

    // =====================================
    // Topics
    // =====================================
    const topics =
      repoResponse.data.topics || [];

    // =====================================
    // Structure
    // =====================================
    const structure =
      await getRepositoryStructure(
        owner,
        repo
      );

    // =====================================
    // package.json
    // =====================================
    let packageJson = null;

    try {
      const packageContent =
        await fetchFileContent(
          owner,
          repo,
          "package.json"
        );

      if (packageContent) {
        packageJson =
          JSON.parse(packageContent);
      }
    } catch (error) {
      console.log(
        "package.json not found"
      );
    }

    // =====================================
    // Commits
    // =====================================
    let commits: Commit[] = [];

    try {
      const commitsResponse =
        await github.get(
          `/repos/${owner}/${repo}/commits?per_page=5`
        );

      commits =
        commitsResponse.data.map(
          (commit: any) => ({
            message:
              commit.commit.message,

            author:
              commit.commit.author
                .name,
          })
        );
    } catch (error) {
      console.log(
        "Commits not found"
      );
    }

    // =====================================
    // Important Files
    // =====================================
    const importantFiles =
      await findImportantFiles(
        owner,
        repo
      );

    // =====================================
    // Code Samples
    // =====================================
    const codeSamples =
      await getCodeSamples(
        owner,
        repo,
        importantFiles
      );

    // =====================================
    // Intelligence Extraction
    // =====================================
    const repositoryIntelligence =
      extractRepositoryIntelligence(
        packageJson,
        languagesResponse.data,
        codeSamples,
        structure
      );

    // =====================================
    // Debug Logs
    // =====================================
    console.log(
      "\n========== REPOSITORY INTELLIGENCE ==========\n"
    );

    console.log(
      JSON.stringify(
        repositoryIntelligence,
        null,
        2
      )
    );

    console.log(
      "\n=============================================\n"
    );

    // =====================================
    // Final Response
    // =====================================
    return {
      name: repoResponse.data.name,

      description:
        repoResponse.data
          .description,

      stars:
        repoResponse.data
          .stargazers_count,

      forks:
        repoResponse.data
          .forks_count,

      watchers:
        repoResponse.data
          .watchers_count,

      openIssues:
        repoResponse.data
          .open_issues_count,

      defaultBranch:
        repoResponse.data
          .default_branch,

      createdAt:
        repoResponse.data
          .created_at,

      updatedAt:
        repoResponse.data
          .updated_at,

      topics,

      languages:
        languagesResponse.data,

      readme:
        readme?.slice(0, 5000) ||
        "",

      packageJson,

      commits,

      structure,

      importantFiles,

      codeSamples,

      repositoryIntelligence,
    };
  } catch (error: any) {
    console.error(
      error?.response?.data ||
        error.message
    );

    throw new Error(
      "Failed to fetch repository data"
    );
  }
}