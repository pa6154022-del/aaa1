# AI Persona 2026 — Student Demo

This is the student starter project for the Creative Product Design course. It includes a working AI Persona named **Ella**, an OpenAI Agent, a small Express server, and a browser-based chat interface.

**Learning goal:** design an AI's behavior by changing its surrounding application, instructions, and context — without retraining the underlying language model.

## Plan: Haohao Lunch Buddy variation

- Add `src/personas/002.json` for the lunch-break persona while leaving `src/personas/001.json` unchanged.
- Add simulated 15-minute cafeteria forecasts in `data/cafeteria.json` and expose them through `get_crowd_forecast` in `src/tools/crowd.js`.
- Update `src/agent.js` to select persona 002 by default and provide the crowd tool; preserve conversation handling in `src/index.js` and `src/memory.js`.
- Update `public/index.html` and `public/app.js` with the Haohao Lunch Buddy name, description, and clickable example questions.
- Test crowd lookups, persona behavior, web chat, and session memory; document actual results in a README validation table and confirm `.env` remains untracked.

## Class challenges

1. **Clone and run** this project on your own computer.
2. **Publish your own copy** to a new GitHub repository.
3. Use **AI-assisted coding** to give Ella **session memory**, so she can recall earlier messages in the same conversation.
4. **Extend the Persona creatively** and demonstrate how your design changes its behavior.

Start by confirming the original version works. **Do not add memory before testing the original behavior.**

## Homework: memory mechanism for Ella

### The problem

In the original app, `POST /api/chat` sent **only the newest prompt** to `run(ellaAgent, prompt)`. The browser showed earlier messages, but Ella never saw them, so she failed this test:

> User: I have a dog named Cookie.
> User: What is my dog's name? → *Ella doesn't know.*

### Plan (made with AI)

Our idea from the brainstorming notes: **memory = save data, so it can be recalled**, which lets Ella give personalized answers within a conversation. We broke this into the steps from our notes:

| Step | What it means for Ella | Where in the code |
|------|------------------------|-------------------|
| 1. **Collect** data from our input | When the page loads, the browser creates a random conversation ID (`crypto.randomUUID()`). It sends this `sessionId` with every message. | `public/app.js` |
| 2. **Save** it | The server keeps a `Map` of `sessionId → MemorySession`. `MemorySession` is the in-memory history store from the OpenAI Agents SDK. Every user message and every reply from Ella is saved there. | `src/memory.js` (new) |
| 3. **Recall** it | `/api/chat` calls `run(ellaAgent, prompt, { session })`. The SDK puts the saved earlier turns in front of the new prompt, so the model sees the whole conversation. | `src/index.js` |
| 4. **Repeat** it | This happens on every message, so the memory grows with the conversation. | – |
| 5. **Document** in README.md | This section. | `README.md` |
| 6. **Execute** and test | See *Testing* below. | – |

**Design decisions**

- **Where is the data saved? (local vs. server)** In the server's RAM. The server runs locally on your computer (`npm start`), so nothing is stored in a cloud or a file. Restarting the server clears the memory.
- **One memory per conversation.** Each conversation ID gets its own history, so different users and tabs never share memory. Requests without a valid `sessionId` are rejected (`400`) rather than falling back to one shared history.
- **Reloading the page = new conversation.** A new ID is created on reload, so Ella's memory always matches what is visible on screen.
- **Not now:** our notes also mention a *big database* that remembers across sessions and lets Ella learn from earlier answers. The assignment only asks for session memory, so this is left as a possible future extension.

### Testing and debugging

The server was started with `npm start` and tested with `curl` on `/api/chat`. Each test also works in the browser chat.

| Test | Result |
|------|--------|
| Same conversation: "I have a dog named Cookie." → "What is my dog's name?" | ✅ *"Your dog's name is Cookie!"* |
| Different conversation ID asks "What is my dog's name?" | ✅ *"I don't know yet—you haven't told me your dog's name!"* (no shared memory) |
| Request without `sessionId` | ✅ `400 Missing or invalid sessionId.` |
| Normal web chat at http://localhost:3000 | ✅ still works; reloading the page starts a fresh conversation |

## Validation: Haohao Lunch Buddy

