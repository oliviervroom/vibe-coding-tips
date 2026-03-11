import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://qxtobxemgnipgbnekipr.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF4dG9ieGVtZ25pcGdibmVraXByIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMyNjU4MTYsImV4cCI6MjA4ODg0MTgxNn0.tDNnrG1uih7VmxqdcbFgOUaj615YXnQW-pbnt6lgFgo';

const supabase = createClient(supabaseUrl, supabaseKey);

const newTips = [
    {
        title: "Leverage MCP (Model Context Protocol)",
        description: "Instead of hardcoding APIs into your agents, use the Model Context Protocol (MCP) as a 'USB-C for AI'. Build standard MCP servers so your agents can discover tools, view logs, or query databases on the fly without brittle integrations.",
        category: "skills",
        upvotes: 88
    },
    {
        title: "Aggressive Context Budgeting",
        description: "AI context windows fill fast. Use `.cursorignore` to block out huge compiled files. Rather than asking an agent to scan an entire directory, use explicit tags pointing exactly to the 2 or 3 files required for the task to avoid hallucination.",
        category: "prompting",
        upvotes: 112
    },
    {
        title: "Use a PLAN.md File",
        description: "Before generating a giant PR, ask the agent to write its architectural approach to a `PLAN.md` file. Review the markdown file. If it looks correct, tell the agent 'Proceed with step 1 of PLAN.md'. This prevents massive, irreversible codebase rewrites.",
        category: "workflow",
        upvotes: 175
    },
    {
        title: "Progressive Disclosure in agents.md",
        description: "Don't overwhelm the agent. Instead of writing 500 lines of rules in your root `agents.md`, write 50 lines that link to `/docs/db-rules.md` and `/docs/ui-rules.md`. The agent can follow the references when needed, saving context tokens.",
        category: "agents-md",
        upvotes: 140
    }
];

async function seedNew() {
    console.log('Seeding newly researched data to Supabase...');
    for (const tip of newTips) {
        const { error } = await supabase.from('tips').insert([tip]);
        if (error) {
            console.error('Error inserting:', tip.title, error.message);
        } else {
            console.log('Inserted:', tip.title);
        }
    }
    console.log('Done padding the database!');
}

seedNew();
