# KoFi: how to update, test and present it

**Do things in this order:**

1. Update the database (section 1). **This comes first: without it, log-in does not work.**
2. Test on your laptop (sections 3 to 6)
3. Put it online (section 2)
4. Run the clean-up script (section 8)
5. Enter the real data (section 9)
6. Record the video (section 7) and practise the live demo (section 10)

---

## 1. Update the database (one time)

To be able to suspend someone, KoFi needs one new column: `suspended` on the users, which starts as "no" for
everyone. The update only **adds** this column. It deletes and changes nothing.

Stop the site (Ctrl + C), then run:

```
npx prisma migrate deploy
npx prisma generate
npm run dev
```

It should say that `20261219200000_user_suspended` was applied. The laptop and the live site share one database,
so you do this only once. The live site you have now keeps working after it.

---

## 2. Put it online

Only after section 1:

```
npm run build
```

If it passes:

```
git add .
git commit -m "Add roles and user management, demo page, Kinyarwanda and French"
git push
```

Wait for Vercel to finish, then open https://kora-fix.vercel.app.

### Settings for the demo on the live site

On your laptop both are already on. On the live site they are **off** until you switch them on.

| Name | Value | What it does |
|---|---|---|
| `PAYMENTS_MODE` | `test` | Payments work with practice money |
| `SHOW_SIGNUP_CODE` | `true` | A new person sees their code on the sign-up page, because SMS is not connected yet |

1. Vercel → your project → Settings → Environment Variables
2. Add the two names and values above, then Save
3. Deployments → the newest one → Redeploy

**Remove both before real customers use KoFi.**
- Without `PAYMENTS_MODE`, staff collect and record the money by hand.
- While `SHOW_SIGNUP_CODE` is on, anyone can make an account with a phone number that is not theirs, if
  that number is new to KoFi. The code is never shown for a number that already has an account, for a
  fundi or shop that applied, or for the admin. So nobody can open someone else's account with it.

---

## 3. The 5 types of users

| Who | How they get access | Where they land | What they can open |
|---|---|---|---|
| **Visitor** | No account | Home | Home, services, materials, fundis and reviews, demo, FAQ, contact, join, partners, privacy, terms |
| **Customer** | Signs up with a phone number and a 6-digit code, then gives a name | `/account` | All of that, plus quotes, bookings and their own orders |
| **Fundi** | Applies on `/join`. **An admin approves.** Logs in with the same number | `/fundi` | Their own job offers, jobs and quotes |
| **Shop** | Applies on `/partners`. **An admin approves.** Logs in with the same number | `/shop` | Their own products and orders |
| **Admin** | The ADMIN_PHONE number, or a customer that an admin makes staff | `/admin` | Everything in the admin area |

- Every new account is a customer. Only an admin can change that.
- A fundi or shop that is **waiting** or **not approved** sees a page that explains it, with your contact details.
  They can still book as a customer.
- Fundis, shops and staff can also book for their own home. That is why `/account` works for everyone who is logged in.
- **Admin → Users** is new: suspend someone, let them back in, make a customer staff, or take that away.
  Nobody can change their own account there, or the owner's (ADMIN_PHONE).
- A suspended person is logged out at once and can't log in. Their fundi page or shop disappears from the website.

---

## 4. Security checklist

Use a private window for each person. Open the address yourself, at the top of the browser.

| Open | Visitor | Customer | Fundi | Shop | Admin |
|---|---|---|---|---|---|
| `/admin` | log in | no access | no access | no access | ✅ |
| `/fundi` | log in | no access | ✅ | no access | no access |
| `/shop` | log in | no access | no access | ✅ | no access |
| `/account` | log in | ✅ | ✅ | ✅ | ✅ |

- [ ] As a visitor, press **Get a quote**. You log in first, and then you are back on the quote page
- [ ] Sign in with a new number on **Log in**. "Complete your profile" comes first. Try to open `/account` without a name: it sends you back
- [ ] Apply on `/join` with a new number, then log in with it. You see "Your application is being reviewed"
- [ ] With that same person, open `/fundi`. You can't reach it
- [ ] Admin → Fundis → **Approve** them. They refresh, and `/fundi` opens
- [ ] Reject someone else. They see "Your application was not approved" and how to contact you
- [ ] Admin → Users → **Suspend** a customer. They are logged out, and log-in says the account is suspended
- [ ] **Let back in**. They can log in again
- [ ] The top menu is different for a customer, a fundi, a shop and an admin

---

## 5. Test the demo page and the languages

