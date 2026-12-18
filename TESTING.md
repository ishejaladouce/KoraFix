# KoFi: what changed and how to test it

Every page is now finished and reads real data from the database.
`npm run build` passes with no errors or warnings.

---

## 1. Before the presentation

1. **Choose how you will get the log-in codes.** There is no SMS yet. On your laptop, the code
   appears in the VS Code terminal. On the live site, open Vercel → your project → **Logs** in
   another tab before you start, and search for `Login code`.
2. **Log in before you present**, each person in a different browser or private window, so you don't
   type codes on stage. You stay logged in for 30 days.
3. **Change the contact number** in `src/lib/contact.ts` if you can. It is still the +47 number.
4. Click through the demo in section 5 once. It changes real data, so use the spare jobs listed there.

---

## 2. Accounts for testing

| Who | Phone number | Opens |
|---|---|---|
| Customer: Isheja Ladouce | **789 001 122** | `/account` |
| Fundi: Jean Bosco Habimana, plumber | 781 112 233 | `/fundi` |
| Shop: Amahoro Hardware | 785 550 101 | `/shop` |
| Admin | your own number (ADMIN_PHONE in `.env`) | `/admin` |

**Please note:** your guide says the demo customer is 785247599, but that number is not in the
database. If you type it, KoFi creates a new, empty account. Use 789 001 122.

---

## 3. What changed and why

### Before: what was weak
- Account, fundi, shop and admin pages showed sample people, and their buttons saved nothing.
- The text contradicted itself: "pay after the job" in one place, "pay first, KoFi holds it" in another.
- Some promises were not true yet: jobs by SMS, orders on WhatsApp, certificates.
- FAQ, Contact, Privacy and Terms were missing, so footer links were broken.
- Pages mixed two card styles, had very pale grey text, and used red, which is not a KoFi colour.
- There was no KoFi icon and no picture when the link was shared.

### After
| Page | Now |
|---|---|
| Home | Your hero stays. Added: quick searches, real prices, how payment stays safe, real fundis |
| Services | Search and category filter, clearer cards, related fixes, booking form always in view |
| Quote, Join, Partners | Same form style, clear error messages, friendly "sent" screen |
| Log in | "Log in or sign up", checks the code as soon as the sixth digit is typed |
| Materials | Cart that survives log-in, real orders, prices always taken from the database |
| Order tracking | Progress steps, delivery code, updates by itself |
| Customer account | Job progress, compare and accept quotes, pay, completion code, rating, orders |
| Fundi portal | Matching jobs, accept or send a quote, active job, finish with the code, earnings |
| Shop portal | Confirm, send, deliver with the code, reject, stock on/off, prices, add products |
| Admin | Real numbers and charts, approve or reject, payments, search, log out |
| New pages | FAQ, Contact, Privacy, Terms, and friendly 404 and error pages |
| Finishing touches | KoFi icon, link preview picture, page titles, smooth loading |

### Safety
- Only the right person sees a code. Fundis and shops must ask the customer for it.
- After 5 wrong codes, there is a 15-minute wait, so nobody can guess a code.
- A fundi sees a customer's address and phone number only after getting the job.
- Log-in limits now allow a whole room on one Wi-Fi. Before, about 10 tries per minute for
  everyone together would have blocked your audience.

---

## 4. Test checklist

Start with `npm run dev`, then open http://localhost:3000.

### Without logging in
- [ ] Home: search "tap", and you see "Fix a leaking tap"
- [ ] Services: choose Plumbing, then search for something silly, and you see "Get a free quote"
- [ ] Every link in the header and footer opens a page
- [ ] Open `/hello`, and you see the friendly "We can't find this page"
- [ ] Send a fundi application on `/join` and a shop application on `/partners`
- [ ] Open the site on your phone

### Customer (789 001 122)
- [ ] Book "Fix a leaking tap". It appears under My jobs
- [ ] Cancel that booking
- [ ] Ask for a quote on `/quote`
- [ ] Compare the two quotes for "Repaint living room and two bedrooms" and accept one
- [ ] Press Pay, then "Use my number", then "Confirm number"
- [ ] Materials: choose a shop, add products, place the order, see the delivery code
- [ ] Rate a finished job

