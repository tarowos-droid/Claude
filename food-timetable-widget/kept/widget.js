// Family food timetable: today's breakfast, lunch and dinner (with the kids' plate) and the day's prep job.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));

const P = (light, dark) => ({ light, dark });
const { t, second, round, root, well, accent, gray } = system({ ground: P("#2046B4", "#132D77"), well: P("#173796", "#0B1F5B"), ink: P("#FFFFFF", "#FFFFFF"), gray: P("#FFFFFFC7", "#FFFFFFB8"), accent: P("#F6DA6F", "#F6DA6F"), muted: P("#FFFFFFBF", "#FFFFFF9E") });

// By weekday, 0 is Sunday: breakfast, lunch, dinner, kids' dinner plate
const MENU = [
  ["Dodo, egg and bread", "Bread and beans or egg", "Jollof, chicken and dodo", "Same, no pepper"],
  ["Bread, spreads, yoghurt", "Leftover jollof, chicken", "Egusi with eba or poundo", "Rice, stew, chicken"],
  ["Bread, egg, Milo or tea", "Noodles and egg", "Rice, stew, chicken, veg", "Stew on the side"],
  ["Pancakes and yoghurt", "Treat: fries and nuggets", "Red-red and dodo", "Spaghetti, stew, dodo"],
  ["Bread, egg, Milo or tea", "Bread, spreads, fruit", "Boiled yam, egg sauce", "Dodo and egg sauce"],
  ["Bread, spreads, banana", "Noodles and egg", "Fried rice and chicken", "No liver or shrimp"],
  ["Pancakes, eggs and fruit", "Jollof spaghetti, sausage", "Treat: chicken shawarma", "Chicken and fries"],
];
// The day's prep: label, short line, full line, icon
const PREP = [
  ["Cook day", "Big cook, about 3 hours", "Chicken, stew, egusi, beans, jollof", "cooking-pot"],
  ["Tonight", "Nothing to prep tonight", "Nothing to prep tonight", "check"],
  ["Tonight", "Nothing to prep tonight", "Nothing to prep tonight", "check"],
  ["Tonight", "Tonight: thaw the stew", "Thaw the stew, check the plantain", "snowflake"],
  ["Tonight", "Tonight: chicken and rice", "Thaw chicken, cook rice for Friday", "snowflake"],
  ["Tonight", "Tonight: thaw the stew", "Thaw the stew, check the list", "snowflake"],
  ["Shop day", "Shop, pancakes, soak beans", "Shop, pancakes, marinate, soak beans", "shopping-cart"],
];
const MEALS = [["Breakfast", "sun-horizon"], ["Lunch", "sun"], ["Dinner", "moon"]];
const minutesOf = (now, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(now))) p[type] = +value; return (p.hour % 24) * 60 + p.minute; };
const slotOf = (now, zone) => { const m = minutesOf(now, zone); return m < 570 ? 0 : m < 990 ? 1 : m < 1230 ? 2 : 3; };   // 9:30, 16:30, 20:30
const view = ctx => { const today = dayOf(ctx.now, ctx.timeZone), peek = ctx.state.peekDay === today, day = today + (peek ? 1 : 0), wd = partsOf(day).weekday;
  return { today, peek, day, wd, m: MENU[wd], p: PREP[wd], slot: peek ? -1 : slotOf(ctx.now, ctx.timeZone) }; };
// What is on now: the meal of the hour, or after 20:30 tomorrow's breakfast
const nowMeal = ctx => { const today = dayOf(ctx.now, ctx.timeZone), slot = slotOf(ctx.now, ctx.timeZone), wd = partsOf(today).weekday;
  return slot < 3 ? { label: MEALS[slot][0], icon: MEALS[slot][1], dish: MENU[wd][slot], kids: slot === 2 ? MENU[wd][3] : null, wd }
    : { label: "Breakfast", icon: "sun-horizon", dish: MENU[(wd + 1) % 7][0], kids: null, wd, tomorrow: true }; };

