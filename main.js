const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FRESHA = "https://bit.ly/Joies-Studio-SG";

// signature pairings: prices from the studio's own bundle list
const PAIRS = [
  { n: "1 body area", now: 86, was: 116, note: "Lash lift + IceSculpt or Tone & Sculpt on one area." },
  { n: "2 body areas", now: 116, was: 184, note: "Lash lift + IceSculpt or Tone & Sculpt on two areas." },
  { n: "HIFU arms or love handles", now: 110, was: 128, note: "Lash lift + HIFU Lift & Trim on arms or love handles." },
  { n: "HIFU tummy", now: 136, was: 164, note: "Lash lift + HIFU Lift & Trim on the tummy." },
  { n: "Glow & Sculpt", now: 154, was: 196, note: "Lash lift + HIFU + Tone & Sculpt. Our full signature." },
];
const pairs = $("#pairs");
pairs.innerHTML = PAIRS.map((p, i) => `<button type="button" role="radio" aria-checked="${i === 0}" data-i="${i}">${p.n}</button>`).join("");
function pick(i) {
  const p = PAIRS[i];
  $$("button", pairs).forEach((b) => b.setAttribute("aria-checked", b.dataset.i == i));
  $("#pNow").textContent = "$" + p.now; $("#pWas").textContent = "$" + p.was;
  $("#pSave").textContent = "Save $" + (p.was - p.now); $("#pNote").textContent = p.note;
}
pairs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(+b.dataset.i); });
pick(0);

// treatment menu
const MENU = [
  { id: "face", tab: "Facials", img: "laser.jpg", intro: "Machine facials that clear, brighten and lift, finished with LED.", items: [
    ["Brightening Duo “Hollywood”", "Carbon laser peel + toning laser, 1h45", "$128", "first trial $64"],
    ["Rejuvenation Facial", "Ultrasonic, sonophoresis, LED", "$88"],
    ["Acne Care", "", "$98"],
    ["BB Glow", "", "$128"],
    ["Salmon DNA Gold / Whitening Stemcell", "Ampoule facial", "$88"],
    ["Exosome Premium Skin Booster", "Niacinamide & Exosome $168", "$158"],
    ["Luminous V-Lift", "Lower face only (jaw, chin, neck) $100", "$158"],
    ["Brightening add-ons", "Spots/melasma $35 · neck $35 · décolletage $50 · underarm $78", "from $35"] ] },
  { id: "body", tab: "Body sculpting", img: "beds2.jpg", intro: "Non-invasive HIFU, RF, EMS and fat freezing, at home-studio prices.", items: [
    ["Tone & Sculpt", "HIEMT + EMS + RF muscle toning", "$68", "per area"],
    ["Jöie IceSculpt", "Fat freezing", "$68", "per area"],
    ["Jöie UltraSculpt", "Radio frequency", "$88", "per area"],
    ["Lift & Trim", "HIFU", "$80–125", "per area"],
    ["Melt & Sculpt", "Face contouring $188 · neck top-up $50", "$150", "per area"] ] },
  { id: "mum", tab: "Postpartum", img: "beds.jpg", intro: "Gentle recovery for new mums, in a private room.", items: [
    ["Diastasis recti treatment", "Abdominal separation", "$68"],
    ["PelviStrength", "Pelvic floor strengthening", "$68", "2 for $99"] ] },
  { id: "lash", tab: "Lashes & tinsels", img: "beds3.jpg", intro: "Lash lifts by Rachael of @xlashes.sg, and sparkly hair tinsels for all ages.", items: [
    ["Lash lift & tint", "", "$48"],
    ["Lash lift + 15 hair tinsels", "", "$68"],
    ["Lash + body bundles", "See our signature pairings above", "from $86"] ] },
];
const FROM = { face: "$88", body: "$68", mum: "$68", lash: "$48" };
$("#cats").innerHTML = MENU.map((m, i) => `<button class="cat" type="button" data-i="${i}">
  <img src="assets/${m.img}" alt=""><span class="cat-txt"><b>${m.tab}</b><small>${m.items.length} treatments · from ${FROM[m.id]}</small><i>See all →</i></span></button>`).join("");
