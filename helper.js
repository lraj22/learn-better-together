const { ActionRowBuilder, TextDisplayBuilder } = require("discord.js");

function textCmpt (text) {
	return new TextDisplayBuilder().setContent(text);
}

function row (...components) {
	return new ActionRowBuilder().addComponents(...components);
}

module.exports = {
	textCmpt,
	row,
};