const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const peekBtn = (v, o = {}) => round(v.peek ? "arrow-left" : "arrow-right", v.peek ? "Back to today" : "Tomorrow's menu", "peek", {}, o);
const dateLine = (v, loc) => v.peek ? "Tomorrow" : sayDay(v.day, loc, { month: "long", day: "numeric" });
const mealIcon = (v, i, font) => Icon(MEALS[i][1], { font, color: i === v.slot ? accent : gray, label: MEALS[i][0], width: font + 4 });
const meal = (v, i, big) => VStack({ align: "leading", spacing: 4, ...LEFT },
  second(MEALS[i][0], 13), t(v.m[i], big ? 17 : 15, "semibold", { ...LEFT, color: i === v.slot ? accent : undefined }),
  i === 2 ? second("Kids: " + v.m[3], 13, { ...LEFT, padding: { top: 3 } }) : null);
// extraLarge: breakfast and lunch side by side, each in its half
const half = (v, i) => VStack({ align: "leading", spacing: 4, maxWidth: "infinity", frameAlign: "leading" },
  HStack({ spacing: 8 }, mealIcon(v, i, 17), second(MEALS[i][0], 13)), t(v.m[i], 15, "semibold", { lineLimit: 2, ...LEFT, color: i === v.slot ? accent : undefined }));
const meals = (v, big) => VStack({ align: "leading", spacing: 8, ...LEFT }, [0, 1, 2].map(i => HStack({ align: "top", spacing: 12, ...LEFT }, mealIcon(v, i, 17), meal(v, i, big))));
const prepBox = v => HStack({ align: "top", spacing: 12, ...LEFT, padding: 12, background: well, cornerRadius: 16 },
  Icon(v.p[3], { font: 17, color: accent, width: 21 }), VStack({ align: "leading", spacing: 4, ...LEFT }, t(v.p[0], 13, "semibold"), second(v.p[2], 13, { lineLimit: 2, ...LEFT })));
const band = (v, loc) => HStack({ align: "top", spacing: 8, background: well, padding: { leading: 20, trailing: 16, top: 20, bottom: 18 }, maxWidth: "infinity" },
  VStack({ align: "leading", spacing: 2, ...LEFT }, t(sayDay(v.day, loc, { weekday: "long" }), 28, "bold", { color: accent, accentable: true }), second(dateLine(v, loc), 15)), peekBtn(v, { frameAlign: "top" }));
const week = (v, font) => VStack({ align: "leading", spacing: font > 13 ? 8 : 6, ...LEFT }, t("Dinners this week", 15, "semibold", { padding: { bottom: 3 } }),
  [1, 2, 3, 4, 5, 6, 0].map(wd => HStack({ spacing: 8, ...LEFT }, t(sayDay(3 + wd, "en-US", { weekday: "short" }), font, "semibold", { width: font * 3, frameAlign: "leading", color: wd === v.wd ? accent : undefined }),
    t(MENU[wd][2], font, wd === v.wd ? "semibold" : "regular", { color: wd === v.wd ? accent : gray, ...LEFT }))));

