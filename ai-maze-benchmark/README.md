# AI World Mazes

A live benchmark website that tests different AI language models on their ability to solve randomly generated mazes. Inspired by [AI World Clocks](https://clocks.brianmoore.com), this project visualizes how various LLMs navigate from start to finish through maze puzzles.

![AI World Mazes](https://img.shields.io/badge/Next.js-14+-black?style=flat&logo=next.js) ![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue?style=flat&logo=typescript) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-3+-38B2AC?style=flat&logo=tailwind-css)

## What This Does

Each time you run the benchmark:

1. **Generates a random maze** - A new perfect maze is created with one guaranteed solution path
2. **Sends it to multiple AI models** - Via the OpenRouter API, each model receives the same maze
3. **Models attempt to solve it** - Each AI returns a sequence of moves (Up, Down, Left, Right)
4. **Results are visualized** - Watch animated paths showing how each model navigated the maze
5. **Performance is tracked** - See which models found the optimal path, hit walls, or went out of bounds

## Live Demo Features

- **Real-time animations** - Watch each model's solution play out step by step
- **Multiple models** - Compare performance across Claude, GPT-4, Gemini, Llama, and more
- **Auto-refresh** - Optional auto-run mode to continuously generate new mazes
- **Dark mode UI** - Clean, modern interface inspired by world clocks benchmarks

## Prerequisites

Before you begin, make sure you have:

- **Node.js** version 20 or higher ([Download here](https://nodejs.org/))
- **npm** (comes with Node.js)
- **Git** ([Download here](https://git-scm.com/))
- An **OpenRouter API key** ([Get one here](https://openrouter.ai/keys))

### Check if you have Node.js installed

Open your terminal (Command Prompt on Windows, Terminal on Mac/Linux) and run:

```bash
node --version
```

You should see something like `v20.x.x` or higher. If not, install Node.js from the link above.

## Local Setup

Follow these steps exactly to get the project running on your computer:

### 1. Clone this repository

```bash
git clone https://github.com/YOUR-USERNAME/ai-maze-benchmark.git
cd ai-maze-benchmark
```

(Replace `YOUR-USERNAME` with your actual GitHub username)

### 2. Install dependencies

```bash
npm install
```

This will download all the required packages. It might take a minute or two.

### 3. Set up your OpenRouter API key

You need an API key from OpenRouter to call the AI models.

**Get your API key:**
1. Go to [https://openrouter.ai/keys](https://openrouter.ai/keys)
2. Sign up or log in
3. Click "Create Key"
4. Copy the key (starts with `sk-or-v1-...`)

**Add it to your project:**

Create a file called `.env.local` in the project root:

```bash
# On Mac/Linux:
echo "OPENROUTER_API_KEY=your-key-here" > .env.local

# On Windows (PowerShell):
echo "OPENROUTER_API_KEY=your-key-here" > .env.local
```

Or manually create a file named `.env.local` and paste this line:

```
OPENROUTER_API_KEY=sk-or-v1-YOUR-ACTUAL-KEY-HERE
```

**Important:** Never commit this file to Git! It's already in `.gitignore` to protect your key.

### 4. Run the development server

```bash
npm run dev
```

You should see output like:

```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
```

### 5. Open in your browser

Go to [http://localhost:3000](http://localhost:3000)

You should see the AI World Mazes interface! Click "Run New Benchmark" to test it.

## Configuration

### Changing which models are tested

Edit `config/models.ts`:

```typescript
export const MODELS: ModelConfig[] = [
  {
    id: 'anthropic/claude-3.5-sonnet',
    displayName: 'Claude 3.5 Sonnet'
  },
  // Add or remove models here
];
```

Browse available models at [https://openrouter.ai/models](https://openrouter.ai/models)

### Adjusting maze size and difficulty

Edit `config/models.ts`:

```typescript
export const MAZE_CONFIG = {
  rows: 11,    // Change to make taller/shorter (odd numbers work best)
  cols: 19     // Change to make wider/narrower (odd numbers work best)
};
```

Larger mazes are more challenging but may cause some models to fail more often.

## Deploying to Vercel

Vercel is the easiest way to deploy this Next.js app. It's free for hobby projects.

### Step 1: Push your code to GitHub

If you haven't already:

```bash
# Initialize git repository (if needed)
git init
git add .
git commit -m "Initial commit: AI Maze Benchmark"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR-USERNAME/ai-maze-benchmark.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy on Vercel

1. Go to [https://vercel.com](https://vercel.com)
2. Click "Sign Up" (you can use your GitHub account)
3. Click "Add New Project"
4. Import your `ai-maze-benchmark` repository
5. Vercel will auto-detect Next.js - just click "Deploy"

### Step 3: Add your API key to Vercel

**Before the site will work, you must add the environment variable:**

1. Go to your project dashboard on Vercel
2. Click "Settings" tab
3. Click "Environment Variables" in the sidebar
4. Add a new variable:
   - **Name:** `OPENROUTER_API_KEY`
   - **Value:** Your OpenRouter API key (starts with `sk-or-v1-...`)
   - **Environment:** Select all (Production, Preview, Development)
5. Click "Save"

### Step 4: Redeploy

1. Go to the "Deployments" tab
2. Click the three dots on the latest deployment
3. Click "Redeploy"

Your site should now be live! Vercel will give you a URL like `https://your-project.vercel.app`

## How It Works

### Architecture

```
┌─────────────┐
│   Browser   │  Next.js React app
│   (Client)  │  - Displays maze grid
└──────┬──────┘  - Animates paths
       │         - Manages UI state
       │
       ▼
┌─────────────┐
│  Next.js    │  API Route Handler
│  API Route  │  - Generates maze
└──────┬──────┘  - Calls OpenRouter
       │         - Validates solutions
       │
       ▼
┌─────────────┐
│  OpenRouter │  LLM API Gateway
│     API     │  - Routes to multiple
└─────────────┘    AI model providers
```

### Maze Generation

- Uses **recursive backtracker algorithm** (depth-first search)
- Creates perfect mazes (exactly one solution path)
- Always solvable from start (S) to exit (E)

### Path Validation

1. Extract path from model response (looks for `PATH: UDLR...`)
2. Simulate each move step by step
3. Check for:
   - **Wall collisions** - Did it try to move through `#`?
   - **Out of bounds** - Did it leave the grid?
   - **Reached exit** - Did it successfully reach `E`?
   - **Optimal solution** - Is the path length equal to shortest possible?

### Scoring

- ✅ **Reached Exit** - Model successfully solved the maze
- 🎯 **Optimal** - Model found the shortest possible path
- ❌ **Hit Wall** - Model tried to move through a wall
- ❌ **Out of Bounds** - Model moved outside the grid
- ⚠️ **Incomplete** - Path ended before reaching exit
- ⚠️ **Invalid Format** - Response didn't match expected format

## Project Structure

```
ai-maze-benchmark/
├── app/
│   ├── api/
│   │   └── run-benchmark/
│   │       └── route.ts          # API endpoint for running benchmarks
│   ├── layout.tsx                # Root layout with metadata
│   ├── page.tsx                  # Main UI page
│   └── globals.css               # Global styles
├── components/
│   ├── MazeGrid.tsx              # Renders maze visualization
│   └── ModelRunCard.tsx          # Card for each model's result
├── config/
│   └── models.ts                 # Model list and maze config
├── lib/
│   ├── maze.ts                   # Maze generation & validation logic
│   ├── openrouter.ts             # OpenRouter API client
│   └── types.ts                  # TypeScript type definitions
├── .env.local                    # Your API key (DO NOT COMMIT)
├── .gitignore                    # Git ignore rules
├── package.json                  # Dependencies and scripts
├── tsconfig.json                 # TypeScript configuration
├── tailwind.config.ts            # Tailwind CSS configuration
└── README.md                     # This file
```

## Available Scripts

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Build for production
npm run start    # Start production server (run build first)
npm run lint     # Run ESLint to check code quality
```

## Troubleshooting

### "OPENROUTER_API_KEY environment variable is not set"

Make sure you created `.env.local` with your key. Restart the dev server after adding it.

### Models returning errors

- Check that your OpenRouter API key is valid and has credits
- Some models may be temporarily unavailable
- Check the browser console for detailed error messages

### Maze not displaying

- Make sure JavaScript is enabled in your browser
- Check browser console for errors
- Try refreshing the page

### Build errors

```bash
# Clear Next.js cache and reinstall
rm -rf .next node_modules
npm install
npm run dev
```

## Cost Considerations

- OpenRouter charges per API call based on the model used
- Each benchmark run calls **all configured models once**
- Free tier models are available (check OpenRouter docs)
- Monitor your usage at [https://openrouter.ai/activity](https://openrouter.ai/activity)

**Tip:** Start with fewer models or use free/cheaper models for testing.

## Customization Ideas

- Add more models from OpenRouter's catalog
- Implement difficulty levels (maze size variations)
- Track and display historical performance stats
- Add a leaderboard showing success rates
- Support for custom maze uploads
- Add sound effects for successful/failed runs
- Implement maze sharing via URL parameters

## Contributing

Contributions are welcome! Feel free to:

- Report bugs via GitHub Issues
- Suggest new features
- Submit pull requests with improvements
- Share your deployed version

## License

MIT License - feel free to use this for learning, projects, or commercial purposes.

## Credits

- Inspired by [AI World Clocks](https://clocks.brianmoore.com) by Brian Moore
- Built with [Next.js](https://nextjs.org)
- Powered by [OpenRouter](https://openrouter.ai)
- Styled with [Tailwind CSS](https://tailwindcss.com)

## Support

- **Documentation:** [Next.js Docs](https://nextjs.org/docs)
- **OpenRouter Help:** [OpenRouter Docs](https://openrouter.ai/docs)
- **Issues:** [GitHub Issues](https://github.com/YOUR-USERNAME/ai-maze-benchmark/issues)

---

Built with curiosity and a love for AI benchmarks. Happy maze solving! 🎯
