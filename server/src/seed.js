/**
 * Заполнение БД: категории, масла, мыло, баттеры, услуги, админ.
 * Цены и объёмы ориентированы на прайс канала @eco_masterskaya (Сургут).
 * Запуск: npm run seed
 */
require("dotenv").config();
const { connectDB } = require("./config/db");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");
const BanyaService = require("./models/BanyaService");
const Material = require("./models/Material");
const CostSettings = require("./models/CostSettings");

function ml(volumes, prices, inStock = true) {
  return volumes.map((volume, i) => ({
    volume,
    unit: "ml",
    price: prices[i],
    inStock: Array.isArray(inStock) ? inStock[i] : inStock,
  }));
}

function grams(weight, price, inStock = true) {
  return [{ weight, unit: "g", price, inStock }];
}

async function seed() {
  await connectDB(process.env.MONGODB_URI);

  const email = process.env.SEED_ADMIN_EMAIL || "admin@eco-masterskaya.ru";
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME || "Администратор";
  if (!password) {
    throw new Error("Укажите SEED_ADMIN_PASSWORD в .env");
  }
  const { validatePassword } = require("./lib/password");
  const passwordError = validatePassword(password);
  if (passwordError || password.length < 12) {
    throw new Error("SEED_ADMIN_PASSWORD должен быть не короче 12 символов, содержать букву и цифру и не быть простым");
  }

  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({ email, password, name, role: "admin", phone: "+79222474323" });
    console.log("✅ Admin:", email);
  } else {
    console.log("ℹ️ Admin exists:", email);
  }

  const catsData = [
    { slug: "oils", name: "Масла", description: "Сыродавленные масла, отжим в бочонке", sortOrder: 1 },
    { slug: "soap", name: "Мыло", description: "Натуральное мыло ручной работы", sortOrder: 2 },
    { slug: "butters", name: "Баттеры", description: "Натуральные баттеры для тела", sortOrder: 3 },
    { slug: "flour", name: "Мука", description: "Мука из жмыха масел", sortOrder: 4 },
    { slug: "cake", name: "Жмых", description: "Жмых после отжима масла", sortOrder: 5 },
    { slug: "drinks", name: "Напитки", description: "Ферментированные напитки", sortOrder: 6 },
  ];

  const catMap = {};
  for (const c of catsData) {
    const doc = await Category.findOneAndUpdate({ slug: c.slug }, c, { upsert: true, new: true });
    catMap[c.slug] = doc._id;
  }
  console.log("✅ Categories:", Object.keys(catMap).length);

  /** Полный каталог масел по группам объёмов (из запроса + прайс канала) */
  const oils = [
    // 50–500: кедр, тмин, абрикос, миндаль
    {
      slug: "kedrovoe-pokupnoe",
      name: "Кедровое масло (покупное ядро)",
      shortDescription: "Покупное ядро: ореховый вкус, пиноленовая кислота",
      description:
        "Кедровое масло из покупного ядра. Насыщенный ореховый вкус. Основные кислоты — линолевая, олеиновая и пиноленовая. Свежий отжим в мастерской.",
      composition: "100% масло ядра кедрового ореха",
      volumes: [50, 100, 200, 250, 330, 500],
      prices: [890, 2190, 4260, 5290, 6930, 10370],
      inStock: false,
    },
    {
      slug: "kedrovoe-mestnoe",
      name: "Кедровое масло (местный орех в скорлупе)",
      shortDescription: "Местный орех в скорлупе: более лесной вкус",
      description:
        "Сыродавленное кедровое масло из местного ореха в скорлупе. Смолки оболочки дают более лесной вкус, чем у масла из очищенного ядра.",
      composition: "100% масло кедрового ореха",
      volumes: [100, 200, 250, 330, 500],
      prices: [1650, 3170, 3930, 5170, 7750],
      inStock: true,
    },
    {
      slug: "chernogo-tmina-indiya",
      name: "Масло чёрного тмина (Индия)",
      shortDescription: "Индия: пряный вкус, мягче эфиопского",
      description:
        "Масло семян чёрного тмина индийского происхождения. Пряный вкус, мягче эфиопского. Свежий отжим в мастерской.",
      composition: "100% масло семян чёрного тмина",
      volumes: [50, 100, 200, 250, 330, 500],
      prices: [700, 1280, 2390, 2960, 3850, 5840],
      inStock: true,
    },
    {
      slug: "chernogo-tmina-efiopiya",
      name: "Масло чёрного тмина (Эфиопия)",
      shortDescription: "Эфиопия: больше тимохинона, вкус ярче",
      description:
        "Масло чёрного тмина из эфиопского сырья. Больше тимохинона и более яркий вкус, чем у индийского. Свежий отжим в мастерской.",
      composition: "100% масло семян чёрного тмина",
      volumes: [50, 100, 200, 250, 330, 500],
      prices: [1060, 1990, 3850, 4790, 6220, 9430],
      inStock: true,
    },
    {
      slug: "abrikosovoy-kostochki",
      name: "Масло абрикосовой косточки",
      shortDescription: "Лёгкое, олеиновая кислота, кухня и уход",
      description:
        "Сыродавленное масло абрикосовой косточки. Лёгкий ореховый вкус, быстро впитывается. Для салатов и ухода за кожей.",
      composition: "100% масло абрикосовой косточки",
      volumes: [50, 100, 200, 250, 330, 500],
      prices: [410, 720, 1210, 1480, 1980, 2910],
      inStock: true,
    },
    {
      slug: "mindalnoe",
      name: "Миндальное масло",
      shortDescription: "Сладкий миндаль, олеиновая кислота и витамин Е",
      description:
        "Миндальное масло из сладкого миндаля. Нежный ореховый вкус. Основная кислота — олеиновая, есть витамин Е. Для блюд, кожи и основы роллеров.",
      composition: "100% масло сладкого миндаля",
      volumes: [50, 100, 200, 250, 330, 500],
      prices: [720, 1300, 2470, 3050, 4010, 5990],
      inStock: true,
    },
    // 100–500
    {
      slug: "konoplyanoe",
      name: "Конопляное масло",
      shortDescription: "Омега-6 и омега-3 около 3:1, травянистый вкус",
      description:
        "Масло семян технической конопли. Травянистый вкус, зеленоватый цвет из-за хлорофилла. Линолевая и альфа-линоленовая кислоты обычно около 3:1.",
      composition: "100% масло семян конопли",
      volumes: [100, 200, 250, 330, 500],
      prices: [670, 1210, 1480, 1910, 2770],
      inStock: true,
    },
    {
      slug: "rastoropshi",
      name: "Масло расторопши",
      shortDescription: "Пищевое масло семян; силимарин в основном в жмыхе",
      description:
        "Сыродавленное масло семян расторопши. Мягкий, чуть горьковатый вкус. В масле — линолевая и олеиновая кислоты; силимарин в основном остаётся в жмыхе.",
      composition: "100% масло семян расторопши",
      volumes: [100, 200, 250, 330, 500],
      prices: [680, 1190, 1460, 1900, 2770],
      inStock: true,
    },
    {
      slug: "lnyanoe",
      name: "Льняное масло",
      shortDescription: "Свежий отжим, много альфа-линоленовой кислоты",
      description:
        "Льняное сыродавленное масло. Свежий отжим без резкой горечи. Один из самых богатых растительных источников омега-3. Хранить в холоде.",
      composition: "100% масло семян льна",
      volumes: [100, 200, 250, 330, 500],
      prices: [310, 510, 560, 770, 1120],
      inStock: true,
    },
    {
      slug: "tykvennoe",
      name: "Тыквенное масло (штирийская в/с)",
      shortDescription: "Штирийская тыква, сырой отжим без обжарки",
      description:
        "Тыквенное масло штирийского сорта. Сырой отжим без обжарки, вкус самой семечки. Тёмный цвет дают хлорофиллы и каротиноиды.",
      composition: "100% масло семян тыквы",
      volumes: [100, 200, 250, 330, 500],
      prices: [1240, 2350, 2900, 3790, 5680],
      inStock: true,
    },
    {
      slug: "gorchichnoe",
      name: "Горчичное масло",
      shortDescription: "Пряная острота нерафинированного масла",
      description:
        "Горчичное сыродавленное масло. Остроту даёт аллилизотиоцианат. Для салатов, маринадов и готовых блюд.",
      composition: "100% масло семян горчицы",
      volumes: [100, 200, 250, 330, 500],
      prices: [400, 670, 800, 1040, 1490],
      inStock: true,
    },
    {
      slug: "ryzhikovoe",
      name: "Рыжиковое масло",
      shortDescription: "Омега-3, обычно устойчивее льняного",
      description:
        "Рыжиковое сыродавленное масло. Мягкий ореховый вкус. Богато растительной омега-3 и токоферолами, обычно устойчивее льняного.",
      composition: "100% масло семян рыжика",
      volumes: [100, 200, 250, 330, 500],
      prices: [340, 560, 660, 850, 1200],
      inStock: true,
    },
    {
      slug: "kunzhutnoe",
      name: "Кунжутное масло",
      shortDescription: "Сырой кунжут, сезамин и витамин Е",
      description:
        "Кунжутное масло из сырого кунжута. Мягче масла из обжаренных семян. Олеиновая и линолевая кислоты, лигнаны и витамин Е.",
      composition: "100% масло семян кунжута",
      volumes: [100, 200, 250, 330, 500],
      prices: [560, 950, 1170, 1540, 2270],
      inStock: true,
    },
    {
      slug: "semyan-chia",
      name: "Масло семян чиа",
      shortDescription: "Много альфа-линоленовой кислоты, хранить в холоде",
      description:
        "Масло семян чиа. Лёгкий вкус. Доля альфа-линоленовой кислоты обычно не ниже 60%. Хранить в холодильнике.",
      composition: "100% масло семян чиа",
      volumes: [50, 100, 200, 250, 330, 500],
      prices: [510, 880, 1630, 2010, 2610, 3890],
      inStock: true,
    },
    {
      slug: "gretskogo-orekha",
      name: "Масло грецкого ореха",
      shortDescription: "Ядро «бабочка», вкус свежего ореха",
      description:
        "Масло грецкого ореха из ядра «бабочка». Выраженный ореховый вкус. Линолевая, олеиновая и альфа-линоленовая кислоты. Хранить свежим.",
      composition: "100% масло грецкого ореха",
      volumes: [100, 200, 250, 330, 500],
      prices: [620, 1110, 1360, 1750, 2580],
      inStock: true,
    },
    {
      slug: "kastorovoe",
      name: "Масло клещевины (касторовое)",
      shortDescription: "Густое, около 90% рицинолевой кислоты, наружно",
      description:
        "Касторовое масло из клещевины. Густоту даёт рицинолевая кислота, обычно около 90%. Для наружного ухода.",
      composition: "100% масло семян клещевины",
      volumes: [100, 200, 250, 330, 500],
      prices: [850, 1580, 1940, 2530, 3750],
      inStock: true,
    },
    {
      slug: "makovoe",
      name: "Маковое масло",
      shortDescription: "Голубой пищевой мак, мягкий ореховый вкус",
      description:
        "Маковое масло из голубого пищевого мака. Прозрачное, с золотистым оттенком. Основная кислота — линолевая.",
      composition: "100% масло семян мака",
      volumes: [100, 200, 250, 330, 500],
      prices: [750, 1350, 1660, 2130, 3150],
      inStock: false,
    },
    // 200 / 250 / 500 кокос
    {
      slug: "kokosovoe",
      name: "Кокосовое масло",
      shortDescription: "Нерафинированное, около половины лауриновой кислоты",
      description:
        "Кокосовое нерафинированное масло. Около 90% насыщенных кислот, главная — лауриновая. Для кухни и ухода.",
      composition: "100% кокосовое масло",
      volumes: [200, 250, 500],
      prices: [790, 1030, 1920],
      inStock: true,
    },
    {
      slug: "kakao",
      name: "Какао-масло",
      shortDescription: "Плотное, шоколадный аромат, для ухода",
      description:
        "Какао-масло из какао-бобов. При комнатной температуре плотное, с шоколадным ароматом. Для кожи, губ и волос.",
      composition: "100% какао-масло",
      volumes: [30, 50, 100],
      prices: [1210, 1920, 3700],
      inStock: false,
    },
    // 10–100 мелкие
    {
      slug: "oblepihovoe",
      name: "Облепиховое масло",
      shortDescription: "Каротиноиды; мякоть и семена дают разный состав",
      description:
        "Облепиховое масло ярко-оранжевое из-за каротиноидов. Масло мякоти и масло семян различаются по составу.",
      composition: "100% облепиховое масло",
      volumes: [10, 30, 50, 100, 200, 250],
      prices: [730, 1920, 3130, 7190, 11830, 14730],
      inStock: true,
    },
    {
      slug: "amarantovoe",
      name: "Амарантовое масло",
      shortDescription: "Сквален обычно около 5–7%, малые объёмы",
      description:
        "Амарантовое сыродавленное масло. Небольшой выход, малые объёмы. Сквален в холоднопрессованном масле обычно около 5–7%.",
      composition: "100% масло семян амаранта",
      volumes: [10, 30, 50, 100],
      prices: [860, 2300, 3710, 7190],
      inStock: true,
    },
    {
      slug: "vinogradnoy-kostochki",
      name: "Масло виноградной косточки",
      shortDescription: "Лёгкое, линолевая кислота около 65–75%",
      description:
        "Масло виноградной косточки. Лёгкая текстура, быстро впитывается. Основная кислота — линолевая, обычно около 65–75%.",
      composition: "100% масло виноградной косточки",
      volumes: [10, 30, 50, 100],
      prices: [600, 1530, 2470, 4720],
      inStock: true,
    },
    {
      slug: "semyan-shipovnika",
      name: "Масло семян шиповника",
      shortDescription: "Линолевая и омега-3, чаще для ухода",
      description:
        "Масло семян шиповника. Лёгкое, с травяным ароматом. Линолевая и альфа-линоленовая кислоты, каротиноиды. Компактные флаконы.",
      composition: "100% масло семян шиповника",
      volumes: [10, 30, 50, 100],
      prices: [1370, 3660, 5950, 11670],
      inStock: true,
    },
    {
      slug: "gvozdiki",
      name: "Масло гвоздики",
      shortDescription: "Эвгенол, только разбавленным, малые объёмы",
      description:
        "Масло гвоздики с резким пряным ароматом. Главный компонент — эвгенол. Использовать только разбавленным, малые объёмы.",
      composition: "Масляный продукт на основе гвоздичного сырья",
      volumes: [10, 30, 50, 100],
      prices: [800, 2120, 3460, 6700],
      inStock: true,
    },
  ];

  const soaps = [
    {
      slug: "shokoladnoe",
      name: "Шоколадное мыло",
      shortDescription: "Какао и шоколадный аромат, можно пользоваться сразу",
      description:
        "Шоколадное мыло ручной работы. В составе натриевые соли жирных кислот масел оливкового, пальмоядрового, какао, пальмового, кокосового и виноградных косточек. Дополнительно добавлены миндальное масло и масло виноградных косточек, аромат — шоколад. Кусочек весит 115–130 г. Пользоваться можно сразу после приготовления.",
      composition:
        "Натриевые соли жирных кислот масел: оливкового, пальмоядрового, какао, пальмового, кокосового, виноградных косточек; миндальное масло, масло виноградных косточек, ароматизатор шоколад.",
      fixedPrice: 350,
    },
    {
      slug: "goryachiy-glintveyn",
      name: "Горячий глинтвейн",
      shortDescription: "На глинтвейне: апельсин, корица и гвоздика",
      description:
        "Мыло «Горячий глинтвейн» сварено горячим способом на глинтвейне. Состав: натриевые соли жирных кислот масел пальмового, оливкового, кокосового и пальмоядрового, косметический пигмент и композиция эфирных масел. В составе также масло абрикосовых косточек нашего производства. Аромат дают эфирные масла сладкого апельсина, корицы и гвоздики. Им можно мыть руки и всё тело. Кусочек весит 115–125 г.",
      composition:
        "Натриевые соли жирных кислот масел пальмового, оливкового, кокосового, пальмоядрового; масло абрикосовых косточек; пигмент косметический; композиция эфирных масел сладкого апельсина, корицы и гвоздики.",
      fixedPrice: 360,
    },
    {
      slug: "hvoynyy-led",
      name: "Хвойный лёд",
      shortDescription: "Пихта, можжевельник, кедр, эвкалипт и мята",
      description:
        "Мыло «Хвойный лёд» сварено горячим способом на воде. Состав: натриевые соли жирных кислот масел пальмового, пальмоядрового, оливкового и касторового, цитрат натрия, косметический пигмент, изумрудный перламутр и композиция эфирных масел. В составе также масло абрикосовых косточек. Аромат дают эфирные масла пихты, можжевельника, кедра, эвкалипта и мяты. Мыло хорошо пенится. Пользоваться можно сразу, созревать ему не нужно. Кусочек весит 115–125 г.",
      composition:
        "Натриевые соли жирных кислот масел пальмового, пальмоядрового, оливкового и касторового; цитрат натрия; пигмент косметический; перламутр изумрудный; масло абрикосовых косточек; композиция эфирных масел пихты, можжевельника, кедра, эвкалипта и мяты.",
      fixedPrice: 340,
    },
    {
      slug: "marselskoe",
      name: "Марсельское мыло",
      shortDescription: "Олива, пальма и эфирное масло лаванды",
      description:
        "Марсельское мыло ручной работы. Состав: натриевые соли жирных кислот оливкового и пальмового масел, эфирное масло лаванды и пигментный краситель. После варки партия уходит на созревание. Срок созревания сократили с двух месяцев до трёх недель. Кусочек весит около 105–110 г.",
      composition:
        "Натриевые соли жирных кислот масел оливкового и пальмового; эфирное масло лаванды; пигментный краситель.",
      fixedPrice: 250,
    },
    {
      slug: "kastilskoe",
      name: "Кастильское мыло",
      shortDescription: "Только оливковое масло, без лишних добавок",
      description:
        "Кастильское мыло ручной работы на оливковом масле, без лишних добавок. Состав: натриевые соли жирных кислот оливкового масла. При варке мыло проходит стадию геля: становится однородным и мягким, затем постепенно набирает твёрдость. Срок созревания — около четырёх недель. После извлечения из форм на кусочки ставят печати и покрывают рисунок перламутровым пигментом.",
      composition: "Натриевые соли жирных кислот оливкового масла; перламутровый пигмент.",
      fixedPrice: 300,
    },
    {
      slug: "pryanyy-ryzhik",
      name: "Пряный рыжик",
      shortDescription: "На рыжиковом масле: мандарин, бергамот, вербена, корица",
      description:
        "Мыло «Пряный рыжик» на рыжиковом масле нашего производства. Состав: натриевые соли жирных кислот масел рыжикового, кокосового, пальмового, оливкового и облепихового. Рыжиковое, кокосовое и облепиховое масла — нашего производства. Аромат даёт композиция эфирных масел мандарина, бергамота, вербены и корицы. Срок созревания — четыре недели. Мылом можно мыть руки и тело.",
      composition:
        "Натриевые соли жирных кислот масел рыжикового, кокосового, пальмового, оливкового и облепихового; композиция эфирных масел мандарина, бергамота, вербены и корицы.",
      fixedPrice: 220,
    },
    {
      slug: "apelsinovoe-glitserin",
      name: "Апельсиновое (на глицерине)",
      shortDescription: "Цитрус, глицериновая основа",
      description:
        "Апельсиновое мыло на глицерине — яркий аромат и приятная прозрачная/мягкая текстура основы.",
      fixedPrice: 280,
    },
  ];

  const butters = [
    {
      slug: "batter-bez-em",
      name: "Баттер без эфирных масел",
      shortDescription: "Нежный уход, нейтральный аромат",
      description: "Натуральный баттер для тела без добавления эфирных масел — для чувствительных к запахам.",
      fixedPrice: 450,
    },
    {
      slug: "batter-s-em",
      name: "Баттер с эфирными маслами",
      shortDescription: "Уход с ароматом ЭМ",
      description: "Баттер с подобранными эфирными маслами. Питает и оставляет приятный шлейф.",
      fixedPrice: 520,
    },
    {
      slug: "batter-doterra",
      name: "Баттер с эфирными маслами doTERRA",
      shortDescription: "Линейка с маслами doTERRA",
      description: "Баттер с эфирными маслами doTERRA — для тех, кто выбирает эту линейку ароматов.",
      fixedPrice: 590,
    },
  ];

  // Upsert products by slug
  let n = 0;
  for (let i = 0; i < oils.length; i++) {
    const o = oils[i];
    await Product.findOneAndUpdate(
      { slug: o.slug },
      {
        slug: o.slug,
        category: catMap.oils,
        name: o.name,
        shortDescription: o.shortDescription,
        description: o.description,
        composition: o.composition,
        variants: ml(o.volumes, o.prices, o.inStock),
        fixedPrice: undefined,
        isActive: true,
        inStock: o.inStock !== false,
        sortOrder: i + 1,
      },
      { upsert: true, new: true }
    );
    n++;
  }
  for (let i = 0; i < soaps.length; i++) {
    const s = soaps[i];
    await Product.findOneAndUpdate(
      { slug: s.slug },
      {
        slug: s.slug,
        category: catMap.soap,
        name: s.name,
        shortDescription: s.shortDescription,
        description: s.description,
        composition: s.composition || "",
        fixedPrice: s.fixedPrice,
        variants: [],
        isActive: true,
        inStock: true,
        sortOrder: i + 1,
      },
      { upsert: true, new: true }
    );
    n++;
  }
  for (let i = 0; i < butters.length; i++) {
    const b = butters[i];
    await Product.findOneAndUpdate(
      { slug: b.slug },
      {
        slug: b.slug,
        category: catMap.butters,
        name: b.name,
        shortDescription: b.shortDescription,
        description: b.description,
        fixedPrice: b.fixedPrice,
        variants: [],
        isActive: true,
        inStock: true,
        sortOrder: i + 1,
      },
      { upsert: true, new: true }
    );
    n++;
  }

  // Напитки из канала
  await Product.findOneAndUpdate(
    { slug: "ferment-antiparasitic" },
    {
      slug: "ferment-antiparasitic",
      category: catMap.drinks,
      name: "Ферментированный напиток (антипаразитарный профиль)",
      shortDescription: "Живой ферментированный напиток",
      description:
        "Ферментированный напиток собственного приготовления. Наличие и детали — по запросу, партии выводим постепенно.",
      variants: [
        { volume: 500, unit: "ml", price: 150, inStock: true },
        { volume: 1000, unit: "ml", price: 300, inStock: true },
      ],
      isActive: true,
      inStock: true,
      sortOrder: 1,
    },
    { upsert: true, new: true }
  );
  n++;

  const cakes = [
    ["konoplya", "Жмых конопли", 50],
    ["kedr", "Жмых кедрового ореха", 200],
    ["rastoropsha", "Жмых расторопши", 40],
    ["len", "Жмых льна", 40],
    ["tmin-indiya", "Жмых чёрного тмина (Индия)", 70],
    ["tmin-efiopiya", "Жмых чёрного тмина (Эфиопия)", 100],
    ["tykva", "Жмых тыквы", 70],
    ["gorchitsa", "Жмых горчицы", 40],
    ["ryzhik", "Жмых рыжика", 30],
    ["kunzhut", "Жмых кунжута", 70],
    ["kokos", "Жмых кокоса", 100],
    ["oblepiha", "Жмых облепихи", 100],
    ["amarant", "Жмых амаранта", 50],
    ["abrikos", "Жмых абрикосовой косточки", 100],
    ["mindal", "Жмых миндаля", 150],
  ];
  for (let i = 0; i < cakes.length; i++) {
    const [slug, name, price] = cakes[i];
    await Product.findOneAndUpdate(
      { slug: `zhmyh-${slug}` },
      {
        slug: `zhmyh-${slug}`,
        category: catMap.cake,
        name,
        shortDescription: "Наличие уточняется",
        description:
          "Жмых после отжима масла. Свежий побочный продукт мастерской. Наличие партии уточняйте перед заказом — отжимаем под масло, жмых появляется вместе с партией.",
        composition: "100% жмых после отжима",
        variants: grams(250, price, true),
        images: ["/images/cake.jpg"],
        isActive: true,
        inStock: true,
        sortOrder: i + 1,
      },
      { upsert: true, new: true }
    );
    n++;
  }

  const flours = [
    ["konoplya", "Мука из жмыха конопли", 100],
    ["kedr", "Мука из жмыха кедра", 300],
    ["kedr-skorlupa", "Мука из жмыха местного кедра", 300],
    ["rastoropsha", "Мука из жмыха расторопши", 90],
    ["len", "Мука из жмыха льна", 90],
    ["tmin-indiya", "Мука из жмыха чёрного тмина (Индия)", 120],
    ["tmin-efiopiya", "Мука из жмыха чёрного тмина (Эфиопия)", 150],
    ["tykva", "Мука из жмыха тыквы", 120],
    ["gorchitsa", "Мука из жмыха горчицы", 90],
    ["ryzhik", "Мука из жмыха рыжика", 80],
    ["kunzhut", "Мука из жмыха кунжута", 120],
    ["kokos", "Мука из жмыха кокоса", 150],
    ["oblepiha", "Мука из жмыха облепихи", 100],
    ["abrikos", "Мука из жмыха абрикосовой косточки", 200],
    ["mindal", "Мука из жмыха миндаля", 250],
  ];
  for (let i = 0; i < flours.length; i++) {
    const [slug, name, price] = flours[i];
    await Product.findOneAndUpdate(
      { slug: `muka-${slug}` },
      {
        slug: `muka-${slug}`,
        category: catMap.flour,
        name,
        shortDescription: "Только под заказ",
        description:
          "Мука из жмыха после отжима масла. Мелем под заказ — напишите, какой вид и сколько нужно. Срок зависит от ближайшей партии масла.",
        composition: "100% мука из жмыха",
        variants: grams(250, price, false),
        images: ["/images/flour.jpg"],
        isActive: true,
        inStock: true,
        sortOrder: i + 1,
      },
      { upsert: true, new: true }
    );
    n++;
  }

  console.log("✅ Products upserted:", n);

  const services = [
    {
      slug: "оценка-парной",
      name: "Оценка парной",
      duration: "",
      price: 5000,
      oldPrice: 0,
      promo: "",
      discountPercent: 0,
      masterPrice: 0,
      description:
        "**Поймите свою баню — и парьтесь спокойнее.**\n\nОсмотрю парную и подсобные помещения: микроклимат, вентиляцию, отделку, печь, полки и свет. Объясню простыми словами, что уже работает хорошо.\n\n• Что поправить в первую очередь\n• Что можно отложить\n• Как сделать пар комфортнее без лишних затрат\n\nПосле визита получите понятные рекомендации.\n\n**Стоимость** зависит от объекта — обсудим перед встречей.\n\nНапишите — договоримся о времени.",
      includes: [],
      images: ["/images/banya/ocenka-parnoy.jpg"],
      isActive: true,
      sortOrder: 0,
    },
    {
      slug: "gruppovoy-progress",
      name: "Групповой прогрев",
      duration: "от 2 часов",
      price: 4000,
      oldPrice: 4000,
      promo: "−20%",
      discountPercent: 20,
      masterPrice: 0,
      description:
        "**Мягкий пар для компании до трёх человек.**\n\nСпокойный вход без резкого жара: у полков 38–40 °C. Без веников — ароматы трав или эфирных масел, постепенный пар, лёгкие контрасты и томление.\n\n• До 3 гостей\n• Мягкий пар и ароматерапия\n• Хороший первый шаг в банный ритм\n\nПарение — 1 600 ₽/час, минимум 2 часа. Аренда бани — от 3 часов по 1 500 ₽/час.\n\n**Сейчас −20%:** от 3 200 ₽ вместо 4 000 ₽.\n\nВозьмите 4 полотенца. SPA-элементы — по желанию.",
      includes: [
        "До 3 гостей",
        "Мягкий пар 38–40 °C",
        "Ароматерапия без веников",
        "Акция −20%",
      ],
      images: ["/images/banya/gruppovoy-progress.jpg"],
      isActive: true,
      sortOrder: 1,
    },
    {
      slug: "individualnoe-2ch",
      name: "Индивидуальное парение",
      duration: "2+ часа",
      price: 7000,
      oldPrice: 7000,
      promo: "−30%",
      discountPercent: 30,
      masterPrice: 0,
      description:
        "**Два часа только для вас.**\n\nВы лежите на матрасе, вокруг — аромат пихтовых веников. Вход 36–40 °C, дальше мягкие контрасты, томление и спокойное дыхание пара.\n\n• Персональный ритм с мастером\n• Веники и мягкие контрасты\n• Интенсивность растёт плавно\n\n**Сейчас −30%:** услуга мастера 4 900 ₽ вместо 7 000 ₽.\n\nРасходные материалы оговариваем заранее. Элементы ухода можно добавить отдельно.\n\nЛучше начать с этого формата и почувствовать, как вам откликается пар.",
      includes: [
        "2+ часа с мастером",
        "Комфортный вход 36–40 °C",
        "Веники и мягкие контрасты",
        "Акция −30%",
      ],
      images: ["/images/banya/individualnoe-2ch.jpg"],
      isActive: true,
      sortOrder: 2,
    },
    {
      slug: "prodvinutoe-7ch",
      name: "Продвинутое парение",
      duration: "7+ часов",
      price: 48500,
      oldPrice: 48500,
      promo: "−20% мастер",
      discountPercent: 20,
      masterPrice: 14700,
      description:
        "**Целый день в бане — для тех, кто уже знает пар.**\n\nСемь заходов по 45–50 минут. Долгое томление на гречишном матрасе, дуб и клён, отвары полыни и пижмы, ароматы и контрасты.\n\n• 7 заходов и день в пространстве\n• Веники, отвары, чаи и свежие соки\n• Лёгкий перекус и чан с тёплой водой\n\nОбычная стоимость 48 500 ₽: аренда 13 500, мастер 14 700, чан 4 000, материалы около 10 000.\n\n**Сейчас −20% только на услугу мастера:** 11 760 ₽ вместо 14 700 ₽.\n**Итого 45 560 ₽** вместо 48 500 ₽.\n\nФормат для подготовленных. Сначала лучше пройти двухчасовое парение.\n\nПри приемлемых условиях процедуру можно провести в вашей личной бане. Условия и возможность проведения предварительно согласовываются.",
      includes: [
        "7 заходов, день в бане",
        "Веники, отвары, ароматы",
        "Чай, соки, лёгкий перекус",
        "Чан с тёплой водой",
        "Акция −20% на мастера",
      ],
      images: ["/images/banya/prodvinutoe-7ch.jpg"],
      isActive: true,
      sortOrder: 3,
    },
  ];
  for (const s of services) {
    await BanyaService.findOneAndUpdate({ slug: s.slug }, s, { upsert: true, new: true });
  }
  await BanyaService.updateMany(
    { slug: { $nin: services.map((s) => s.slug) } },
    { $set: { isActive: false } }
  );
  console.log("✅ Banya services:", services.length);

  const materials = [
    ["konoplya", "Конопляное семя", "konoplyanoe", 160, 75, 0.18, 3, 160],
    ["kedr", "Кедровый орех чищенный", "kedrovoe-pokupnoe", 4000, 100, 0.5, 2, 2],
    ["len", "Золотистый лён", "lnyanoe", 70, 45, 0.3, 3, 150],
    ["tykva", "Тыквенная семечка", "tykvennoe", 660, 60, 0.25, 3, 40],
    ["tmin-indiya", "Чёрный тмин (Индия)", "chernogo-tmina-indiya", 470, 60, 0.18, 3, 19],
    ["tmin-efiopiya", "Чёрный тмин (Эфиопия)", "chernogo-tmina-efiopiya", 800, 75, 0.18, 3, 19],
    ["rastoropsha", "Расторопша", "rastoropshi", 100, 45, 0.2, 3, 14],
    ["gorchitsa", "Горчица", "gorchichnoe", 120, 45, 0.2, 3, 125],
    ["ryzhik", "Рыжик", "ryzhikovoe", 80, 45, 0.22, 3, 125],
    ["kunzhut", "Кунжут бурый", "kunzhutnoe", 330, 45, 0.35, 3, 72],
    ["kokos", "Кокосовая стружка", "kokosovoe", 400, 45, 0.4, 3, 75],
    ["oblepiha", "Облепиха", "oblepihovoe", 1250, 45, 0.1, 3, 20],
    ["amarant", "Амарант", "amarantovoe", 250, 45, 0.022, 3, 7],
    ["abrikos", "Абрикосовая косточка", "abrikosovoy-kostochki", 403, 45, 0.34, 3, 7.5],
    ["mindal", "Миндаль", "mindalnoe", 755, 45, 0.39, 3, 7.5],
    ["shipovnik", "Семена шиповника", "semyan-shipovnika", 230, 45, 0.013, 3, 23],
    ["vinograd", "Виноградная косточка", "vinogradnoy-kostochki", 190, 45, 0.025, 3, 22],
  ];
  for (const [slug, name, productSlug, cost, logistics, yield_, markup, stock] of materials) {
    await Material.findOneAndUpdate(
      { slug },
      { slug, name, productSlug, costPerKg: cost, logisticsPerKg: logistics, yield: yield_, markup, stockKg: stock, pressTime: 2 },
      { upsert: true }
    );
  }
  const volumes = [10, 30, 50, 100, 200, 250, 330, 500];
  await CostSettings.findOneAndUpdate(
    { key: "default" },
    {
      key: "default",
      logisticsPerKg: 45,
      packaging: 25,
      electricity: 9.06,
      tax: 6,
      bankCommission: 2.5,
      promo: 15,
      volumes,
      tare: volumes.map((volume) => ({ volume, cost: 0 })),
    },
    { upsert: true }
  );
  console.log("✅ Materials:", materials.length);
  console.log("Done.");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
