const { REST, Routes } = require("discord.js");
const commandsData = require("./commands");
const environment = ((process.env.DEV_MODE === "true") ? "dev": "prod");

const commands = [];

commandsData.enabled.forEach(function (enabledKey) {
	commands.push(...commandsData.commands[enabledKey]);
});

const rest = new REST().setToken(process.env.DISCORD_BOT_TOKEN);

(async () => {
	try {
		console.log("⚙ Registering slash commands...");
		
		await rest.put(
			Routes.applicationGuildCommands(
				process.env.DISCORD_CLIENT_ID,
				process.env.DEV_GUILD_ID,
			),
			{
				"body": commands.map(cmd => {
					cmd.name = (process.env.DEV_COMMAND_PREFIX || "") + cmd.name;
					return cmd;
				}),
			}
		);
		await rest.put(
			Routes.applicationCommands(
				process.env.DISCORD_CLIENT_ID,
			),
			{
				"body": [], // eventually put `commands` here, so all servers get the slash-commands
			}
		);
		
		console.log('⚙ Slash commands were registered successfully!');
	} catch (error) {
		console.log(`There was an error: ${error}`);
	}
})();