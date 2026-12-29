require("dotenv").config();
const { sendMax } = require("./services/notify");

(async () => {
  console.log("NODE_EXTRA_CA_CERTS =", process.env.NODE_EXTRA_CA_CERTS || "(не задан)");
  console.log("MAX_BOT_TOKEN =", process.env.MAX_BOT_TOKEN ? "задан" : "НЕТ");
  console.log("MAX_CHAT_ID =", process.env.MAX_CHAT_ID || "(нет)");
  console.log("MAX_USER_ID =", process.env.MAX_USER_ID || "(нет)");

  try {
    const r = await sendMax("Тест уведомления Eco-masterskaya ✅");
    console.log("Результат:", r);
  } catch (e) {
    console.error("Ошибка:", e.message);
    if (e.cause) console.error("cause:", e.cause);
  }
})();
