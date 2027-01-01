const { ButtonBuilder, ChannelSelectMenuBuilder, ChannelType, ButtonStyle, RoleSelectMenuBuilder } = require("discord.js");
const { row, textCmpt } = require("./helper");

const components = {};

/* SETUP COMPONENTS */
/***/
// Step 1: select reminders channel
components.reminderChannelText = _ => textCmpt("**Server Setup (1/2):** Choose where reminders for upcoming study sessions should go.");
components.reminderChannelMenu = _ => row(new ChannelSelectMenuBuilder({
	"customId": "setup_reminder_channel",
	"placeholder": "Step 1: Choose a channel to send reminders to",
	"channelTypes": [ChannelType.GuildText],
}));
components.newChannelButton = _ => row(new ButtonBuilder({
	"customId": "setup_reminder_channel_btn",
	"style": ButtonStyle.Secondary,
	"label": "Create new channel ✨",
}));
// Step 2: select ping role
components.roleText = _ => textCmpt("**Server Setup (2/2):** Pick a role to ping when it's study time - which role is for your studiers?");
components.roleMenu = _ => row(new RoleSelectMenuBuilder({
	"customId": "setup_study_role",
	"placeholder": "Step 2: Select a study role",
}));
components.newRoleButton = _ => row(new ButtonBuilder({
	"customId": "setup_study_role_btn",
	"style": ButtonStyle.Secondary,
	"label": "Create new role ✨",
}));
/***/

module.exports = components;
