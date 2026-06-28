export type ParentToChildMessage =
    | { type: "SEND_ANNOUNCEMENT"; channelId: string; content: string }
    | { type: "UPDATE_STATUS"; status: "online" | "idle" | "dnd" };

export type ChildToParentMessage =
    | { type: "BOT_READY"; username: string; guildCount: number }
    | { type: "COMMAND_EXECUTED"; commandName: string; userId: string }
    | { type: "ERROR"; message: string };