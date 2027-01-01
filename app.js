// app.js - the heart of the bot

// require the discord.js stuff
const { Client, Events, GatewayIntentBits, ActivityType, MessageFlags, PermissionsBitField, ChannelSelectMenuBuilder, ChannelType, ActionRowBuilder, RoleSelectMenuBuilder, TextDisplayBuilder, SelectMenuOptionBuilder, ButtonBuilder, ButtonStyle, Constants } = require('discord.js');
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
	
	function row (...components) {
		return new ActionRowBuilder().addComponents(...components);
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
		
		// Step 1: select reminders channel
		const reminderChannelMenu = new ChannelSelectMenuBuilder()
			.setCustomId("setup_reminder_channel")
			.setPlaceholder("Step 1: Choose a channel to send reminders to")
			.setChannelTypes(ChannelType.GuildText);
		const newChannelOption = new ButtonBuilder()
			.setCustomId("setup_reminder_channel_btn")
			.setStyle(ButtonStyle.Secondary)
			.setLabel("Create new channel ✨");
		// Step 2: select ping role
		const roleMenu = new RoleSelectMenuBuilder()
			.setCustomId("setup_study_role")
			.setPlaceholder("Step 2: Select a study role");
		const newRoleOption = new ButtonBuilder({
			"customId": "setup_study_role_btn",
			"style": ButtonStyle.Secondary,
			"label": "Create new role ✨",
		});
		
		const setupComponents = [];
		
		// add step 1 components
		setupComponents.push(textCmpt("**Server Setup:** Choose where reminders for upcoming study sessions should go."));
		setupComponents.push(row(reminderChannelMenu));
		if (interaction.appPermissions.has(PermissionsBitField.Flags.ManageChannels)) {
			// only show "new channel" option if bot has permission to create new channels
			setupComponents.push(row(newChannelOption));
		}
		
		const response = await interaction.reply({
			"flags": [MessageFlags.Ephemeral, MessageFlags.IsComponentsV2],
			"components": setupComponents,
			"withResponse": true,
		});
		
		const collector = response.resource.message.createMessageComponentCollector({
			"filter": i => i.user.id === interaction.user.id,
			"time": 1000 * 60 * 5, // 5 minutes
		});
		
		let setupStep = 1;
		
		collector.on("collect", async i => {
			if (i.customId.startsWith("setup_reminder_channel")) {
				if (i.customId === "setup_reminder_channel_btn") {
					try {
						const newChannel = await interaction.guild.channels.create({
							"name": "study-reminders",
							"type": ChannelType.GuildText,
							"reason": "/setup: Requested new channel",
						});
						reminderChannelMenu.setDefaultChannels(newChannel.id);
						setupData.remindersChannelId = newChannel.id;
					} catch (e) {
						// lack of permissions, probably
						return i.reply({
							"content": "The bot doesn't have the necessary permissions to create channels. Please create a new channel yourself.",
							"flags": MessageFlags.Ephemeral,
						});
					}
				} else {
					reminderChannelMenu.setDefaultChannels(i.values[0]);
					setupData.remindersChannelId = i.values[0];
				}
				
				if (setupStep > 1) { // if coming back from a further step (past step 1)
					return await i.update({
						"components": setupComponents,
					});
				}
				setupStep = Math.max(2, setupStep); // do not downgrade step
				
				// add next step
				setupComponents.push(textCmpt("**Server Setup (2/2):** Pick a role to ping when it's study time - which role is for your studiers?"));
				setupComponents.push(row(roleMenu));
				if (interaction.appPermissions.has(PermissionsBitField.Flags.ManageRoles)) {
					// only show "new role" option if bot has permission to create new roles
					setupComponents.push(row(newRoleOption));
				}
				return await i.update({
					"components": setupComponents,
				});
			} 
			else if (i.customId.startsWith("setup_study_role")) {
				if (i.customId === "setup_study_role_btn") {
					try {
						const newRole = await interaction.guild.roles.create({
							"reason": "/setup: Requested new role",
							"name": "Study Sessions Ping",
							"hoist": false,
							"position": 1,
							"permissions": new PermissionsBitField(), // no permissions
							"mentionable": true,
						});
						roleMenu.setDefaultRoles(newRole.id);
						setupData.studyRoleId = newRole.id;
					} catch (e) {
						// lack of permissions, probably
						console.log(e);
						return i.reply({
							"content": "The bot doesn't have the necessary permissions to create roles. Please create a new role yourself.",
							"flags": MessageFlags.Ephemeral,
						});
					}
				} else {
					roleMenu.setDefaultRoles(i.values[0]);
					setupData.studyRoleId = i.values[0];
				}
				
				if (setupStep > 2) { // if coming back from a further step (past step 2)
					return await i.update({
						"components": setupComponents,
					});
				}
				setupStep = Math.max(3, setupStep); // do not downgrade step
				
				// end of sequence, show finish
				await i.update({
					"components": [textCmpt(`Setup complete!\n* Reminders channel: <#${setupData.remindersChannelId}>\n* Role: <@&${setupData.studyRoleId}>`)],
				});
				collector.stop();
				return;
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
