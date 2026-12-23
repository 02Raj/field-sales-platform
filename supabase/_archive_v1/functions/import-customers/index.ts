// MVP-0 step 2. Accepts an uploaded Excel/CSV path in Storage, validates rows,
// detects duplicates (phone, name + 50 m), and inserts customers as `unverified`
// unless the file has trusted coordinates and the admin ticks "coordinates are verified".
Deno.serve(() => new Response("not implemented", { status: 501 }));
