const S = window.SURVEY;

const configured =
  !S.supabaseUrl.includes("YOUR-PROJECT") && !S.supabaseKey.includes("YOUR-");

// 当前页面对应的 session，来自网址里的 ?s=3
const sessionId = new URLSearchParams(location.search).get("s");

// 调用 Supabase REST API（PostgREST）
async function api(path, options = {}) {
  const res = await fetch(`${S.supabaseUrl.replace(/\/$/, "")}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: S.supabaseKey,
      Authorization: `Bearer ${S.supabaseKey}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text();
    let message = text;
    try {
      message = JSON.parse(text).message || text;
    } catch {}
    throw new Error(message || `HTTP ${res.status}`);
  }
  return res;
}

async function loadSessions() {
  return (await api("sessions?select=id,title&order=id.asc")).json();
}

// 找不到时返回 undefined
async function loadSession(id) {
  const rows = await (await api(`sessions?id=eq.${encodeURIComponent(id)}&select=*`)).json();
  return rows[0];
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
