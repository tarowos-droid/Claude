// Family food timetable: the meal of the hour on a deep teal plate, the kids' plate or tonight's prep under it, and the rest of the day.
const M = Modifier, P = ColorProvider, { Normal, SemiBold, Bold } = FontWeight;
const K = { ground: P("#B5EBEF", "#0A3A42"), ink: P("#06343B", "#FFFFFF"), soft: P("#39696F", "#B6C4C6"), accent: P("#0A5A66", "#8EE3EB"), onAccent: P("#FFFFFF", "#0A3A42"), onSoft: P("#CFEFF2", "#22545C"), track: P("#97CCD0", "#345B62") };
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const disc = (icon, says, onClick, fill, ink, m = M, size = 40, enabled = true) => FilledIconButton(m.size(size), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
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

// By weekday, 0 is Sunday: breakfast, lunch, dinner, kids' dinner plate
const MENU = [
  ["Dodo, egg and bread", "Bread and beans or egg", "Jollof, chicken and dodo", "Same, no pepper"],
  ["Bread, spreads, yoghurt", "Leftover jollof, chicken", "Egusi with eba or poundo", "Rice, stew, chicken"],
  ["Bread, egg, Milo or tea", "Noodles and egg", "Rice, stew, chicken, veg", "Stew on the side"],
  ["Pancakes and yoghurt", "Treat: fries and nuggets", "Red-red and dodo", "Spaghetti, stew, dodo"],
  ["Bread, egg, Milo or tea", "Bread, spreads, fruit", "Boiled yam, egg sauce", "Dodo and egg sauce"],
  ["Bread, spreads, banana", "Noodles and egg", "Fried rice and chicken", "No liver or shrimp"],
  ["Pancakes, eggs and fruit", "Jollof spaghetti", "Treat: chicken shawarma", "Chicken and fries"],
];
// The day's prep: label, short line, full line
const PREP = [
  ["Cook day", "Big cook, 3 hours", "Chicken, stew, egusi, beans, jollof"],
  ["Tonight", "Nothing to prep", "Nothing to prep tonight"],
  ["Tonight", "Nothing to prep", "Nothing to prep tonight"],
  ["Tonight", "Thaw the stew", "Thaw the stew, check the plantain"],
  ["Tonight", "Thaw the chicken", "Thaw chicken, cook rice for Friday"],
  ["Tonight", "Thaw the stew", "Thaw the stew, check the list"],
  ["Shop day", "Shop and soak beans", "Shop, pancakes, marinate, soak beans"],
];
// The week's rhythm on the keys: the cook day and the 2 treat days
const SPECIAL = { 0: ["concierge", "cook day"], 3: ["star", "treat day"], 6: ["star", "treat and shop day"] };
const MEALS = [["Breakfast", "sunHorizon"], ["Lunch", "sun"], ["Dinner", "moon"]];
const minutesOf = (now, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(now))) p[type] = +value; return (p.hour % 24) * 60 + p.minute; };
const slotOf = (now, zone) => { const m = minutesOf(now, zone); return m < 570 ? 0 : m < 990 ? 1 : m < 1230 ? 2 : 3; };   // 9:30, 16:30, 20:30
// Tomorrow's view is kept per size, and ends at midnight
const view = ctx => { const today = dayOf(ctx.now, ctx.timeZone), peek = (ctx.state.peek ?? {})[ctx.size] === today, day = today + (peek ? 1 : 0), wd = partsOf(day).weekday;
  return { today, peek, day, wd, m: MENU[wd], p: PREP[wd], slot: peek ? -1 : slotOf(ctx.now, ctx.timeZone) }; };
const MID = { verticalAlignment: Alignment.CenterVertically };
// The meal on the plate: the meal of the hour, tonight's dinner after 20:30, dinner in tomorrow's view
const onPlate = v => (v.slot < 0 || v.slot > 2 ? 2 : v.slot);
// Under the dish: the kids' plate at dinner, else the day's prep
const footOf = v => (onPlate(v) === 2 ? "Kids: " + v.m[3] : v.p[0] + ": " + v.p[1]);
// Type for the width: 17 over 15 from 110 dp, 15 over 13 below it; the dish on 2 lines from 150 dp
const heroOf = inner => { const size = inner >= 110 ? 17 : 15, foot = size - 2, n = inner >= 150 ? 2 : 3, fn = inner >= 110 ? 2 : 3, at = (s, k) => s * 1.17 + (k - 1) * s * 1.3;
  return { size, foot, n, fn, icon: inner >= 110, h: 22 + at(size, n), fh: 4 + at(foot, fn) }; };
