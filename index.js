const {
  Client,
  GatewayIntentBits,
  SlashCommandBuilder,
  Routes
} = require("discord.js");

const { REST } = require("@discordjs/rest");

const TOKEN = "YOUR_BOT_TOKEN";
const CLIENT_ID = "YOUR_CLIENT_ID"; // from Discord Developer Portal

const SOURCE_CHANNEL_ID = "1499480967792824445";
const DEST_CHANNEL_ID = "1485029712869720134";

const CUSTOM_MESSAGE = "Attack launched on {ip} for {numero} seconds!";

// REGEX
const pattern = /\b(\d{2}\.\d{3}\.\d{3}\.\d{2}:\d{5})\s(1[01][0-9]|120|[1-9]?[0-9])\b/;

// CLIENT
const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

// SLASH COMMAND HANDLER
client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "attack") {
    const input = interaction.options.getString("input");

    const match = input.match(pattern);

    if (!match) {
      return interaction.reply({
        content: "❌ Invalid format. Example: 12.345.678.90:12345 60",
        ephemeral: true
      });
    }

    const ip = match[1];
    const numero = match[2];

    const attackMsg = CUSTOM_MESSAGE
      .replace("{ip}", ip)
      .replace("{numero}", numero);

    // reply in slash command
    await interaction.reply(attackMsg);

    // send original input to destination channel
    try {
      const destChannel = await client.channels.fetch(DEST_CHANNEL_ID);
      await destChannel.send(input);
    } catch (err) {
      console.log("Error:", err);
    }
  }
});

// REGISTER COMMAND
const commands = [
  new SlashCommandBuilder()
    .setName("attack")
    .setDescription("Send attack command")
    .addStringOption(option =>
      option
        .setName("input")
        .setDescription("IP and duration")
        .setRequired(true)
    )
].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(TOKEN);

(async () => {
  try {
    console.log("⏳ Registering slash command...");

    await rest.put(
  Routes.applicationCommands(CLIENT_ID),
  { body: commands }
);

    console.log("✅ Slash command registered!");
  } catch (error) {
    console.error(error);
  }
})();

client.login(TOKEN);