const Category = require("../models/Category");

/** Старое описание группы «Жмых» на витрине. */
async function migrateCakeDescription() {
  const result = await Category.updateOne(
    { slug: "cake", description: "Жмых после холодного отжима" },
    { $set: { description: "Жмых после отжима масла" } }
  );
  if (result.modifiedCount) {
    console.log("↻ Описание группы Жмых обновлено");
  }
}

module.exports = { migrateCakeDescription };