widget = {
  layout: 2,
  initialState: { peekDay: null },
  refreshMinutes: 720,
  actions: { peek(ctx) { const today = dayOf(ctx.now, ctx.timeZone); ctx.state.peekDay = ctx.state.peekDay === today ? null : today; } },
  leftOut: { small: ["peek"] },
  timeline(ctx) {
    const d = new Date(ctx.now), out = [];
    for (let k = 0; k < 3; k++) for (const [h, mi] of [[0, 0], [9, 30], [16, 30], [20, 30]]) { const at = new Date(d.getFullYear(), d.getMonth(), d.getDate() + k, h, mi).getTime() + 1000; if (at > ctx.now) out.push({ at, state: {} }); }
    return out.sort((a, b) => a.at - b.at).slice(0, 10);
  },
  render(ctx) {
    const f = ctx.family, loc = ctx.locale, v = view(ctx);
    if (f === "small") {
      const n = nowMeal(ctx), foot = n.kids ? "Kids: " + n.kids : n.tomorrow ? (PREP[n.wd][0] === "Tonight" ? PREP[n.wd][1] : null) : PREP[n.wd][1];
      return VStack({ ...root, align: "leading", spacing: 0 },
        HStack({ spacing: 6 }, Icon(n.icon, { font: 17, color: accent, label: n.label }), second(n.tomorrow ? "Tomorrow" : n.label, 15)),
        t(n.dish, 17, "bold", { lineLimit: 2, minScale: 0.8, ...LEFT, padding: { top: 4 }, accentable: true }),
        Spacer({ minLength: 4 }),
        foot ? second(foot, 13, { lineLimit: 2, ...LEFT }) : null);
    }
    if (f === "medium") {
      return HStack({ ...root, fullBleed: true, padding: 0, spacing: 0 },
        VStack({ align: "leading", spacing: 0, width: 92, maxHeight: "infinity", background: well, padding: { leading: 20, top: 18, bottom: 16, trailing: 8 } },
          t(sayDay(v.day, loc, { weekday: "short" }), 28, "bold", { color: accent, accentable: true }),
          second(v.peek ? "Tomorrow" : sayDay(v.day, loc, { month: "short", day: "numeric" }), 15, { minScale: 0.8 }), Spacer(), VStack({ margin: { leading: -4 } }, peekBtn(v))),
        VStack({ align: "leading", spacing: 4, ...FULL, padding: { leading: 14, trailing: 20, top: 20, bottom: 20 } },
          [0, 1, 2].map(i => HStack({ spacing: 8, ...LEFT }, mealIcon(v, i, 17), t(v.m[i], 13, i === v.slot ? "semibold" : "regular", { ...LEFT, color: i === v.slot ? accent : undefined }))),
          second("Kids: " + v.m[3], 13, { ...LEFT, padding: { leading: 29 } }),
          Spacer({ minLength: 2 }),
          HStack({ spacing: 8, ...LEFT }, Icon(v.p[3], { font: 17, color: gray, width: 21 }), second(v.p[1], 13, LEFT))));
    }
    if (f === "extraWide") {
      return HStack({ ...root, fullBleed: true, padding: 0, spacing: 0, align: "top" },
        VStack({ align: "leading", spacing: 0, ...FULL }, band(v, loc), VStack({ padding: { leading: 20, trailing: 16, top: 14, bottom: 20 }, ...FULL, align: "leading" }, meals(v), Spacer({ minLength: 0 }))),
        VStack({ align: "leading", spacing: 16, ...FULL, padding: { leading: 16, trailing: 20, top: 20, bottom: 20 } }, prepBox(v), week(v, 13)));
    }
    const xl = f === "extraLarge";
    return VStack({ ...root, fullBleed: true, padding: 0, spacing: 0, align: "leading" },
      band(v, loc),
      VStack({ align: "leading", spacing: 10, ...FULL, padding: { leading: 20, trailing: 20, top: 14, bottom: 20 } },
        xl ? HStack({ align: "top", spacing: 16, ...LEFT }, half(v, 0), half(v, 1)) : meals(v),
        xl ? HStack({ align: "top", spacing: 12, ...LEFT, padding: { top: 4 } }, mealIcon(v, 2, 17), meal(v, 2)) : null,
        xl ? VStack({ padding: { top: 6 }, ...LEFT }, week(v, 13)) : null, Spacer({ minLength: 0 }), VStack({ margin: { horizontal: -4, bottom: -4 }, ...LEFT }, prepBox(v))));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const n = nowMeal(ctx); return VStack({ spacing: 2 }, Icon(n.icon, { font: 20, label: n.label }), Text(n.label, { font: 13, lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const n = nowMeal(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 4 }, Icon(n.icon, { font: 14, style: "fill" }), Text(n.tomorrow ? "Tomorrow" : n.label, { font: 15, weight: "semibold", lineLimit: 1 })),
      Text(n.dish, { font: 15, lineLimit: 2, maxWidth: "infinity", frameAlign: "leading" })); },
    inline: ctx => { const n = nowMeal(ctx), s = n.label + ": " + n.dish; return Text(s.length <= 24 ? s : n.dish, { lineLimit: 1 }); },
  },
};
