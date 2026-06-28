import { ParentToChildMessage, ChildToParentMessage } from "./types.ts";

function sendToParent(message: ChildToParentMessage) {
    // Printing to console.log sends it up the stdout stream to Hono
    console.log(JSON.stringify(message));
}

// Simulate bot logging in successfully
setTimeout(() => {
    sendToParent({
        type: "BOT_READY",
        username: "TypesafeBot#0001",
        guildCount: 12,
    });
}, 1000);

// Watch for incoming typed instructions from the Hono Web Panel
const decoder = new TextDecoder();
for await (const chunk of Deno.stdin.readable) {
    const text = decoder.decode(chunk);
    const lines = text.split("\n");

    for (const line of lines) {
        if (!line.trim()) continue;
        try {
            const message: ParentToChildMessage = JSON.parse(line);

            switch (message.type) {
                case "SEND_ANNOUNCEMENT":
                    console.error(`[Bot Action] Announcing to channel ${message.channelId}: ${message.content}`);
                    break;
                case "UPDATE_STATUS":
                    console.error(`[Bot Action] Updating status to: ${message.status}`);
                    break;
            }
        } catch {
            sendToParent({ type: "ERROR", message: "Failed to parse IPC payload" });
        }
    }
}