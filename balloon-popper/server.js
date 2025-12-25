Bun.serve({
    port: 3000,
    fetch(req) {
        const url = new URL(req.url);
        let path = url.pathname;
        if (path === "/") path = "/index.html";
        return new Response(Bun.file("." + path));
    },
});

console.log("Listening on http://localhost:3000");