### The demo page
- [ ] Home → **Watch the 3-minute demo**. It is also at the bottom of every page: "See how KoFi works"
- [ ] It plays by itself, about 3 minutes in all. Try **Pause**, the two arrows and the thin bars
- [ ] Press Customer, Fundi, Shop and Admin
- [ ] Open it on your phone
- [ ] If a phone or laptop is set to "reduce motion", it waits until you press **Play**

### The languages
Press **EN · RW · FR** at the top. They are also in the phone menu, at the bottom of the page and in the admin area.

- [ ] For each language, open: home, one service, demo, FAQ, log in, account, and one dashboard
- [ ] Refresh the page, then log out and in. The language stays
- [ ] Leave a form empty and send it. The error is in your language too
- [ ] Names, reviews, services and products stay exactly as people typed them
- [ ] Prices look like "RWF 8,000" in every language

---

## 6. Test the rest

The log-in code appears in the terminal.

| Who | Phone number |
|---|---|
| Customer: Isheja Ladouce | 789 001 122 |
| Fundi: Jean Bosco Habimana | 781 112 233 |
| Shop: Amahoro Hardware | 785 550 101 |
| Admin | your number (ADMIN_PHONE) |

- [ ] **Admin:** add a service, edit its price, hide it. Look at the website each time
- [ ] **Shop:** add, edit and delete a product. Confirm an order, then type the customer's delivery code
- [ ] **Customer:** book a service and cancel it. Ask for a quote, compare, accept one
- [ ] **Customer:** Pay → **Send request** → **Approve** on the pretend phone. Try **Decline** too
  - Every step shows a message and **Your next step**: request sent → approve (with the time left) → processing → KoFi holds it → fundi or shop is paid
  - Keep the fundi open in a second window: "The customer has paid. You can go." appears by itself within 15 seconds
  - Let one request run out (3 minutes): it says why, and offers **Try again**
- [ ] **Fundi:** accept a job, start it, type the customer's code to finish it
- [ ] **Customer:** give stars and a comment. The review is on the home page and on the fundi's page
- [ ] Press the sun or moon at the top: light and dark

### What I tested, and what I did not
I tested with the final version of the site and a **separate test database** on your laptop: every page rule as every
type of user, sending the private actions as the wrong user, the new steps at log-in, one full payment, and the pages of every role in
Kinyarwanda and French at phone, tablet and laptop size.

**Not tested:** your real database, your own admin number, the live site and the clean-up script.

---

## 7. Record the demo video (3 minutes)

**Before:** log in as customer, fundi, shop and admin in four browser windows. Prepare a quote request with 2 quotes,
and a new order at the shop. Close other tabs and turn off notifications.

**Win + Alt + R** starts and stops the recording. Windows saves it in Videos → Captures. It records one window, so
record each person separately and put the parts together in Clipchamp (it comes with Windows 11).

| Time | Who | Do | Say |
|---|---|---|---|
| 0:00 | Visitor | Home page, scroll slowly | "Something broken at home? KoFi sends a verified fundi." |
| 0:15 | Customer | Sign up with a phone number and the code | "You only need your phone." |
| 0:30 | Customer | Open a fixed-price service, then the quote page | "Book a fixed price, or ask for quotes." |
| 0:45 | Customer | Accept a quote, pay, approve | "KoFi holds the money until the job is done." |
| 1:05 | Fundi | Show a job offer, send a quote | "Fundis see jobs near them and send their price." |
| 1:25 | Fundi | Type the customer's code, finish the job | "The right code releases the payment." |
| 1:40 | Customer | Give 5 stars and a comment | "Every review comes from a real job." |
| 1:55 | Shop | Add a product, confirm an order | "Local shops sell the materials." |
| 2:15 | Shop | Type the delivery code | "Delivered, and paid." |
| 2:25 | Admin | Approve a fundi, add a service | "Our team checks everyone first." |
| 2:45 | Admin | Overview and payments | "Every job, order and payment in one place." |
| 2:55 | Visitor | Home page, press RW | "KoFi. Your home, in good hands." |

Save the video as `public/videos/kofi-demo.mp4` (make the `videos` folder first). Keep it under 50 MB. Then run
`npm run build`, commit and push. It appears above the walkthrough by itself.

---

## 8. The clean-up script

**When:** once, after testing and after the new version is online, but **before** you type real data.

```
npx tsx scripts/clean-sample-data.ts
```

1. It checks that the account with ADMIN_PHONE exists and is an admin. If not, it stops.
2. It shows how many services, fundis, shops, jobs and users it will delete.
3. It waits until you type `DELETE` in capital letters. Anything else stops it.