// The plate: the meal of the hour in the deep teal box, or on the ground where the box has no room
const plate = (v, z, foot, boxed, m = M, gap = null) => { const i = onPlate(v), lit = boxed ? K.onAccent : K.accent;
  return Column(boxed ? m.background(K.accent, RoundedCornerShape(16)).padding(12) : m, { verticalArrangement: Arrangement.spacedBy(4) },
    Row(MID, { horizontalArrangement: Arrangement.spacedBy(6) }, z.icon ? Icon(MEALS[i][1], M.size(20), { tint: lit }) : null, say(MEALS[i][0], 15, SemiBold, lit)),
    say(v.m[i], z.size, Bold, boxed ? K.onAccent : K.ink, M.fillMaxWidth(), { maxLines: z.n }),
    gap, foot ? say(footOf(v), z.foot, Normal, boxed ? K.onSoft : K.soft, M.fillMaxWidth(), { maxLines: z.fn }) : null); };
// The rest of the day: what comes next first, then the prep job, then what is past
const rowsOf = (v, foot, full) => { const i = onPlate(v), late = v.slot === 3;
  const meal = k => ({ key: "m" + k, tag: MEALS[k][0], title: v.m[k], meta: MEALS[k][0], lit: false });
  const kids = { key: "kids", tag: "Kids", title: v.m[3], meta: "Kids' dinner", lit: i === 2 };
  const prep = { key: "prep", tag: v.p[0], title: v.p[full ? 2 : 1], meta: v.p[0], lit: late };
  const all = i === 0 ? [meal(1), meal(2), kids, prep] : i === 1 ? [meal(2), kids, prep, meal(0)] : late ? [prep, kids, meal(0), meal(1)] : [kids, prep, meal(0), meal(1)];
  return foot ? all.filter(o => o.key !== (i === 2 ? "kids" : "prep")) : all; };
// A row: its title over its meal where it is narrow, 1 text of 2 lines where there is room
const row = (o, k, compact) => compact
  ? Row(M.fillMaxWidth().fillParentMaxHeight(1 / k), MID, say(o.tag + ": " + o.title, 13, SemiBold, o.lit ? K.accent : K.ink, M.weight(1), { maxLines: 2 }))
  : Column(M.fillMaxWidth().fillParentMaxHeight(1 / k), { verticalArrangement: Arrangement.spacedBy(4, Alignment.CenterVertically) }, say(o.title, 13, SemiBold, o.lit ? K.accent : K.ink, M.fillMaxWidth(), { maxLines: 2 }), say(o.meta, 13, Normal, K.soft));
const weekRow = (v, wd, k, loc, stack) => { const now = wd === v.wd;
  const day = say(sayDay(3 + wd, loc, { weekday: "short" }), 13, SemiBold, now ? K.accent : K.ink, stack ? M : M.width(40));
  const dish = say(MENU[wd][2], 13, now ? SemiBold : Normal, now ? K.accent : K.soft, stack ? M.fillMaxWidth() : M.weight(1), { maxLines: 2 });
  return stack ? Column(M.fillMaxWidth().fillParentMaxHeight(1 / k), { verticalArrangement: Arrangement.spacedBy(4, Alignment.CenterVertically) }, day, dish)
    : Row(M.fillMaxWidth().fillParentMaxHeight(1 / k), MID, { horizontalArrangement: Arrangement.spacedBy(10) }, day, dish); };
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const list = (v, ctx, room, foot, week, w) => { const compact = w >= 130, stack = w < 200, rows = rowsOf(v, foot, w >= 200), pitch = compact && !(week && stack) ? 40 : 52;
  const k = Math.min(fits(room, pitch, ctx), rows.length + (week ? 8 : 0));
  return LazyColumn(M.weight(1), items(rows, { key: o => o.key }, o => row(o, k, compact)),
    week ? item({ key: "wk" }, Row(M.fillMaxWidth().fillParentMaxHeight(1 / k), { verticalAlignment: Alignment.Bottom }, say("This week", 15, SemiBold, K.ink, M.padding({ bottom: 6 })))) : null,
    week ? items([1, 2, 3, 4, 5, 6, 0], { key: wd => "w" + wd }, wd => weekRow(v, wd, k, ctx.locale, stack)) : null); };