const dlg = $("#catDlg");
function openCat(i) {
  const m = MENU[i];
  $("#dlgImg").src = "assets/" + m.img; $("#dlgImg").alt = m.tab + " at Jöie's Studio";
  $("#dlgEye").textContent = m.items.length + " treatments"; $("#dlgName").textContent = m.tab; $("#dlgIntro").textContent = m.intro;
  $("#dlgItems").innerHTML = m.items.map(([n, d, p, x]) =>
    `<li><span>${n}${d ? `<small>${d}</small>` : ""}</span><b>${p}${x ? `<small class="mute"> ${x}</small>` : ""}</b><button class="mini" type="button" data-svc="${n}">Book</button></li>`).join("");
  dlg.showModal();
}
$("#cats").addEventListener("click", (e) => { const b = e.target.closest(".cat"); if (b) openCat(+b.dataset.i); });
$("#dlgClose").addEventListener("click", () => dlg.close());
dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

// any [data-svc] button jumps to the booking form with that treatment picked
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-svc]"); if (!b) return;
  e.preventDefault(); if (dlg.open) dlg.close();
  setSvc(b.dataset.svc); $("#book").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
});
$("#pBook").addEventListener("click", () => setSvc("Lash lift + " + $("#pairs [aria-checked=true]").textContent));

// booking request -> WhatsApp (demo: no real calendar behind it)
const svcSel = $("#svcSel");
svcSel.innerHTML = MENU.map((m) => `<optgroup label="${m.tab}">${m.items.map(([n, , p]) => `<option data-p="${p}">${n}</option>`).join("")}</optgroup>`).join("") +
  `<optgroup label="Lash + body pairings">${PAIRS.map((p) => `<option data-p="$${p.now}">Lash lift + ${p.n}</option>`).join("")}</optgroup>` +
  `<optgroup label="Not sure yet"><option data-p="">Free consultation</option></optgroup>`;
function setSvc(name) {
  let o = [...svcSel.options].find((x) => x.text === name);
  if (!o) { o = new Option(name, name); o.dataset.p = ""; svcSel.prepend(o); }
  svcSel.value = o.value; showEst();
}
function showEst() { const p = svcSel.selectedOptions[0]?.dataset.p; $("#est").textContent = p ? "from " + p : ""; }
svcSel.addEventListener("change", showEst); showEst();

const SLOTS = ["9:00", "10:30", "12:00", "13:30", "15:00", "16:30", "18:00", "19:30"];
const today = new Date(); today.setHours(0, 0, 0, 0);
const days = [...Array(12)].map((_, k) => new Date(today.getTime() + (k + 1) * 864e5));
const fmtD = (d) => d.toLocaleDateString("en-SG", { weekday: "short", day: "numeric", month: "short" });
let day = 0, slot = null;
$("#days").innerHTML = days.map((d, k) => `<button type="button" data-k="${k}" aria-pressed="${k === 0}"><small>${d.toLocaleDateString("en-SG", { weekday: "short" })}</small>${d.getDate()}</button>`).join("");
function busy(k, i) { return ((k * 7 + i * 3) % 5) === 0; } // fake booked slots for the demo
function renderSlots() {
  $("#slots").innerHTML = SLOTS.map((t, i) => `<button type="button" data-i="${i}" ${busy(day, i) ? "disabled" : ""} aria-pressed="${slot === i}">${t}${i === 7 ? "<small>after work</small>" : ""}</button>`).join("");
}
$("#days").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; day = +b.dataset.k; slot = null; $$("#days button").forEach((x) => x.setAttribute("aria-pressed", x === b)); renderSlots(); });
$("#slots").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; slot = +b.dataset.i; renderSlots(); });
renderSlots();

