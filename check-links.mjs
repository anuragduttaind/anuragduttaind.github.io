// Checks every link and asset in index.html. Usage: bun run check-links
const html = await Bun.file(new URL("./index.html", import.meta.url)).text();
const base = "https://anuragduttaind.github.io/";
const urls = [...new Set([...html.matchAll(/(?:href|src|content)="([^"]+)"/g)].map((m) => m[1]))]
  .filter((u) => !u.startsWith("mailto:") && !u.startsWith("#") && /^(https?:|[\w./-]+\.(pdf|jpg|png|svg|css|xml|txt)|style\.css\?)/.test(u))
  .map((u) => new URL(u, base).href);
let bad = 0;
await Promise.all(
  urls.map(async (u) => {
    try {
      let r = await fetch(u, { method: "HEAD", redirect: "follow" });
      if (r.status === 405 || r.status === 999) r = await fetch(u, { redirect: "follow" });
      const ok = r.ok || (u.includes("linkedin.com") && r.status === 999);
      if (!ok) bad++;
      console.log(`${ok ? "ok " : "BAD"} ${r.status} ${u}`);
    } catch (e) {
      bad++;
      console.log(`BAD ERR ${u} ${e.message}`);
    }
  }),
);
console.log(bad ? `\n${bad} broken link(s)` : `\nAll ${urls.length} links OK`);
process.exit(bad ? 1 : 0);
