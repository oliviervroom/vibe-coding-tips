import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://qxtobxemgnipgbnekipr.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF4dG9ieGVtZ25pcGdibmVraXByIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMyNjU4MTYsImV4cCI6MjA4ODg0MTgxNn0.tDNnrG1uih7VmxqdcbFgOUaj615YXnQW-pbnt6lgFgo';

const supabase = createClient(supabaseUrl, supabaseKey);

const initialTips = [
    {
        title: "Always Start with a PRD",
        description: "Before writing any code, write a comprehensive Product Requirements Document (PRD). Define your goals, edge cases, and user flow. AI models perform significantly better when given a complete roadmap rather than piecemeal instructions.",
        category: "workflow",
        upvotes: 245
    },
    {
        title: "Define your Agents in agents.md",
        description: "Create a dedicated `agents.md` file in the root of your project. Define the persona, the expected architectural patterns (e.g., Use composition over inheritance, use standard CSS), and strict constraints so every agent knows the rules of engagement.",
        category: "agents-md",
        upvotes: 189
    },
    {
        title: "Modular Skill Passing",
        description: "Treat skills as reusable scripts. When asking an agent to perform a complex task, point it to a specific `skills/` folder so it can load the context on how to perform a specialized action (like setting up a database schema securely).",
        category: "skills",
        upvotes: 156
    },
    {
        title: "Swarm Approach: Splitting Tasks",
        description: "Don't ask one agent to build the full app. Have one agent draft the UI components, while a second agent writes the unit tests, and a third handles the backend integration. Parallel teams are key to deep, verified code generation.",
        category: "parallel-agents",
        upvotes: 132
    },
    {
        title: "Context Anchoring in Prompts",
        description: "Always anchor your prompts. Instead of 'Fix the styling on the header', say 'In src/Header.jsx, using the variables defined in index.css, align the logo to the center without breaking the mobile nav state.'",
        category: "prompting",
        upvotes: 110
    },
    {
        title: "Pick the Right Model for the Job",
        description: "Use fast, lightweight models (like Gemini Pro) for simple refactoring or styling, and switch to heavy reasoners (like advanced reasoning models) for complex architecture planning, bug hunting, or security auditing.",
        category: "model-selection",
        upvotes: 95
    }
];

async function seed() {
    console.log('Seeding initial data to Supabase...');
    for (const tip of initialTips) {
        const { error } = await supabase.from('tips').insert([tip]);
        if (error) {
            console.error('Error inserting:', tip.title, error.message);
        } else {
            console.log('Inserted:', tip.title);
        }
    }
    console.log('Done!');
}

seed();
