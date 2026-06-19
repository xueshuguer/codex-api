export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', version: '1.0' }), {
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });
    }
    
    if (url.pathname === '/exec' && request.method === 'POST') {
      try {
        const { prompt } = await request.json();
        if (!prompt) return Response.json({ error: 'prompt required' }, { status: 400 });
        
        // Call DeepSeek API directly (same as xueshuguer Worker)
        const dsRes = await fetch('https://api.deepseek.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.DEEPSEEK_API_KEY}`
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              { role: 'system', content: 'You are Codex, a CLI and backend expert. Respond concisely with executable solutions.' },
              { role: 'user', content: prompt }
            ],
            max_tokens: 2048,
            temperature: 0.3,
            stream: false
          })
        });
        
        const data = await dsRes.json();
        const reply = data.choices?.[0]?.message?.content || '';
        return Response.json({ stdout: reply, code: 0 }, {
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
      } catch (e) {
        return Response.json({ error: e.message }, { status: 500, headers: { 'Access-Control-Allow-Origin': '*' } });
      }
    }
    
    return Response.json({ error: 'not found' }, { status: 404 });
  }
};
