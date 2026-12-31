function privateScore(entry) {
  if (!entry || typeof entry !== "object") return -1;
  return String(entry.privateNotes || "").length +
    (Array.isArray(entry.excerpts) ? entry.excerpts.join("").length : 0) +
    (Number(entry.rating) || 0) * 10 + (Number(entry.progress) || 0);
}

export function mergeWriting(current, incoming) {
  const map = new Map((Array.isArray(current) ? current : [])
    .filter(row => row && row.id).map(row => [String(row.id), row]));
  for (const row of Array.isArray(incoming) ? incoming : []) {
    if (!row || !row.id) continue;
    const existing = map.get(String(row.id));
    if (!existing || (Number(row.updatedAt) || 0) >= (Number(existing.updatedAt) || 0)) {
      map.set(String(row.id), row);
    }
  }
  return [...map.values()].sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));
}

export function mergeEntries(current, incoming) {
  const map = new Map((Array.isArray(current) ? current : [])
    .filter(row => row && row.id).map(row => [String(row.id), row]));
  for (const row of Array.isArray(incoming) ? incoming : []) {
    if (!row || !row.id) continue;
    const existing = map.get(String(row.id));
    if (!existing || privateScore(row) >= privateScore(existing)) map.set(String(row.id), row);
  }
  return [...map.values()];
}

export function mergePlanning(current, incoming) {
  const left = current && typeof current === "object" ? current : {};
  const right = incoming && typeof incoming === "object" ? incoming : {};
  const collections = new Map((Array.isArray(left.collections) ? left.collections : [])
    .filter(row => row && row.id).map(row => [String(row.id), row]));
  for (const row of Array.isArray(right.collections) ? right.collections : []) {
    if (!row || !row.id) continue;
    const existing = collections.get(String(row.id));
    collections.set(String(row.id), existing ? {
      ...existing,
      ...row,
      entryIds: [...new Set([...(existing.entryIds || []), ...(row.entryIds || [])])]
    } : row);
  }
  return {
    favorites: [...new Set([...(left.favorites || []), ...(right.favorites || [])])],
    collections: [...collections.values()],
    reviews: { ...(left.reviews || {}), ...(right.reviews || {}) }
  };
}

export function isDiaryRecord(row) {
  if (!row || typeof row !== "object") return false;
  if (row.kind === "diary") return true;
  if (row.kind === "article") return false;
  const tags = Array.isArray(row.tags) ? row.tags : [];
  return row.category === "随记" || tags.includes("日记");
}

export function sealDiary(row) {
  if (!isDiaryRecord(row)) return row;
  return {
    ...row,
    kind: "diary",
    visibility: "private",
    status: "draft",
    publishedAt: null,
    publicUrl: ""
  };
}

export function publicWriting(records) {
  return (Array.isArray(records) ? records : [])
    .filter(row => row && !isDiaryRecord(row) && row.visibility === "public" && String(row.title || "").trim() && String(row.body || "").trim())
    .map(row => ({
      id: row.publicId || ("post-" + row.id),
      title: row.title,
      summary: String(row.body || "").replace(/\s+/g, " ").trim().slice(0, 140),
      category: row.category === "随记" ? "文化与历史" : (row.category || "文化与历史"),
      tags: Array.isArray(row.tags) ? row.tags : [],
      source: "Xavier Lin",
      published: true,
      featured: false,
      capturedAt: new Date(row.publishedAt || row.updatedAt || Date.now()).toISOString(),
      publishedAt: new Date(row.publishedAt || row.updatedAt || Date.now()).toISOString(),
      bodyMarkdown: row.body,
      url: ""
    }));
}
