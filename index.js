import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import "dotenv/config";

async function fetchGitHub(username) {
  const userRes = await fetch(`https://api.github.com/users/${username}`);
  const userData = await userRes.json();

  const repoRes = await fetch(
    `https://api.github.com/users/${username}/repos?sort=updated&per_page=5`
  );
  const repos = await repoRes.json();

  return `
    GitHub Profile for ${username}:
    - Name: ${userData.name || "Not available"}
    - Bio: ${userData.bio || "Not available"}
    - Public Repos: ${userData.public_repos}
    - Followers: ${userData.followers}
    - Following: ${userData.following}
    - Location: ${userData.location || "Not available"}

    Recent Repositories:
    ${repos
      .map(
        (r) =>
          `- ${r.name}: ${r.description || "No description"} (⭐ ${
            r.stargazers_count
          })`
      )
      .join("\n")}
    `;
}

async function fetchCodeforces(handle) {
  const res = await fetch(
    `https://codeforces.com/api/user.info?handles=${handle}`
  );
  const data = await res.json();
  const user = data.result[0];

  return `
    Codeforces Profile:
    - Handle: ${user.handle}
    - Rating: ${user.rating || "Not available"}
    - Max Rating: ${user.maxRating || "Not available"}
    - Rank: ${user.rank || "Not available"}
    - Contribution: ${user.contribution}
    - Friends: ${user.friendOfCount}
    `;
}

async function fetchLeetCode(username) {
  const res = await fetch(
    "https://leetcode-stats-api.herokuapp.com/" + username
  );
  const data = await res.json();

  return `
    LeetCode Profile:
    - Username: ${username}
    - Total Solved: ${data.totalSolved}
    - Easy: ${data.easySolved}
    - Medium: ${data.mediumSolved}
    - Hard: ${data.hardSolved}
    - Ranking: ${data.ranking}
    `;
}

const model = new ChatGoogleGenerativeAI({
  model: process.env.LLM_MODEL,
  googleApiKey: process.env.GOOGLE_API_KEY,
});

const githubData = await fetchGitHub("sakib62");
const cfData = await fetchCodeforces("sakib62");
const lcData = await fetchLeetCode("sakib62");

const combinedData = `${githubData}\n\n${cfData}\n\n${lcData}`;

const prompt = `
  You are an AI assistant. Summarize the following coding profiles (GitHub, Codeforces, LeetCode) for user "sakib62".

  Return the summary as a JSON object with these fields:
  {
    "fullName": string,
    "bio": string,
    "github": {
      "publicRepos": number,
      "followers": number,
      "following": number,
      "recentRepos": [
        { "name": string, "description": string, "stars": number }
      ]
    },
    "codeforces": {
      "handle": string,
      "rating": number | null,
      "maxRating": number | null,
      "rank": string | null,
      "contribution": number,
      "friends": number
    },
    "leetcode": {
      "username": string,
      "totalSolved": number,
      "easySolved": number,
      "mediumSolved": number,
      "hardSolved": number,
      "ranking": number | null
    },
    "personalBio": string
  }

  If any info is missing, use null or empty strings.

  Here is the data to summarize:

  ${combinedData}
  `;

const res = await model.invoke(prompt);
//console.log(res.content);

let parsed;
try {
  parsed = JSON.parse(res.content);
} catch (e) {
  console.error("Failed to parse JSON:", e);
  console.log("Raw output:", res.content);
}

console.log(parsed);
