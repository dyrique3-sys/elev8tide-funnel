// ELEV8TIDE — premium email engine (IONOS SMTP from hello@elev8tide.com)
// Called directly { type, to, data } OR by a Supabase DB webhook { type, record }.
// SEQUENCE: welcome(VSL) → soap_1 hook → soap_2 story → soap_3 epiphany → soap_4 offer → soap_5 urgency.
// HOLIDAY (blast on demand): holiday_bf · holiday_gift · holiday_nye.
// COMPLIANCE: research-use framing only. No efficacy / dosing / medical / human-use claims.
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const USER = "hello@elev8tide.com";
const PASS = (Deno.env.get("IONOS_SMTP_PASSWORD") ?? "").trim();
const SITE = "https://www.elev8tide.com";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-email-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const C = { teal:"#0F6B73", deep:"#0B2A2E", ink:"#15302E", gold:"#C8A06A", gold2:"#B98E4B", cream:"#F6F2E9", paper:"#FFFFFF", mut:"#8a9a9a", line:"#ece5d6" };
const SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";
const SANS = "'Jost', 'Helvetica Neue', Arial, sans-serif";

const GOALMAP: Record<string, {focus:string; stack:string; blurb:string; p:number; reg:number; img:string}> = {
  weight:   { focus:"Weight & Metabolic",  stack:"Weight & Metabolic Stack",   blurb:"Tirzepatide · Tesamorelin · Bac Water",         p:269, reg:315, img:"img/v-weight.jpg" },
  energy:   { focus:"Energy & Performance",stack:"Energy & Performance Stack", blurb:"MOTS-C · NAD+ · Semax",                          p:275, reg:325, img:"img/v-energy.jpg" },
  beauty:   { focus:"Beauty & Anti-Aging", stack:"Beauty & Anti-Aging Stack",  blurb:"GHK-Cu · Glutathione · Bac Water",              p:289, reg:345, img:"img/v-beauty.jpg" },
  recovery: { focus:"Recovery & Healing",  stack:"Recovery & Healing Stack",   blurb:"BPC-157 · NAD+ · Bac Water",                    p:225, reg:265, img:"img/v-recovery.jpg" },
  wellness: { focus:"The Complete Stack",  stack:"The Complete Elev8 Stack",   blurb:"Tirz · NAD+ · GHK-Cu · Glutathione · Bac Water",p:549, reg:695, img:"img/v-complete.jpg" },
};
function pickGoal(raw: unknown) {
  const g = String(raw || "").toLowerCase();
  for (const k of ["weight","energy","beauty","recovery","wellness"]) if (g.includes(k)) return GOALMAP[k];
  return GOALMAP.wellness;
}

/* ───────── premium building blocks ───────── */
function shell(preheader: string, bodyHtml: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <style>@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@300;400;500&display=swap');</style></head>
  <body style="margin:0;background:${C.cream};font-family:${SANS};color:${C.ink}">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.cream}"><tr><td align="center" style="padding:30px 14px">
  <table role="presentation" width="580" cellpadding="0" cellspacing="0" style="max-width:580px;width:100%;background:${C.paper};border-radius:6px;overflow:hidden;box-shadow:0 30px 70px -40px rgba(11,42,46,.35)">
    <tr><td style="height:4px;background:${C.teal}"></td></tr>
    <tr><td style="padding:28px 40px 10px;text-align:center">
      <div style="font-family:${SERIF};font-size:25px;letter-spacing:8px;color:${C.ink}">ELEV8<span style="color:${C.gold2}">TIDE</span></div>
      <div style="font-size:9px;letter-spacing:5px;color:${C.gold2};text-transform:uppercase;margin-top:6px">Private Research Supply</div>
    </td></tr>
    ${bodyHtml}
    <tr><td style="padding:26px 40px 30px;text-align:center;border-top:1px solid ${C.line}">
      <div style="font-family:${SERIF};font-size:16px;letter-spacing:5px;color:${C.gold2}">ELEV8TIDE</div>
      <div style="font-size:11px;color:${C.mut};line-height:1.7;margin-top:8px">Elev8Tide Wellness LLC · <a href="mailto:hello@elev8tide.com" style="color:${C.gold2}">hello@elev8tide.com</a><br>
      For laboratory &amp; research purposes only · Not for human or animal consumption · 21+<br>
      Statements not evaluated by the FDA · <a href="*|UNSUB|*" style="color:${C.mut}">Unsubscribe</a></div>
    </td></tr>
  </table></td></tr></table></body></html>`;
}
const row = (inner: string) => `<tr><td style="padding:34px 40px">${inner}</td></tr>`;
const eyebrow = (t: string) => `<div style="font-size:11px;letter-spacing:4px;text-transform:uppercase;color:${C.gold2};margin-bottom:12px">${t}</div>`;
const h = (t: string) => `<h1 style="font-family:${SERIF};font-weight:500;font-size:30px;line-height:1.12;color:${C.ink};margin:0 0 16px">${t}</h1>`;
const p = (t: string) => `<p style="font-size:15px;line-height:1.75;color:#44514f;margin:0 0 16px">${t}</p>`;
const rule = () => `<div style="width:46px;height:1px;background:${C.gold};margin:22px 0"></div>`;
const cta = (label: string, href: string) => `<p style="margin:26px 0 4px"><a href="${href}" style="display:inline-block;font-family:${SANS};font-size:13px;font-weight:500;letter-spacing:1.5px;text-transform:uppercase;color:${C.teal};text-decoration:none;border:1px solid ${C.teal};border-radius:4px;padding:14px 32px">${label} &nbsp;→</a></p>`;
const heroImg = (src: string, alt: string) => `<tr><td style="padding:0"><img src="${SITE}/${src}" alt="${alt}" width="580" style="width:100%;max-width:580px;display:block;border:0"></td></tr>`;
const codeStrip = () => `<tr><td style="padding:0 40px"><div style="background:${C.cream};border:1px dashed ${C.gold};border-radius:8px;padding:16px;text-align:center"><div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${C.mut}">15% off your first order</div><div style="font-family:${SERIF};font-size:26px;letter-spacing:4px;color:${C.teal};margin-top:4px">ELEV8TIDE15</div></div></td></tr>`;

