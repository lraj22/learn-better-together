// app.js - the heart of the bot

// require the discord.js stuff
const { Client, Events, GatewayIntentBits, ActivityType, MessageFlags } = require('discord.js');
// bot token - do not log, share, or send!
const token = process.env.DISCORD_BOT_TOKEN;

// Create a new client instance
const client = new Client({
	"intents": [
		// GatewayIntentBits.Guilds,
		// GatewayIntentBits.GuildMembers,
		// GatewayIntentBits.GuildMessages,
		// GatewayIntentBits.MessageContent,
	],
	"presence": {
		"activities": [{
			"type": ActivityType.Competing,
			"name": "Active Studying 🧠",
		}],
		"status": "online",
	},
});

client.once(Events.ClientReady, function (readyClient) {
	console.log(`✅ Ready! ${readyClient.user.tag} is online.`);
});

client.on(Events.InteractionCreate, async function (interaction) {
	if (!interaction.isChatInputCommand()) {
		console.log("Non-chat interaction:", interaction);
		return;
	}
	
	if (interaction.commandName === "ping") {
		return interaction.reply({
			"content": "Pong!",
			"flags": MessageFlags.Ephemeral,
		});
	}
});

// Log in to Discord with your client's token
client.login(token);