### Fundi (781 112 233)
- [ ] See job offers for plumbing in the right areas
- [ ] Accept "Fix a toilet"
- [ ] Send a quote for "Replace bathroom pipes"
- [ ] Start a job and type a wrong code: it is refused
- [ ] Type the customer's code (from the customer's account): the job is done

### Shop (785 550 101)
- [ ] Confirm an order, then press "Driver has left"
- [ ] Type the customer's delivery code: the order is delivered
- [ ] Turn a product off. On `/materials` it now says "Out of stock"
- [ ] Change a price and add a product

### Admin (your number)
- [ ] Overview shows real numbers
- [ ] Fundis: approve Patrick Mugisha. Patrick can then log in and lands on the fundi portal
- [ ] Payments: press "Money received". The payment becomes "Held by KoFi"
- [ ] Jobs and orders: try the filters and the search
- [ ] Log out at the bottom of the sidebar

### What I tested
All these flows, on a **separate copy** of the database on your laptop, in the final production
version. I also opened every link as guest, customer, fundi and shop, and 45 admin pages, at phone,
tablet and laptop size: no broken links, no page wider than the screen, no errors from KoFi's own code.

On your **real** database I only did one thing: the test order you allowed (order **T784D2**,
Double wall socket, RWF 5,500). It is waiting at Amahoro Hardware.

**Not tested:** logging in with your real admin number, and the live site, because this version is
not online yet. Please check both after you push.

---

## 5. Demo script (about 5 minutes)

Keep four windows open: customer, fundi, shop, admin.

1. **Home page.** "Something broken? Get it fixed today." Show the fixed prices.
2. **Customer** → `/account`. Open "Repaint living room and two bedrooms", compare the two quotes and
   accept one. Say: *"The customer sees price, time and rating, side by side."*
3. Press **Pay**, "Use my number", "Confirm number".
4. **Admin** → Payments. Press **Money received**. Say: *"KoFi holds the money. Nobody can run away with it."*
5. **Fundi** → `/fundi`. Accept "Fix a toilet". The customer's address appears only now.
6. On "Fix a leaking tap", press **Start job** and type the code from the **customer** window.
   Say: *"No code, no payment. The customer stays in control."*
7. **Shop** → `/shop`. Confirm order T784D2, press "Driver has left", then type the customer's
   delivery code.
8. **Admin** → Overview. Show that the numbers changed, then approve a new fundi.

Each step can be done once per job. If you practise, book new jobs first so you have fresh ones.

---

## 6. Decisions I need from you

1. **Real payments.** MoMo and Airtel are not connected yet. Today the customer gives a number, KoFi
   staff collect the money by hand, and the admin marks it as received. Payouts and refunds are also
   sent by hand. Please tell your client this clearly. When can they open a MoMo business account?
2. **Can work start before payment?** Now it can, and the fundi and shop see a warning. Should it be blocked?
3. **The small label on the home photo.** You approved "Pay with MoMo after the job". I changed it to
   "MoMo, held until it's done", because the customer pays before the work. Is that OK?
4. **Contact details.** Which Rwandan phone and WhatsApp number? Does `hello@kofi.rw` exist?
5. **Privacy and Terms.** I wrote simple, honest texts. The client, and ideally a lawyer, should read them.
6. **"We call you within 3 working days".** This is on both application forms. Can the client keep this promise?
7. **SMS.** Needed before real customers use KoFi (Africa's Talking, costs money).
8. **Visitor numbers.** I removed the invented visitor charts from admin. Real ones are in Vercel →
   Analytics. Turn it on there, or the browser shows one small "script not found" message.
9. **Files no page uses any more.** Safe to delete if you agree: `src/data/analytics.ts` and
   `src/data/materials.ts`. Keep `src/data/sample.ts`, because the seed needs it.

No database structure changes, new libraries or paid services were needed.

---

## 7. Put it online

```
git add .
git commit -m "Finish all KoFi pages, dashboards and design"
git push
```

Then wait for Vercel to finish, open https://kora-fix.vercel.app and go through section 4 quickly.
