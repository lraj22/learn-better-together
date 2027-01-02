// app.js - the heart of the bot

// require the discord.js stuff
const discord = require("discord.js");
const { Client, Events, GatewayIntentBits, ActivityType, PermissionsBitField, ChannelType } = discord;
const components = require("./components");
const { row, textCmpt } = require("./helper");
const perms = discord.PermissionsBitField.Flags;
const flags = discord.MessageFlags;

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
	function ephReply (message, i) {
		return (i || interaction).reply({
			"content": message,
			"flags": flags.Ephemeral,
		});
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
		if (!interaction.memberPermissions.has(perms.ManageGuild, true)) {
			return ephReply("You don't have the sufficient permissions to run this command. You must be server admin/owner, or have Manage Server permissions.");
		}
		
		const setupData = {
			"guildId": interaction.guildId,
		};
		
		const setupComponents = [components.startText()];
		
		// define re-referenced components here for later use
		const channelMenu = components.channelMenu();
		const roleMenu = components.roleMenu();
		
		const collector = (await interaction.reply({
			"flags": [flags.Ephemeral, flags.IsComponentsV2],
			"components": [...setupComponents, components.startBtn()],
		})).createMessageComponentCollector({
			"filter": i => i.user.id === interaction.user.id,
			"time": 1000 * 60 * 5, // 5 minutes
		});
		
		let setupStep = 1;
		
		collector.on("collect", async i => {
			if (i.customId.startsWith("setup_start")) {
				setupComponents[0] = components.endText();
				setupComponents.push(components.endBtn());
				setupComponents.push(components.newline());
				
				// add step 1 components
				setupComponents.push(components.channelText());
				setupComponents.push(row(channelMenu));
				if (interaction.appPermissions.has(perms.ManageChannels)) {
					// only show "new channel" option if bot has permission to create new channels
					setupComponents.push(components.newChannelButton());
				}
				return await i.update({
					"components": setupComponents,
				});
			} else if (i.customId.startsWith("setup_reminder_channel")) {
				if (i.customId === "setup_reminder_channel_btn") {
					try {
						const newChannel = await interaction.guild.channels.create({
							"name": "study-reminders",
							"type": ChannelType.GuildText,
							"reason": "/setup: Requested new channel",
						});
						channelMenu.setDefaultChannels(newChannel.id);
						setupData.remindersChannelId = newChannel.id;
					} catch (e) {
						// lack of permissions, probably
						return ephReply("The bot doesn't have the necessary permissions to create channels. Please create a new channel yourself.", i);
					}
				} else {
					channelMenu.setDefaultChannels(i.values[0]);
					setupData.remindersChannelId = i.values[0];
				}
				
				if (setupStep > 1) { // if coming back from a further step (past step 1)
					return await i.update({
						"components": setupComponents,
					});
				}
				setupStep = Math.max(2, setupStep); // do not downgrade step
				
				// add next step
				setupComponents.push(components.roleText());
				setupComponents.push(row(roleMenu));
				if (interaction.appPermissions.has(perms.ManageRoles)) {
					// only show "new role" option if bot has permission to create new roles
					setupComponents.push(components.newRoleButton());
				}
				return await i.update({
					"components": setupComponents,
				});
			} else if (i.customId.startsWith("setup_study_role")) {
				if (i.customId === "setup_study_role_btn") {
					try {
						const newRole = await interaction.guild.roles.create({
							"reason": "/setup: Requested new role",
							"name": "Study Sessions Ping",
							"hoist": false,
							"position": 1,
							"permissions": new PermissionsBitField(), // no permissions (empty bitfield)
							"mentionable": true,
						});
						roleMenu.setDefaultRoles(newRole.id);
						setupData.studyRoleId = newRole.id;
					} catch (e) {
						// lack of permissions, probably
						console.log(e);
						return ephReply("The bot doesn't have the necessary permissions to create roles. Please create a new role yourself.", i);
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
				collector.stop();
				return await i.update({
					"components": [textCmpt(`Setup complete!\n* Reminders channel: <#${setupData.remindersChannelId}>\n* Role: <@&${setupData.studyRoleId}>`)],
				});
			} else if (i.customId === "setup_cancel") {
				collector.stop();
				return await i.update({
					"components": [textCmpt(`Setup canceled. Run </setup:${interaction.commandId}> again`)],
				});
			}
		});
		
		collector.on("end", (_, reason) => {
			if (reason === "time") {
				interaction.editReply({
					"components": [textCmpt(`The was canceled because it timed out. Please run </setup:${interaction.commandId}> again.`)],
				});
			}
		});
		
		// return ephReply("This feature is still in development.");
	} // END /setup
});

// bot token - do not log, share, or send!
const token = process.env.DISCORD_BOT_TOKEN;
// Log in to Discord with your client's token
client.login(token);
