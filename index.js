require("dotenv").config();
const spamTracker = new Map();

const MAX_MESSAGES = 5;
const TIME_WINDOW = 5000; // 5 seconds
const TIMEOUT_DURATION = 30 * 1000; // 30 seconds
const TIMEOUT_DURATION_WAGURI = 60 * 1000; // 60 seconds
const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  REST,
  Routes
} = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});
const badWords = ["واغوري", "واجوري", "waguri", "خرا"];
const blockedEmojis = ["🤢", "🤮"];
client.once("ready", () => {
    console.log(`Logged in as ${client.user.tag}`);
});
let JOLIE_MENTION_COUNTER = 0;
let WAGURI_MENTION_COUNTER = 0;
let EMOJI_COUNTER = 0;
client.on("messageCreate", async (message) => {
    // Ignore bots
    if (message.author.bot) return;

    const userId = message.author.id;
    const now = Date.now();

    let timestamps = spamTracker.get(userId) || [];

    timestamps = timestamps.filter(timestamp => now - timestamp < TIME_WINDOW); 

    timestamps.push(now);

    spamTracker.set(userId, timestamps);

    if (timestamps.length >= MAX_MESSAGES) {
        try {
            await message.delete();

            if (message.member) {
                await message.member.timeout(TIMEOUT_DURATION, "Spamming messages");
            }

            const warning = await message.channel.send(
                `${message.author}, you are sending messages too quickly. Please slow down.`
            );

            setTimeout(() => {
                warning.delete().catch(() => {});
            }, 2000);
        } catch (error) {
            console.error("Failed to delete message or timeout user:", error);
        }
    }
    if (message.author.id == process.env.TARGET_USER_ID2 || message.author.id == process.env.TARGET_USER_ID || message.author.id == process.env.TARGET_USER_ID3) {
        const contact = message.content.toLowerCase().trim();
        if (blockedEmojis.some(emoji => contact.includes(emoji))) {
            if (EMOJI_COUNTER >= 3) {
                await message.delete();
                await message.member.timeout(TIMEOUT_DURATION, "Used blocked emojis");
                EMOJI_COUNTER = 0; // Reset the counter after deleting the message
                console.log(EMOJI_COUNTER);
                setTimeout(() => {
                    message.channel.send(
                        `${message.author}, you have been timed out for using blocked emojis.`
                    );
                }, 2000);
            } else {
                await message.delete();
                console.log(EMOJI_COUNTER);
                EMOJI_COUNTER++;
                return;
            }
        }
        for (const word of badWords) {
            const normalizedWord = contact.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
            // console.log(normalizedWord);
            if (badWords.some(badWord => normalizedWord.includes(badWord))) {
                try {
                    if (WAGURI_MENTION_COUNTER >= 3) {
                        if (message.member) {
                            await message.member.timeout(TIMEOUT_DURATION_WAGURI, "Exceeded Peak mention limit");
                            WAGURI_MENTION_COUNTER = 0; // Reset the counter after deleting the message
                        }
                    }
                    await message.delete();
                    const warning = await message.channel.send(
                        `${message.author}, your message violates our rules.`
                    );
                    WAGURI_MENTION_COUNTER++;
                    setTimeout(() => {
                        warning.delete().catch(() => {});
                    }, 2000);
                } catch (error) {
                    console.error("Failed to delete message:", error);
                }
            }
        break;
    }
    }
    if (message.author.id === process.env.MALAK) {
        await message.react("🍅")
    }
    // Only target the specific person
    if (message.author.id !== process.env.TARGET_USER_ID) return;
    // Check if the message mentions a user or role
    
    if (message.mentions.users.size > 0 || message.mentions.roles.size > 0) {
        if (message.reference) {
            return; // Ignore replies
        }
        try {
            if (JOLIE_MENTION_COUNTER >= 3) {
                await message.delete();
                const warning = await message.channel.send(
                    `${message.author}, you have exceeded the mention limit. Please refrain from mentioning users or roles.`
                );
                if (message.member) {
                    await message.member.timeout(60000, "Exceeded mention limit");
                }
                setTimeout(() => {
                warning.delete().catch(() => {});
                }, 1000);
                JOLIE_MENTION_COUNTER = 0; // Reset the counter after deleting the message
            } else {
                JOLIE_MENTION_COUNTER++;
                if (JOLIE_MENTION_COUNTER > 1) {
                    const warning = await message.channel.send(
                        `${message.author}, please avoid mentioning users or roles. You have ${3 - JOLIE_MENTION_COUNTER} mentions left before your messages are deleted.`
                    );
                    setTimeout(() => {
                    warning.delete().catch(() => {});
                    }, 2000);
                } else {
                    return;
                }
            }
        } catch (error) {
            console.error("Failed to delete message:", error);
        }
    }
});
const compliments = [
  "Lily, you’re genuinely such a kind and wonderful person. ❤️",
  "You somehow manage to make every conversation more fun.",
  "You have such a great sense of humor. 😂",
  "You’re honestly one of the easiest people to talk to.",
  "Your personality is genuinely so lovable.",
  "You always know how to make people feel comfortable.",
  "You’re way more awesome than you probably realize.",
  "Talking to you is always a good time.",
  "You have such a warm and positive energy.",
  "Honestly, Lily, you’re just an amazing friend to have. 🫶",
  "Lily is genuinely one of the sweetest people ever.",
  "Lily’s presence alone makes everything better.",
  "Lily has such a beautiful and comforting personality.",
  "Lily is effortlessly adorable.",
  "Lily is honestly impossible not to appreciate.",
  "Lily has the kindest heart.",
  "Lily somehow makes every conversation more enjoyable.",
  "Lily is an absolute ray of sunshine.",
  "Lily deserves all the love and appreciation in the world.",
  "Lily’s energy is unmatched.",
  "Lily is seriously such a wonderful person.",
  "Lily has a way of making people feel special.",
  "Lily is beautiful inside and out.",
  "Lily is simply amazing, no explanation needed.",
  "Lily is the type of person you’re genuinely lucky to know."
];

const command = new SlashCommandBuilder()
  .setName("compliment")
  .setDescription("Give Lily a random compliment");

// When someone uses /compliment
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "compliment") {
    const randomCompliment =
      compliments[Math.floor(Math.random() * compliments.length)];

    await interaction.reply(`<@${process.env.LilyID}> ${randomCompliment}`);
  }
});


const rest = new REST({ version: "10" }).setToken(process.env.BOT_TOKEN);

async function registerCommands() {
    try {
        console.log("Registering /compliment...");

        await rest.put(
            Routes.applicationGuildCommands(
                process.env.CLIENT_ID,
                process.env.GUILD_ID
            ),
            {
                body: [command.toJSON()]
            }
        );

        console.log("/compliment registered!");
    } catch (error) {
        console.error(error);
    }
}

registerCommands();

client.login(process.env.BOT_TOKEN);