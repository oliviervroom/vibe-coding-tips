export const config = {
    runtime: 'edge', // Edge functions are fast and lightweight
};

export default async function handler(req) {
    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
            status: 405,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const body = await req.json();
        const { description } = body;

        if (!description) {
            return new Response(JSON.stringify({ error: 'Description is required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: "You are an expert at creating Mermaid.js diagrams. Convert the user's workflow description into a valid Mermaid.js graph TD diagram. Return ONLY the mermaid code block (starting with graph TD), without markdown formatting like ```mermaid or ```. Do not include any explanations."
                    },
                    {
                        role: 'user',
                        content: description
                    }
                ]
            })
        });

        if (!openaiResponse.ok) {
            throw new Error(`OpenAI responded with status ${openaiResponse.status}`);
        }

        const data = await openaiResponse.json();
        let mermaidCode = data.choices[0].message.content.trim();

        if (mermaidCode.startsWith('```mermaid')) {
            mermaidCode = mermaidCode.replace(/^```mermaid\n/, '').replace(/\n```$/, '');
        } else if (mermaidCode.startsWith('```')) {
            mermaidCode = mermaidCode.replace(/^```\n/, '').replace(/\n```$/, '');
        }

        return new Response(JSON.stringify({ diagram: mermaidCode }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });

    } catch (error) {
        console.error('API Error:', error);
        return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}
