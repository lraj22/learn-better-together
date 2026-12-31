// app.js - the heart of the bot

// require the discord.js stuff
const { Client, Events, GatewayIntentBits, ActivityType, MessageFlags, PermissionsBitField } = require('discord.js');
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
	
	// testing
	if (interaction.commandName === "ping") {
		return interaction.reply({
			"content": "Pong!",
			"flags": MessageFlags.Ephemeral,
		});
	}
	
	// init command to set up a server
	if (interaction.commandName === "setup") {
		if (!interaction.memberPermissions.has(PermissionsBitField.Flags.Administrator)) {
			console.log("Underprivileged user attempted to set up server.");
			return interaction.reply({
				"content": "You don't have the sufficient permissions to run this command. You must be an Administrator (or server owner).",
				"flags": MessageFlags.Ephemeral,
			});
		}
		
		console.log("Feature is not yet ready for use.");
		return interaction.reply({
			"content": "This feature is still in development.",
			"flags": MessageFlags.Ephemeral,
		});
	}
});

// Log in to Discord with your client's token
client.login(token);