/* ───────── the emails ───────── */
function build(type: string, d: Record<string, unknown>) {
  const name = (d.name as string) || "there";
  const order = (d.order_no as string) || "";
  const total = (d.total as number) ?? "";
  const tracking = (d.tracking as string) || "";

  // EMAIL 1 · WELCOME = the VSL
  if (type === "welcome") return {
    subject: `${name}, step inside the Lab 🎬 (your 15% is in here)`,
    html: shell(`90 seconds inside ELEV8TIDE — and your 15% welcome gift.`,
      row(eyebrow(`Welcome, ${name}`) + h(`Some things you have to <i>see</i>.`) + p(`A private research supply is only as good as the trust behind it. We built ELEV8TIDE on one thing — <b>proof you can verify.</b> Take 90 seconds and see it for yourself.`)) +
      `<tr><td style="padding:0 40px 4px"><a href="${SITE}/watch.html" style="display:block"><img src="${SITE}/img/email-vsl-thumb.jpg" alt="Watch: Inside the Lab — 90 seconds" width="500" style="width:100%;max-width:500px;display:block;border:0;border-radius:6px"></a></td></tr>` +
      codeStrip() +
      row(cta("Enter the Lab", `${SITE}/lab.html`) + `<p style="font-size:12px;color:${C.mut};margin:14px 0 0">Over the next few days, I'll show you exactly how we do things differently. — The ELEV8TIDE team</p>`)),
  };

  // SOAP 1 · THE HOOK (day 1)
  if (type === "soap_1") return {
    subject: `${name}, can I be honest with you?`,
    html: shell(`The truth about where most research compounds really come from.`,
      row(eyebrow("A quick honest note") + h(`Most people have no idea <i>where it comes from.</i>`) +
        p(`Hi ${name},`) +
        p(`Here's the uncomfortable truth in the research world: most suppliers are faceless. A website, a cart, and no answer to the one question that actually matters — <b>can you prove what's in it?</b>`) +
        p(`No testing you can see. No certificate. No name behind it. Just "trust us."`) +
        p(`We refused to build it that way. Tomorrow, I'll show you exactly what we do instead — and why it changes everything.`) +
        rule() + cta("See the difference", `${SITE}/lab.html`))),
  };

  // SOAP 2 · THE STORY (day 2)
  if (type === "soap_2") return {
    subject: `Why we built ELEV8TIDE the hard way`,
    html: shell(`Third-party tested. Documented. A certificate you can actually see.`,
      heroImg("img/v-complete.jpg", "ELEV8TIDE") +
      row(eyebrow("The standard") + h(`We chose the <i>harder</i> way.`) +
        p(`${name}, the easy path was obvious — buy cheap, label it, sell it, hope no one asks questions.`) +
        p(`We did the opposite. Every research compound is <b>third-party tested</b> for identity and purity. Every batch gets a <b>Certificate of Analysis</b> you can open and read yourself. Nothing hidden. Nothing promised — everything <i>proven.</i>`) +
        p(`That's the whole idea: a research supply you never have to take on faith.`) +
        rule() + cta("See the COA library", `${SITE}/lab.html`))),
  };

  // SOAP 3 · THE EPIPHANY (day 3)
  if (type === "soap_3") return {
    subject: `${name}, this is the part most people miss`,
    html: shell(`Curated research stacks — built together, so the serious choice is the easy one.`,
      row(eyebrow("The realization") + h(`It was never about <i>one</i> vial.</i>`) +
        p(`Here's what the serious researchers figured out, ${name}: results in the lab come from the whole approach — not a single compound in isolation.`) +
        p(`So we built <b>curated stacks</b> — thoughtfully matched sets, documented and priced together, so the right combination is the simple one. Metabolic. Energy &amp; performance. Beauty &amp; anti-aging. Recovery. Or the Complete Stack — every category, in one.`) +
        p(`Pick the direction that fits your research. We've already done the matching.`) +
        rule() + cta("Browse the collection", `${SITE}/lab.html`))),
  };

  // SOAP 4 · THE OFFER (day 4)
  if (type === "soap_4") return {
    subject: `${name}, your 15% is ready (and so is your match)`,
    html: shell(`Your welcome gift + the stacks, on sale right now.`,
      heroImg(pickGoal(d.goal).img, pickGoal(d.goal).stack) +
      row(eyebrow(`Your focus · ${pickGoal(d.goal).focus}`) + h(`Here's where people like you <i>begin.</i>`) +
        p(`${name}, based on what you told us, the <b>${pickGoal(d.goal).stack}</b> is where researchers with your focus tend to start — ${pickGoal(d.goal).blurb}.`) +
        p(`<span style="color:${C.mut};text-decoration:line-through">$${pickGoal(d.goal).reg}</span> &nbsp;<b style="color:${C.teal};font-size:19px">$${pickGoal(d.goal).p}</b> &nbsp;·&nbsp; <span style="color:${C.gold2}">+ an extra 15% with your code</span>`)) +
      codeStrip() +
      row(cta("Shop your match", `${SITE}/lab.html`) + `<p style="font-size:11px;color:${C.mut};margin:16px 0 0">For laboratory &amp; research purposes only. Not a product recommendation for personal use.</p>`)),
  };

  // SOAP 5 · THE URGENCY (day 5)
  if (type === "soap_5") return {
    subject: `Last call on your welcome gift, ${name} ⏳`,
    html: shell(`Your 15% welcome gift won't stay open forever.`,
      row(eyebrow("Before it closes") + h(`One last thing, ${name}.`) +
        p(`I won't keep knocking — this is the last reminder.`) +
        p(`Your <b>15% welcome gift</b> is still here, and the stacks are still priced for the serious researcher. But welcome gifts aren't meant to sit open forever.`) +
        p(`If you've been waiting for the right moment, this is it.`)) +
      codeStrip() +
      row(cta("Claim it now", `${SITE}/lab.html`))),
  };

  // HOLIDAY · BLACK FRIDAY (blast)
  if (type === "holiday_bf") return {
    subject: `🖤 Black Friday is live — our biggest research event`,
    html: shell(`The research stacks, our deepest pricing of the year. Plus your 15%.`,
      `<tr><td style="padding:0"><div style="background:${C.deep};padding:44px 30px;text-align:center"><div style="font-size:12px;letter-spacing:6px;text-transform:uppercase;color:${C.gold2}">Our Biggest Event</div><div style="font-family:${SERIF};font-size:52px;color:${C.cream};line-height:1;margin:8px 0 4px">BLACK <span style="color:${C.gold}">FRIDAY</span></div><div style="font-size:14px;color:#c8d6d4">The research stacks — lab-tested, documented.</div></div></td></tr>` +
      heroImg("img/v-complete.jpg", "Black Friday stacks") +
      row(h(`The serious choice, <i>made easy.</i>`) + p(`${name}, every curated stack is at its deepest pricing of the year — and your <b>15% welcome gift stacks on top.</b> This is the moment.`)) +
      codeStrip() + row(cta("Shop Black Friday", `${SITE}/lab.html`))),
  };

  // HOLIDAY · SEASON (blast)
  if (type === "holiday_gift") return {
    subject: `The season of serious research ✨`,
    html: shell(`Curated research stacks, documented and discreet — all season long.`,
      heroImg("img/v-beauty.jpg", "Holiday at ELEV8TIDE") +
      row(eyebrow("The season") + h(`Elevate the <i>new year.</i>`) + p(`${name}, as the year turns, the serious researchers set the tone early. Curated stacks, third-party tested, documented — and your 15% is still here to begin.`)) +
      codeStrip() + row(cta("Explore the Lab", `${SITE}/lab.html`))),
  };

  // HOLIDAY · NEW YEAR (blast)
  if (type === "holiday_nye") return {
    subject: `${name}, begin the year the serious way`,
    html: shell(`A fresh start for your research — documented, verified, elevated.`,
      row(eyebrow("A fresh start") + h(`New year. <i>Higher standard.</i>`) +
        p(`${name}, a new year is the cleanest page you'll get. If this is the year your research gets serious, begin it with a supply you never have to take on faith.`) +
        p(`Third-party tested. Documented. Discreet. And your welcome gift is still open.`)) +
      codeStrip() + row(cta("Begin the year", `${SITE}/lab.html`))),
  };

  // ── payment recovery ──
  if (type === "recovery_1") return {
    subject: `Did your payment go through? Order ${order}`,
    html: shell(`We're still holding order ${order} for you.`,
      row(eyebrow("Still holding your order") + h(`We're keeping it <i>for you.</i>`) +
        p(`Hi ${name}, we haven't matched a payment to order <b>${order}</b> yet. If you've already sent it, make sure your <b>order number is in the payment note</b> so we can match it.`) +
        p(`Haven't sent it? It only takes a moment — Cash App, Venmo, Zelle, or Apple Pay, with ${order} in the note. Your 15% is still applied.`) +
        rule() + cta("Complete your order", `${SITE}/lab.html`))),
  };
  if (type === "recovery_2") return {
    subject: `Last call on order ${order}`,
    html: shell(`We'll release order ${order} soon if we don't hear back.`,
      row(eyebrow("One more note") + h(`We'll hold it <i>a little longer.</i>`) +
        p(`Hi ${name}, we're still holding order <b>${order}</b> — but we'll release it soon if we don't hear back. Send your payment with <b>${order}</b> in the note and you're done.`))),
  };

  // ── shipped ──
  if (type === "shipped") return {
    subject: `📦 Your ELEV8TIDE order ${order} shipped`,
    html: shell(`Tracking inside — your order is on the way.`,
      row(eyebrow("On the way") + h(`It's <i>shipping.</i>`) +
        p(`Hi ${name}, your order <b>${order}</b> just shipped — discreet and tracked.`) +
        `<div style="background:${C.cream};border:1px solid ${C.gold};border-radius:8px;padding:16px 20px;margin:4px 0 8px"><div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:${C.gold2}">Tracking</div><div style="font-size:18px;font-weight:bold;color:${C.teal};margin-top:4px">${tracking}</div></div>` +
        p(`Thank you for choosing ELEV8TIDE.`))),
  };

  // ── default: order confirmation ──
  return {
    subject: `Order ${order} received — thank you, ${name}`,
    html: shell(`We've got your order and we're verifying your payment.`,
      row(eyebrow("Order received") + h(`We've <i>got it.</i>`) +
        p(`Hi ${name}, we've got your order and we're verifying your payment. You'll get a shipping note with tracking once it's on the way.`) +
        `<div style="background:${C.cream};border:1px solid ${C.gold};border-radius:8px;padding:16px 20px;margin:4px 0 8px"><table style="width:100%;font-size:14px"><tr><td style="color:${C.mut}">Order</td><td style="text-align:right;font-weight:bold;color:${C.teal}">${order}</td></tr><tr><td style="color:${C.mut};padding-top:6px">Total</td><td style="text-align:right;font-weight:bold;color:${C.teal};padding-top:6px">$${total}</td></tr></table></div>` +
        p(`Keep your payment screenshot — it's your proof. Questions? Just reply to this email.`))),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const body = await req.json();
    const type: string = req.headers.get("x-email-type") || body.type || "order_confirmation";
    const rec = body.record ?? body.data ?? body;
    const to: string = body.to ?? rec.email;
    if (!to) throw new Error("no recipient email");
    if (type === "shipped") {
      const old = body.old_record;
      if (rec.fulfill_status !== "shipped" || (old && old.fulfill_status === "shipped")) {
        return new Response(JSON.stringify({ ok: true, skipped: "not a new shipment" }), { headers: { ...cors, "Content-Type": "application/json" } });
      }
    }
    const { subject, html } = build(type, rec);
    const client = new SMTPClient({ connection: { hostname: "smtp.ionos.com", port: 465, tls: true, auth: { username: USER, password: PASS } } });
    await client.send({ from: `Elev8Tide <${USER}>`, to, subject, html, content: subject });
    await client.close();
    return new Response(JSON.stringify({ ok: true, to, type, subject }), { headers: { ...cors, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});