The following checks were run against the local server with the configured `.env` and through the browser.

| Test | Result |
|------|--------|
| Default persona from `GET /api/persona` | ✅ HTTP 200; returned `Haohao Lunch Buddy`, a calm, friendly college student. |
| Crowd tool for Sector A at 12:15 | ✅ Tool log included `time: '12:15'` and `place: 'Cafeteria Sector A'`. Haohao: “At 12:15, Sector A has a 28-minute wait and 5 free seats.” |
| Alternative and rest estimate | ✅ Haohao offered Sector C (14-minute wait, 20 free seats) and estimated 47 minutes remaining after the Sector A wait, excluding travel and eating. |
| Same-session memory | ✅ After sharing the dog name and lunch choice, Haohao answered: “Your dog's name is Cookie, and you chose Cafeteria Sector A.” |
| Separate-session memory | ✅ A new session returned: “I don't know your dog's name yet—you haven't told me.” |
| Chat request without `sessionId` | ✅ HTTP 400. |
| Persona selection | ✅ Setting `PERSONA_ID=001` returned the original `Ella` profile. |
| Browser examples | ✅ Page title was `Haohao Lunch Buddy`; both example buttons filled the input without sending a message. |
| `.env` safety | ✅ `.env` is ignored by Git and is not tracked. |

## Before you begin

- Install **Git**, **VS Code**, and a current **Node.js LTS** release (Node.js 22 or later is recommended).
- Have a **GitHub account**. This teacher repository is private: you need access permission to clone it.
- Have an **OpenAI API key** with available API credits and access to the model specified in the project's configuration. ChatGPT subscriptions and API billing are separate.

Check your terminal:

~~~bash
git --version
node --version
npm --version
~~~

## 1. Clone the repository

In VS Code, use **Source Control → Clone Repository**, paste the repository URL, and select a local folder. Or use the terminal:

~~~bash
git clone https://github.com/weichichien/ai-persona-2026-student-demo.git
cd ai-persona-2026-student-demo
~~~

Open the cloned project folder in VS Code. If GitHub reports a permission error, confirm that your GitHub account has access to this private repository.

## 2. Install dependencies and configure the API key

Open the **VS Code Terminal** in the project folder:

~~~bash
npm install
~~~

Make a copy of **.env.example** in the project root and name the copy **.env**. Edit the copy:

~~~dotenv
OPENAI_API_KEY=your_actual_openai_api_key
OPENAI_MODEL=gpt-5.6-luna
PERSONA_ID=002
~~~

Use a model available to your API project if the configured model is not accessible. Never put your real API key in source files, screenshots, or GitHub commits. **.env is excluded by .gitignore**.
`PERSONA_ID` is optional and defaults to `002` (Haohao Lunch Buddy); set it to `001` to use the original Ella profile.

**Use npm install rather than npm ci for this starter repository.** The currently committed package-lock.json may be synchronized with package.json by npm install; keep the lockfile rather than deleting it.

## 3. Run the Persona web app

~~~bash
npm start
~~~

Open **http://localhost:3000** in your browser. You should see Ella and be able to send her messages. The API key remains on the local server, not in the browser code.

Keep the terminal open while using the website. Press **Ctrl+C** in the terminal to stop the server. To run the terminal demos below, use a second terminal or stop the server first.

## 4. Explore the three terminal demos

These scripts are retained as independent teaching demonstrations. Run them from the project root after installing dependencies and configuring .env.

| Command | What it demonstrates |
| --- | --- |
| `node scripts/test-openai.js` | A basic OpenAI Responses API request to verify authentication and connectivity. |
| `node scripts/prompt-openai.js` | A direct prompt/response call without an Agent. Type one question in the terminal. |
| `npm run prompt:agent` | A minimal Agent implemented with the OpenAI Agents SDK. Type one question and compare the behavior with the direct call. |

The minimal Agent in **src/agent.js** is intentionally separate from **ellaAgent**. These scripts do **not** provide session memory. They each make an independent request and require a working network connection, valid API credentials, and model access.

## 5. Make this project your own GitHub repository

Cloning does **not** automatically create a repository under your GitHub account. In the cloned folder, Git's **origin** initially points to the teacher's repository.

