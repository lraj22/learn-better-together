const { ButtonBuilder, ChannelSelectMenuBuilder, ChannelType, ButtonStyle, RoleSelectMenuBuilder } = require("discord.js");
const { row, textCmpt } = require("./helper");

const components = {};

/* SETUP COMPONENTS */
/***/
// Step 0: ask to begin setup
components.startText = _ => textCmpt(`Welcome! This setup process will help you set up this server. Press "Start" to continue.`);
components.endText = _ => textCmpt(`Welcome! This setup process will help you set up this server. Press "Cancel" to end the setup process anytime.`);
components.startBtn = _ => row(new ButtonBuilder({
	"customId": "setup_start",
	"style": ButtonStyle.Primary,
	"label": "Start ➡",
}));
components.endBtn = _ => row(new ButtonBuilder({
	"customId": "setup_cancel",
	"style": ButtonStyle.Danger,
	"label": "Cancel ❌",
}));
// Step 1: select reminders channel
components.channelText = _ => textCmpt("**Server Setup (1/2):** Choose where reminders for upcoming study sessions should go.");
components.channelMenu = _ => new ChannelSelectMenuBuilder({
	"customId": "setup_reminder_channel",
	"placeholder": "Step 1: Choose a channel to send reminders to",
	"channelTypes": [ChannelType.GuildText],
});
components.newChannelButton = _ => row(new ButtonBuilder({
	"customId": "setup_reminder_channel_btn",
	"style": ButtonStyle.Secondary,
	"label": "Create new channel ✨",
}));
// Step 2: select ping role
components.roleText = _ => textCmpt("**Server Setup (2/2):** Pick a role to ping when it's study time - which role is for your studiers?");
components.roleMenu = _ => new RoleSelectMenuBuilder({
	"customId": "setup_study_role",
	"placeholder": "Step 2: Select a study role",
});
components.newRoleButton = _ => row(new ButtonBuilder({
	"customId": "setup_study_role_btn",
	"style": ButtonStyle.Secondary,
	"label": "Create new role ✨",
}));
/***/

components.newline = _ => textCmpt("\n\u200B");

module.exports = components;
