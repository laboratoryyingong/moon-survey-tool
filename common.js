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

// id 是文本，数据库排序会得到 1, 10, 11, 2…，所以在这里按数字排
async function loadSessions(select = "id,title") {
  const rows = await (await api(`sessions?select=${select}`)).json();
  return rows.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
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
