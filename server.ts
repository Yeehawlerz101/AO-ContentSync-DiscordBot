import { Hono } from "npm:hono";
import { serveStatic } from "npm:hono/deno";
import { ParentToChildMessage, ChildToParentMessage } from "./types.ts";

const app = new Hono();

// 1. Boot up the Discord Bot as a isolated Child Process
const command = new Deno.Command(Deno.execPath(), {
    args: ["run", "--allow-net", "bot.ts"],
    stdin: "piped",
    stdout: "piped",
});

const child = command.spawn();
const writer = child.stdin.getWriter();
const encoder = new TextEncoder();

// Typesafe helper to send actions down to the bot
async function sendToBot(message: ParentToChildMessage) {
    await writer.write(encoder.encode(JSON.stringify(message) + "\n"));
}

// 2. Read logs and data flowing UP from the Discord Bot
(async () => {
    const lines = child.stdout
        .pipeThrough(new TextDecoderStream())
        .pipeThrough(new TransformStream({
            transform(chunk, controller) {
                const parts = chunk.split("\n");
                for (const part of parts) if (part.trim()) controller.enqueue(part);
            }
        }));

    for await (const line of lines) {
        try {
            const data: ChildToParentMessage = JSON.parse(line);
            if (data.type === "BOT_READY") {
                console.log(`\x1b[32m[Hono Web Dashboard] Verified Bot is Online: ${data.username}\x1b[0m`);
            }
        } catch {
            console.log(`[Bot Log]: ${line}`);
        }
    }
})();

// 3. Serve your compiled static Astro site
app.use("/*", serveStatic({ root: "./web-panel/dist" }));

// 4. API Endpoints for your Web UI to interact with the bot
app.post("/api/announce", async (c) => {
    // Trigger a typesafe command down to the child process
    await sendToBot({
        type: "SEND_ANNOUNCEMENT",
        channelId: "123456789",
        content: "Dispatched from Astro Dashboard!",
    });
    return c.json({ success: true });
});

console.log("🚀 Server running on http://localhost:8000");
Deno.serve({ port: 8000 }, app.fetch);