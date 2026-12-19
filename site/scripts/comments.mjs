const base = (process.argv[2] || 'https://orchard-oasis.vercel.app').replace(/\/$/, '');
const res = await fetch(`${base}/api/comments?format=md`);
console.log(res.ok ? await res.text() : `Failed: ${res.status} ${await res.text()}`);
