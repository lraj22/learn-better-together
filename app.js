// app.js - the heart of the bot

// require the discord.js stuff
const { Client, Events, GatewayIntentBits, ActivityType, MessageFlags, PermissionsBitField, ChannelSelectMenuBuilder, ChannelType, ActionRowBuilder, RoleSelectMenuBuilder, TextDisplayBuilder, SelectMenuOptionBuilder } = require('discord.js');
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
	function ephReply (message) {
		return interaction.reply({
			"content": message,
			"flags": MessageFlags.Ephemeral,
		});
	}
	
	function textCmpt (text) {
		return new TextDisplayBuilder().setContent(text);
	}
	
	if (!interaction.isChatInputCommand()) {
		if(interaction.isAnySelectMenu() || interaction.isButton()) return; // no need to log these, they're expected
		console.log("Non-chat interaction:", interaction);
		return;
	}
	
	// testing
	if (interaction.commandName === "ping") {
		return ephReply("Pong!");
	}
	
	// init command to set up a server
	if (interaction.commandName === "setup") {
		if (!interaction.memberPermissions.has(PermissionsBitField.Flags.Administrator) && !interaction.memberPermissions.has(PermissionsBitField.Flags.ManageGuild)) {
			return ephReply("You don't have the sufficient permissions to run this command. You must be an Administrator (or server owner).");
		}
		
		const setupData = {
			"guildId": interaction.guildId,
		};
		
		const reminderChannelMenu = new ChannelSelectMenuBuilder()
			.setCustomId("setup_reminder_channel")
			.setPlaceholder("Step 1: Choose a channel to send reminders to")
			.setChannelTypes(ChannelType.GuildText);
		const row1 = new ActionRowBuilder().addComponents(reminderChannelMenu);
		
		const setupComponents = [];
		setupComponents.push(textCmpt("**Server Setup:** Choose where reminders for upcoming study sessions should go."));
		setupComponents.push(row1);
		
		const response = await interaction.reply({
			"flags": [MessageFlags.Ephemeral, MessageFlags.IsComponentsV2],
			"components": setupComponents,
			"withResponse": true,
		});
		
		const collector = response.resource.message.createMessageComponentCollector({
			"filter": i => i.user.id === interaction.user.id,
			"time": 1000 * 60 * 5, // 5 minutes
		});
		
		collector.on("collect", async i => {
			if (i.customId === "setup_reminder_channel") {
				reminderChannelMenu.setDefaultChannels(i.values[0])
				setupData.remindersChannelId = i.values[0];
				
				// Item 2: role select (will change to a recurring item)
				const roleMenu = new RoleSelectMenuBuilder()
					.setCustomId("setup_study_role")
					.setPlaceholder("Step 2: Select a study role");
				const row2 = new ActionRowBuilder().addComponents(roleMenu);
				
				setupComponents.push(textCmpt("**Server Setup (2/2):** Pick a role to ping when it's study time - which role is for your studiers?"));
				setupComponents.push(row2);
				
				await i.update({
					"components": setupComponents,
				});
			} 
			else if (i.customId === "setup_study_role") {
				setupData.studyRoleId = i.values[0];
				await i.update({
					"components": [textCmpt(`Setup complete!\n* Reminders channel: <#${setupData.remindersChannelId}>\n* Role: <@&${setupData.studyRoleId}>`)],
					"allowedMentions": [],
				});
				collector.stop();
			}
		});
		
		collector.on("end", (_, reason) => {
			if (reason === "time") {
				interaction.editReply({
					"components": [textCmpt("The `/setup` was canceled because it timed out. Please run `/setup` again.")],
				});
			}
		});
		
		// return ephReply("This feature is still in development.");
	}
});

// Log in to Discord with your client's token
client.login(token);
