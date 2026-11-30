const S = window.SURVEY;

const configured =
  !S.supabaseUrl.includes("YOUR-PROJECT") && !S.supabaseKey.includes("YOUR-");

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
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res;
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