// The week as 7 keys: the day shown in the accent, the cook day and the treat days marked
const keys = (v, loc) => Row(M.fillMaxWidth().height(44), { horizontalArrangement: Arrangement.spacedBy(6) },
  [1, 2, 3, 4, 5, 6, 0].map(wd => { const now = wd === v.wd, s = SPECIAL[wd];
    return Box(M.weight(1).fillMaxHeight().semantics({ contentDescription: sayDay(3 + wd, loc, { weekday: "long" }) + (s ? ", " + s[1] : "") }), { contentAlignment: Alignment.Center },
      Box(M.matchParentSize().background(now ? K.accent : K.track, RoundedCornerShape(12))),
      Column({ verticalArrangement: Arrangement.spacedBy(2), horizontalAlignment: Alignment.CenterHorizontally },
        say(sayDay(3 + wd, loc, { weekday: "narrow" }), 13, SemiBold, now ? K.onAccent : K.ink),
        s ? Icon(s[0], M.size(20), { tint: now ? K.onAccent : K.accent }) : Spacer(M.size(20)))); }));
const peekDisc = v => disc(v.peek ? "arrowLeft" : "arrowRight", v.peek ? "Back to today" : "Tomorrow's menu", action("peek"), K.accent, K.onAccent);
const head = (v, loc, big) => Row(M.fillMaxWidth(), MID,
  Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(4) },
    say(sayDay(v.day, loc, { weekday: big ? "long" : "short" }), big ? 28 : 20, Bold, K.ink),
    big ? say(v.peek ? "Tomorrow" : sayDay(v.day, loc, { month: "long", day: "numeric" }), 15, Normal, K.soft) : null),
  peekDisc(v));

widget = {
  initialState: { peek: {} },
  refreshMinutes: 720,
  actions: { peek(ctx) { const today = dayOf(ctx.now, ctx.timeZone), p = { ...(ctx.state.peek ?? {}) }; p[ctx.size] = p[ctx.size] === today ? null : today; ctx.state.peek = p; } },
  leftOut: { small: ["peek"], wide: ["peek"] },
  timeline(ctx) {
    const d = new Date(ctx.now), out = [];
    for (let k = 0; k < 3; k++) for (const [h, mi] of [[0, 0], [9, 30], [16, 30], [20, 30]]) { const at = new Date(d.getFullYear(), d.getMonth(), d.getDate() + k, h, mi).getTime() + 1000; if (at > ctx.now) out.push({ at, state: {} }); }
    return out.sort((a, b) => a.at - b.at).slice(0, 10);
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), fs = Math.min(ctx.fontScale, 1.3), w = W - 2 * E, h = H - 2 * E, loc = ctx.locale;
    const v = view(f === "small" || f === "wide" ? { ...ctx, state: {} } : ctx);
    const root = node => Surface({ color: K.ground, contentColor: K.ink }, node);
    if (f === "small") {
      // The meal of the hour fills the widget, and under it the kids' plate or the prep job
      const boxed = w - 24 >= 110, z = heroOf(boxed ? w - 24 : w), pad = boxed ? 24 : 0;
      return root(Column(M.fillMaxSize().padding(E), plate(v, z, h - pad >= (z.h + z.fh) * fs, boxed, M.fillMaxWidth().weight(1), Spacer(M.weight(1)))));
    }
    if (f === "wide" && H < 160) {
      const i = onPlate(v);
      return root(Column(M.fillMaxSize().padding({ horizontal: E }), { verticalArrangement: Arrangement.spacedBy(2, Alignment.CenterVertically) },
        say(MEALS[i][0], 15, SemiBold, K.accent), say(v.m[i], 17, Bold, K.ink, M.fillMaxWidth(), { maxLines: 2 })));
    }
    if (f === "wide") {
      const half = (w - 16) / 2, boxed = half - 24 >= 110, z = heroOf(boxed ? half - 24 : half), pad = boxed ? 24 : 0, foot = h - pad >= (z.h + z.fh) * fs;
      return root(Row(M.fillMaxSize().padding(E), { horizontalArrangement: Arrangement.spacedBy(16) },
        plate(v, z, foot, boxed, M.weight(1).fillMaxHeight(), Spacer(M.weight(1))),
        Column(M.weight(1).fillMaxHeight(), list(v, ctx, h, foot, false, half))));
    }
    const big = f === "large" && H >= 480, marks = f === "large" && H >= 400, boxed = w - 24 >= 110, z = heroOf(boxed ? w - 24 : w), pad = boxed ? 24 : 0;
    const rest = h - (big ? 56 : 40) - 24 - z.h * fs - pad - (marks ? 56 : 0), foot = rest - z.fh * fs >= (w >= 130 ? 120 : 52) * fs;
    return root(Column(M.fillMaxSize().padding(E), head(v, loc, big), Spacer(M.height(12)),
      plate(v, z, foot, boxed, M.fillMaxWidth().heightIn({ min: z.h + (foot ? z.fh : 0) + pad })), Spacer(M.height(12)),
      marks ? keys(v, loc) : null, marks ? Spacer(M.height(12)) : null,
      list(v, ctx, rest - (foot ? z.fh * fs : 0), foot, H >= 480, w)));
  },
};
