require("dotenv").config();
const { 
  Client, 
  GatewayIntentBits, 
  Partials, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle 
} = require("discord.js");
const fs = require("fs");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds, 
    GatewayIntentBits.GuildMessages, 
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction]
});

// Banco de dados simples em JSON
let db = JSON.parse(fs.readFileSync("database.json", "utf8"));

// Quando o bot iniciar
client.once("ready", () => {
  console.log(`✅ Bot ${client.user.tag} online!`);
  client.user.setPresence({
    activities: [{ name: "🛒 Holanda Vendas" }],
    status: "online"
  });
});

// Comando para listar todos os produtos
client.on("messageCreate", async (message) => {
  if (message.content === "!loja") {
    if (db.produtos.length === 0) {
      return message.channel.send("❌ Nenhum produto cadastrado no momento.");
    }

    db.produtos.forEach(async (produto) => {
      const embed = new EmbedBuilder()
        .setTitle(`🛒 ${produto.nome}`)
        .setDescription(produto.descricao)
        .addFields(
          { name: "💵 Preço", value: `R$ ${produto.preco}`, inline: true },
          { name: "📦 Estoque", value: `${produto.estoque}`, inline: true }
        )
        .setImage(produto.imagem)
        .setColor("Green")
        .setFooter({ text: "Holanda Vendas - Pagamento via PIX" });

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`comprar_${produto.nome}`)
          .setLabel("💳 Comprar via PIX")
          .setStyle(ButtonStyle.Success)
      );

      await message.channel.send({ embeds: [embed], components: [row] });
    });
  }
});

// Interação com botões de compra
client.on("interactionCreate", async (interaction) => {
  if (!interaction.isButton()) return;

  if (interaction.customId.startsWith("comprar_")) {
    const produtoNome = interaction.customId.replace("comprar_", "");
    const produto = db.produtos.find(p => p.nome === produtoNome);

    if (!produto) {
      return interaction.reply({ content: "❌ Produto não encontrado.", ephemeral: true });
    }

    const embed = new EmbedBuilder()
      .setTitle("💳 Pagamento PIX")
      .setDescription(
        `Você selecionou o produto **${produto.nome}**.\n\n` +
        `💵 Valor: R$ ${produto.preco}\n\n` +
        `Envie o valor exato para a chave PIX abaixo:\n\n` +
        `🔑 **${process.env.PIX_KEY}**\n\n` +
        `Após o pagamento, envie o comprovante para nossa equipe no suporte.`
      )
      .setColor("Blue");

    await interaction.reply({ embeds: [embed], ephemeral: true });
  }
});

client.login(process.env.TOKEN);