**Be careful:**
- It deletes **everything** except your admin account: services, fundis, shops, products, jobs,
  quotes, orders, payments, reviews and users. Also real data, if you already added some.
- The laptop and the live site share one database, so both become empty.
- It can't be undone. If you want a safety copy, first make a branch in Neon
  (Neon → your project → Branches).
- Never run the old seed again after this. It would mix sample people with your real data.

The live site can show old content for about a minute. Refresh the page.

---

## 9. Real data to enter before the presentation

The order matters, because a job only goes to fundis with the right **skill** and **area**.

1. **Contact details** in `src/lib/contact.ts`: the Rwandan phone number and the social media links
   (look for TODO). Check the email and the hours. Then commit and push again.
2. **Services** (admin): about 8 to 10, in at least 4 categories. The home page
   shows your categories, with the lowest price of each.
3. **Fundis**: 3 to 5 people apply on `/join` with their real phone number. Approve them in Admin → Fundis.
4. **Shops**: 1 or 2 shops apply on `/partners`. Approve them. They log in and add 6 to 10 products each.
5. **Finished jobs with reviews**: 2 or 3 real ones, so the review section is not empty. Book as a
   customer, accept as the fundi, finish with the code, then write the review. Please don't invent
   reviews. "Be the first to review" also looks good.
6. **For the demo**: one quote request with 2 quotes from different fundis, one job that a fundi has
   accepted and that is paid, and one new order at a shop.

Every person needs their own Rwandan number. New customers see their code on the sign-up page (section 2).
For fundis, shops and everyone who logs in again: until SMS is connected, you read the codes for them in
the terminal, or on the live site in Vercel → Logs (search for `Login code`).

---

## 10. Live demo script (5 minutes)

**Before:** log in as customer, fundi, shop and admin in four different browsers or private windows.
You stay logged in for 30 days.

| Time | Window | Do | Say |
|---|---|---|---|
| 0:00 | Home | Scroll slowly. Move over "What we fix" | "Something broken at home? KoFi sends a verified fundi at a fixed price." |
| 0:30 | Home | Press RW, then FR, then EN. Press the sun for light, and back | "KoFi speaks Kinyarwanda, French and English." |
| 0:50 | Admin | Services → add one live. Refresh the home page | "The team controls every service and price. No programmer needed." |
| 1:30 | Customer | Open the quote request, compare, accept one | "Price, time and reviews, side by side." |
| 2:10 | Customer | Pay → Use my number → Send request → Approve on the pretend phone | "The customer approves on their own phone. This is a test: no real money moves." |
| 2:40 | Customer | Point at "Held by KoFi" | "KoFi holds the money, so both sides are safe." |
| 2:50 | Fundi | Start the paid job, type the customer's code | "The right code pays the fundi by itself. No code, no payment." |
| 3:30 | Customer | How did it go? → 5 stars and a comment | "Only real customers can write a review." |
| 4:00 | Home | Refresh and show the new review | "And it is public straight away." |
| 4:15 | Shop | Confirm the order | "Materials come from local partner shops." |
| 4:40 | Admin | Overview | "One place to see jobs, orders and money." |

Each step works once per job. After practising, prepare a new job for the real presentation.
**If you want to show sign up live:** use a Rwandan number that is not in KoFi yet, and open a private window.

If something goes wrong, refresh the page. If the internet is slow, stay on the home page and talk.

---

## 11. Good to know, and questions for the client

1. **No real money moves yet.** Payments work in test mode only. For real payments, the client must:
   - choose one company that covers both MTN MoMo and Airtel Money in Rwanda, and open a business account
   - ask for both directions: receiving from customers, and sending to fundis and shops
   - ask about prices, and if holding customers' money needs permission from the National Bank of Rwanda
   - decide if KoFi keeps a commission. Today the fundi or shop gets the full amount

   Then I connect that company in `src/lib/payments.ts`. The pages stay the same.
2. **SMS is not connected.** The client needs an account with an SMS company, like Africa's Talking. It is needed before real customers use KoFi.
3. **Contact details.** Which phone number and social pages? Does `hello@kofi.rw` exist? Are the hours
   "Every day, 8:00–18:00" right?
4. **Categories are a fixed list** (Plumbing, Electrical, Painting, Tiling, Masonry, Carpentry, Other),
   because they must match the fundis' skills. I can add more.
5. **Photos.** The new ones are free to use (public domain). Real photos of KoFi fundis in Kigali would
   be even better. The photo at the top of the home page is small, so a larger one would look sharper.
