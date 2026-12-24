// app.js - the heart of the bot

// require the discord.js stuff
const { Client, Events, GatewayIntentBits, ActivityType } = require('discord.js');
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

// Log in to Discord with your client's token
client.login(token);
