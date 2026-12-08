# Gemini CRUD Agent API

Express + MongoDB CRUD API with a Gemini function-calling agent. The agent can only execute the allowlisted task tools in `src/tools/taskTools.js`; it never receives database credentials or direct database access.

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas
- Gemini API key from https://aistudio.google.com/app/apikey

## Setup
```bash
npm install
cp .env.example .env
```
Fill in `MONGODB_URI` and `GEMINI_API_KEY` in `.env`, then:
```bash
npm run dev
```

Server: `http://localhost:5000`

## REST endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks` | List tasks (pagination/filter/search) |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| POST | `/api/agent/chat` | Talk to Gemini agent |

### REST examples
Create:
```bash
curl -X POST http://localhost:5000/api/tasks -H 'Content-Type: application/json' -d '{"title":"Learn React","description":"Build a project"}'
```
List:
```bash
curl 'http://localhost:5000/api/tasks?page=1&limit=10&status=pending&search=react'
```
Update (replace ID):
```bash
curl -X PATCH http://localhost:5000/api/tasks/TASK_ID -H 'Content-Type: application/json' -d '{"status":"completed"}'
```
Delete (replace ID):
```bash
curl -X DELETE http://localhost:5000/api/tasks/TASK_ID
```

### Agent examples
```bash
curl -X POST http://localhost:5000/api/agent/chat \
  -H 'Content-Type: application/json' \
  -d '{"message":"Create a task called Learn React and keep it pending"}'
```
Other prompts:
- `Show me all pending tasks.`
- `Find the task about React.`
- `Mark TASK_ID as completed.` (replace with a real ID)
- `Delete TASK_ID.` (replace with a real ID; explicit deletion intent is required)

The agent response contains `reply` and a `toolCalls` execution log, so you can inspect which tools were actually executed.

## How tool calling works
1. `taskToolDeclarations` describes tools to Gemini.
2. Gemini returns a `functionCall` with a tool name and arguments.
3. `executeTaskTool()` checks the requested name against a fixed allowlist and executes validated code.
4. The backend sends a `functionResponse` to Gemini.
5. Gemini produces the final natural-language response.

## Important production notes
This is a learning starter, not a production-ready multi-user app. Before production:
- Add authentication and authorize every task by `ownerId`; never expose all users' tasks.
- Add per-user rate limits, request quotas, and Gemini cost monitoring.
- Keep conversation history server-side per authenticated user and enforce ownership on every tool call.
- Consider confirmation/approval before destructive actions such as deletion.
- Add automated tests, structured logging, and stricter CORS configuration.
- Never expose `.env` or the Gemini API key to the browser.