const form = $("#bookForm");
try { const me = JSON.parse(localStorage.getItem("joie-me") || "{}"); if (me.name) form.name.value = me.name; if (me.phone) form.phone.value = me.phone; } catch {}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const err = $("#err"), name = form.name.value.trim(), ph = form.phone.value.replace(/\D/g, "");
  if (slot === null) return (err.textContent = "Pick a time slot.");
  if (!name) return (err.textContent = "Add your name so Joie knows who's coming.");
  if (!/^[89]\d{7}$/.test(ph)) return (err.textContent = "Enter an 8-digit Singapore mobile starting with 8 or 9.");
  err.textContent = "";
  try { localStorage.setItem("joie-me", JSON.stringify({ name, phone: ph })); } catch {}
  const svc = svcSel.value, when = `${fmtD(days[day])}, ${SLOTS[slot]}`, ref = "JS-" + Math.floor(1000 + Math.random() * 9000), note = form.note.value.trim();
  const msg = `Hi Joie, I'd like to book:\n${svc}\n${when}\nName: ${name}\nMobile: ${ph}${note ? "\nNote: " + note : ""}\nRef: ${ref}`;
  $("#doneTxt").textContent = `${svc}, ${when}`; $("#doneRef").textContent = ref;
  $("#b1").textContent = msg;
  $("#b2").textContent = `Hi ${name.split(" ")[0]}! You're confirmed for ${svc} on ${when}. See you at Rivertrees 💗`;
  $("#b3").textContent = `Reminder: your appointment is tomorrow at ${SLOTS[slot]}. Reply 1 to confirm or 2 to reschedule.`;
  $("#doneWa").href = `https://wa.me/6588575818?text=${encodeURIComponent(msg)}`;
  form.hidden = true; $("#done").hidden = false;
  $$("#done .bub").forEach((b, k) => { b.classList.remove("show"); setTimeout(() => b.classList.add("show"), reduce ? 0 : 300 + k * 800); });
});
$("#again").addEventListener("click", () => { $("#done").hidden = true; form.hidden = false; slot = null; renderSlots(); });

// before / after
const cmp = $("#cmp");
cmp.addEventListener("input", () => $("#compare").style.setProperty("--x", cmp.value + "%"));

// rotating reviews
const qs = $$("#quotes blockquote"); let qi = 0, qt;
$("#qdots").innerHTML = qs.map((_, i) => `<button type="button" aria-label="Review ${i + 1}"></button>`).join("");
function showQ(i) { qi = i; qs.forEach((q, k) => q.classList.toggle("on", k === i)); $$("#qdots button").forEach((d, k) => d.classList.toggle("on", k === i)); }
$("#qdots").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { showQ($$("#qdots button").indexOf(b)); clearInterval(qt); } });
showQ(0);
if (!reduce) qt = setInterval(() => showQ((qi + 1) % qs.length), 5500);

// side rail + hide WhatsApp button over the visit section (it has its own buttons)
const secs = $$("main section[id]"), dots = $$(".rail a");
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  dots.forEach((d) => d.classList.toggle("on", d.getAttribute("href") === "#" + e.target.id));
  $(".fab").classList.toggle("hide", e.target.id === "visit");
}), { rootMargin: "-45% 0px -50% 0px" });
secs.forEach((s) => io.observe(s));

// gentle reveal + hero photo drift
if (!reduce) {
  const els = $$("main section:not(.hero) h2, .builder, .cat, .compare, .bform, .res-card, .mum-cards article, .refer, .team li, .qa, .visit iframe");
  els.forEach((el) => el.classList.add("reveal"));
  const rv = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }), { threshold: .15 });
  els.forEach((el) => rv.observe(el));
  const arch = $(".arch img");
  addEventListener("scroll", () => arch.style.setProperty("--p", Math.min(1, scrollY / innerHeight).toFixed(3)), { passive: true });
}