1. On GitHub, choose **New repository**. Give it a new name (for example, `my-ai-persona`), choose **Private** unless you have a reason to publish it, and **do not** initialize it with a README, .gitignore, or license.
2. In VS Code's terminal, check the existing remote, replace it with your new repository's URL, and push:

~~~bash
git remote -v
git remote set-url origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
~~~

Replace **YOUR_USERNAME** and **YOUR_REPOSITORY** with your own GitHub information. Check `git remote -v` again: **origin should point to your account, not to the teacher's repository**. Refresh your new GitHub repository page to confirm the files arrived.

These steps publish the **source code** to GitHub; they do not deploy a public website. The application still runs locally with `npm start`.

Before every push, review changed files and confirm that **.env and your API key are not included**.

## 6. Challenge: give Ella session memory

The original app intentionally has **no conversation memory**. The browser displays earlier messages, but the server currently sends **only the newest prompt** to the Agent. Try this before changing any code:

> User: I have a dog named Cookie.
>
> User: What is my dog's name?

Today, the second request does not automatically contain the first one. Your task is to use **Copilot, Codex, or another AI-assisted coding tool** to design and implement **session memory**: Ella should use previous turns in the **same conversation** when responding.

**Minimum acceptance criteria:**

- Ella correctly answers the two-turn Cookie test in one conversation.
- Earlier messages are actually provided to the Agent or otherwise carried through an appropriate conversation mechanism; showing old messages only in the browser does not count.
- Conversations from different users or sessions do not accidentally share one global history.
- The original web chat still works after your changes.

Start by asking your coding assistant to **inspect `src/index.js` and `public/app.js`, propose an implementation plan, then make changes**. Test the result rather than assuming generated code is correct. Persistent memory across browser sessions is an **optional extension**, not a requirement for the first challenge.

Commit and push your working result:

~~~bash
git status
git add .
git commit -m "Add session memory to AI Persona"
git push
~~~

Review `git status` and staged files before committing. If `git add .` staged anything sensitive, unstage it first.

## 7. Creative extension

Once session memory works, develop at least one idea of your own. For example: redesign Ella's personality or role, introduce multiple Personas, add a visible memory/reset control, improve the interview interface, or let the Persona use a tool.

Explain what you changed, why you chose it, and how you verified the behavior. Commit and push this iteration separately so your Git history shows the development process.

## Project structure

~~~text
public/
  index.html             Browser page
  style.css              Visual design
  app.js                 Front-end chat interaction
  assets/                Persona images
data/
  cafeteria.json         Simulated 15-minute lunch crowd forecasts
src/
  index.js               Express server and /api endpoints
  agent.js               Minimal Agent and selectable Persona Agent
  memory.js              Session memory (one history per conversation)
  personas/001.json      Ella's profile and behavior guidance
  personas/002.json      Haohao Lunch Buddy profile and behavior guidance
  tools/crowd.js         Crowd forecast function tool
scripts/
  test-openai.js         API connectivity demo
  prompt-openai.js       Direct Responses API demo
  prompt-agent.js        Minimal Agent demo
.env.example             Safe example of local environment variables
.gitignore               Excludes secrets and local dependencies
package.json             Dependencies and npm scripts
package-lock.json        Dependency lockfile
~~~

Persona identity, interests, and behavior guidelines live in **src/personas/001.json**. **src/agent.js** turns this data into Agent instructions. The back end in **src/index.js** handles requests to OpenAI; **public/app.js** controls the browser conversation.

## Troubleshooting

- **Clone fails:** confirm GitHub login and permission to access the private teacher repository.
- **npm install fails:** check Node.js and npm versions, internet access, and package-manager error output.
- **Missing OPENAI_API_KEY:** check that a real **.env** file exists in the project root.
- **Authentication, quota, or model error:** confirm your API key, billing/credits, and access to the configured model.
- **Cannot open the page:** make sure `npm start` is still running and check the URL and port shown in the terminal.
- **Memory seems to work only in the interface:** inspect the requests to `/api/chat` and confirm earlier turns reach the Agent.

Do not publish API keys, personal interview data, or material you do not have permission to distribute.
