import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://qxtobxemgnipgbnekipr.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

const workflowTip = {
    title: "Olivier's Full Epics to Kanban Execution Flow",
    description: "I start my day by conceptualizing a feature with my agent, framing it as an Epic and user stories. An agent team executes these stories tracked via the BridgeMind MCP Kanban board. I review all PRs, and upon push, the system analyzes the kanban history and code diffs to auto-generate a changelog.",
    category: "workflow",
    upvotes: 215,
    diagram_markdown: `graph TD
    classDef manual fill:#f1f5f9,stroke:#94a3b8,color:#334155;
    classDef agent fill:#eff6ff,stroke:#3b82f6,color:#1e3a8a;
    classDef tools fill:#fdf4ff,stroke:#c084fc,color:#701a75;
    classDef decision fill:#fef3c7,stroke:#f59e0b,color:#92400e;

    A[Start Day: Identify Feature]:::manual --> B[Chat with Agent: Co-create PRD]:::agent
    B --> C[Frame as Epic/User Story<br/>Focus: Value & 'Why']:::manual
    C --> D[Subdivide into User Stories]:::agent
    D --> |Push to| E[(BridgeMind Kanban<br/>via MCP Server)]:::tools
    E -.->|To Do| F[Agent Team Assigned]:::agent
    F --> |Move to In Progress| G[Agent Team Creates Features]:::agent
    G --> |Move to Review| H{Human Review}:::decision
    H -->|Did Not Pass| F
    H -->|Passed| I[Move to Complete]:::manual
    I --> J[Git Push]:::manual
    J --> K[Agent Analyzes Kanban + Diffs]:::agent
    K --> L[Auto-Generate & Update Changelog]:::tools`
};

async function seedUserWorkflow() {
    console.log("Pushing Olivier's workflow logic to Supabase...");
    const { error } = await supabase.from('tips').insert([workflowTip]);
    if (error) {
        console.error('Error inserting workflow:', error.message);
    } else {
        console.log("Successfully inserted Olivier's Workflow with Diagram!");
    }
}

seedUserWorkflow();
