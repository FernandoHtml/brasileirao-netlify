export async function handler(event) {
  try {
    const endpoint = event.queryStringParameters?.endpoint || "";
    const status = event.queryStringParameters?.status || "";
    if (!endpoint) return { statusCode: 400, body: "Missing endpoint" };

    const API_BASE = "https://api.football-data.org/v4/competitions/BSA";
    const token = process.env.FOOTBALL_TOKEN;

    if (!token) {
      return { statusCode: 500, body: "API token not set (FOOTBALL_TOKEN)" };
    }

    let url = `${API_BASE}/${endpoint}`;
    if (status) url += `?status=${encodeURIComponent(status)}`;

    const res = await fetch(url, {
      headers: { "X-Auth-Token": token }
    });

    const text = await res.text();
    return {
      statusCode: res.status,
      headers: { "Content-Type": res.headers.get("content-type") || "application/json" },
      body: text
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
