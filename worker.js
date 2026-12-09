const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (request.method !== "POST") return new Response("Sadece POST", { status: 405, headers: CORS });

    const { metin } = await request.json();
    // Burada yapay zeka API'sini çağır (anahtar env.API_KEY içinde dursun)
    const cevap = "AQ.Ab8RN6L5Q6pW9iQfSNebcZka10StYSh3WQf3o32mwAIW7yOguQ"; 

    return new Response(JSON.stringify({ cevap }), {
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  },
};