6. **Privacy and Terms** are simple texts. The client, and ideally a lawyer, should read them.
7. **Files that no page uses:** `src/data/analytics.ts` and `src/data/materials.ts`. You can delete them.
   Keep `src/data/sample.ts` and `src/data/services.ts`, because the old seed uses them.
8. **Old translation files.** The site no longer uses the old translator or its four languages (Kiswahili and
   Norwegian left the menu). I deleted nothing. If you want to tidy up:

   ```
   git rm src/components/translator.tsx src/i18n/translate.ts src/i18n/use-translate.ts src/i18n/page-translator.ts
   git rm -r src/i18n/words
   ```

---

## 12. Texts to double-check

All texts are in three files, with the same English text on the left:
`src/i18n/en.ts`, `src/i18n/rw.ts` (Kinyarwanda) and `src/i18n/fr.ts` (French).
To change a sentence, change only the part on the **right**. Keep every `{}`: a name or number goes there.

I wrote the Kinyarwanda and the French myself, and no native speaker has read them yet. Please read all of `rw.ts`. The comments
in the file show which page each part belongs to. Start with these, because people see them most or because I had to choose a word:

| English | Kinyarwanda | Question |
|---|---|---|
| Something broken? Get it fixed today. | Hari icyangiritse? Gikoreshe uyu munsi. | Does it sound natural as a big title? |
| Get a quote / Quotes | Saba igiciro / Ibiciro | Or do people say "devis"? |
| Fixed price | Igiciro kizwi | Clear that the price will not change? |
| Book a fix / My bookings | Saba fundi / Ibyo nasabye | |
| Order | Komande | |
| Fundis | Ba fundi | |
| Verified fundi | Fundi wagenzuwe | |
| Your completion code | Kode yawe yo kurangiza akazi | |
| Your delivery code | Kode yo kwakira komande | |
| KoFi holds the money | KoFi ibika amafaranga | Does it feel safe? |
| Your application is being reviewed | Ubusabe bwawe buracyasuzumwa | |
| Your account is suspended | Konti yawe yahagaritswe | Polite enough? |
| Reviews | Ibitekerezo | |
| Join as a fundi | Ba fundi wa KoFi | "Ba" here means "become". Clear? |
| Suspend / Cancel | Hagarika / Hagarika | The same word for both. Is that a problem? |
| Pause / Play (demo) | Hagarara / Tangira | |
| Plumbing, Masonry, Carpentry | Amazi n'amatiyo, Ubwubatsi, Ububaji | |

Also: the site says "wowe" (ukeneye, hitamo), not "mwebwe". A few sentences use "murakoze".

| English | French | Question |
|---|---|---|
| Fundi | Fundi | We never say "artisan" or "réparateur". Good for Kigali? |
| Get a quote | Demander un devis | |
| Your completion code | Votre code de fin | Clear? |
| Suspend / Let back in | Suspendre / Réactiver | |
| Make staff | Nommer dans l'équipe | |
| You are approved! | Vous êtes accepté ! | |

Also read Privacy and Terms in both languages, because they are promises to your users.

## Demo night

1. Run `npx tsx scripts/demo-data.ts` and type DEMO. It keeps your admin, removes everything else and adds the demo (fundis with reviews, two shops, demo accounts).
2. On Vercel, add `DEMO_LOGIN=true` (plus `PAYMENTS_MODE=test`), then redeploy.
3. On the log-in page, tap Customer, Fundi, Shop or Admin. No code needed.
4. What to show: Customer pays for "Unblock a drain" and compares two quotes. Fundi Jean Bosco gets paid, starts and finishes with the code, accepts "Fix a toilet" and writes a quote. Shop confirms Aline's order and delivers with the code. Admin approves Theogene. Theogene then logs in with his number (780 000 207, code in the logs), pays the RWF 3,000 monthly fee and appears in the fundi list.
5. AFTER the presentation: delete `DEMO_LOGIN` on Vercel and redeploy. While it is on, anyone with the link can open the demo accounts.

## Turning on SMS (log-in codes by text)

1. Create a free account at africastalking.com. Test first with the username `sandbox` (free, texts go to their simulator).
2. On Vercel (and in .env on the laptop) add `AT_USERNAME`, `AT_API_KEY` and, once approved, `AT_SENDER_ID` (for example KoFi). Redeploy.
3. Log in with a real phone: the code arrives by SMS. The on-screen sign-up code switches off by itself. Demo accounts still open with one tap and get no text.
