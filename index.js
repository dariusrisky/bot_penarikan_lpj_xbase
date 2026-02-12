require("dotenv").config();
const TelegramBot = require("node-telegram-bot-api");
const reportHandler = require("./handlers/reportHandler");

const token = process.env.TELEGRAM_BOT_TOKEN_LPJ;
const bot = new TelegramBot(token, { polling: true });
const authorizedUserIds = [6577644391];

const fields = [
  {
    name: "agatis&steadler",
    regex : "Agatis & Steadler",
    sup: null,
    dept: 418,
  },
  {
    name: "zebra",
    regex : "Zebra",
    sup: null,
    dept: 413,
  },
  {
    name: "pilot",
    regex : "Pilot",
    sup: null,
    dept: 411,
  },
  {
    name: "lyra&giotto",
    regex : "Lyra & Giotto",
    sup: null,
    dept: 415,
  },
  {
    name: "bantex",
    regex : "Bantex",
    sup: null,
    dept: 424,
  },
  {
    name: "fabercastel",
    regex : "Faber Castell",
    sup: null,
    dept: 416,
  },
  {
    name: "mng",
    regex : "M&G",
    sup: null,
    dept: 412,
  },
  {
    name: "lotus",
    regex : "Lotus",
    sup: null,
    dept: 431,
  },
];



// BOT START
bot.on("polling_error", (error) => {
  console.error(`[Polling Error]: ${error.code} - ${error.message}`);
});

// BOT START
bot.onText(/\/start/, (msg) => {
  const userId = msg.from.id;
  const chatId = msg.chat.id;

  if (!authorizedUserIds.includes(userId)) {
    bot
      .sendMessage(chatId, "You are not authorized to use this bot.")
      .catch(console.error);
    return;
  }

  const welcomeMessage = `Welcome to the Sales Report Bot!

This bot can generate sales reports for a given supplier and date range.

To generate a report, use the /report command with the following format:
/report <supplierCode> <startDate> <endDate>

Example:
/report SA000002 20250901 20250910`;

  bot.sendMessage(chatId, welcomeMessage).catch(console.error);
});

bot.onText(/\/item (.+) (.+) (.+)/, (msg, match) => {
  const userId = msg.from.id;
  const chatId = msg.chat.id;

  if (!authorizedUserIds.includes(userId)) {
    bot
      .sendMessage(chatId, "You are not authorized to use this bot.")
      .catch(console.error);
    return;
  }

  const [_, itemcode, startDate, endDate] = match;
  reportHandler.generateReportItems(
    bot,
    chatId,
    itemcode,
    startDate,
    endDate
  );
});


// COMMAND REPORT
bot.onText(/\/report (.+) (.+) (.+)/, (msg, match) => {
  const userId = msg.from.id;
  const chatId = msg.chat.id;

  if (!authorizedUserIds.includes(userId)) {
    bot
      .sendMessage(chatId, "You are not authorized to use this bot.")
      .catch(console.error);
    return;
  }

  const [_, supplierCode, startDate, endDate] = match;
  reportHandler.generateReportSuplier(
    bot,
    chatId,
    supplierCode,
    startDate,
    endDate
  );
});

// COMMAND LPJ
bot.onText(/\/lpj (.+) (.+) (.+)/, (msg, match) => {
  const userId = msg.from.id;
  const chatId = msg.chat.id;

  if (!authorizedUserIds.includes(userId)) {
    bot
      .sendMessage(chatId, "You are not authorized to use this bot.")
      .catch(console.error);
    return;
  }

  let [_, nameInput, startDate, endDate] = match;

  const matches = fields.filter((f) =>
    f.name.toLowerCase().match(nameInput.toLowerCase())
  );

  if (matches.length === 0) {
    bot.sendMessage(chatId, `Nama "${nameInput}" tidak ditemukan.`);
    return;
  }

  if (matches.length > 1) {
    bot.sendMessage(chatId, `Input tidak spesifik.`);
    return;
  }

  const deptNumber = matches[0].dept;

  // untuk debgug
  // bot.sendMessage(chatId, deptNumber)
  // reportHandler.getDeptItems(deptNumber)

  reportHandler.generateReportDept(bot, chatId, deptNumber, startDate, endDate);

});


console.log("Bot started...");

module.exports = { fields };
