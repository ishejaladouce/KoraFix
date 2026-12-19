# KoFi: what changed, how to test it, and how to present it

The new design is finished, and everything on the site is now typed in by real people:
the admin adds services, shops add products, customers write reviews.

**Do things in this order:**

1. Update the database (section 1, already done)
2. Test with the sample data (section 4)
3. Put it online (section 2)
4. Run the clean-up script (section 5)
5. Enter the real data (section 6)
6. Practise the demo (section 7)

---

## 1. The database is up to date ✅

You already ran both updates, and Prisma said "Database schema is up to date!".
The newest features (languages, light mode, sign up, all fundis) need **no** database change.

If the home page ever says "Something went wrong" after an update: stop the site (Ctrl + C), run
`npx prisma generate`, then `npm run dev`.

---

## 2. Put it online

Run `npm run build` once. If it passes:

```
git add .
git commit -m "Redesign KoFi, add languages, light mode, sign up, reviews and test payments"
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

## 3. What changed and why

### The data
| New | Why |
|---|---|
| **Admin → Services**: add, edit, price and hide services | Home and Services only show what the admin added |
| **Shop portal → My products**: add, edit, delete, in stock | Each shop looks after its own shelf |
| **Reviews**: stars, a comment, "Keep my name private" | Only a customer with a finished job can write one, so every review is real |
| **A public page for each fundi** with skills, average and reviews | Customers see who is coming. It never shows a phone number |
| **MoMo and Airtel payment flow, in test mode** | The whole flow works with practice money, ready for the real account |
| **Friendly empty pages**: "Services coming soon", "Be the first to review" | The site looks finished even before there is data |
| **Clean-up script** | Removes all sample data in one go |

A product that was already ordered disappears from the shop when you delete it, but old orders still
show it. A hidden service keeps its old bookings.

### Languages, light mode and accounts
| New | Where |
|---|---|
| **English, French, Kiswahili and Norwegian** for the whole site | The small language button in the top menu (phone and laptop), and at the bottom of the admin menu |
| **Dark and light** | The same menu. Light swaps black and white everywhere |
| **Create an account** | "Sign up" in the top menu. Name, phone, code, done |
| **Our fundis**: a page with every verified fundi | Top menu. Filter by skill |
| **Write a review on a fundi's page** | Open a fundi. Customers with a finished job write it there. Others see how they can |

The choice of language and look is remembered on each person's own phone or laptop.

**Good to know about the languages:**
- All words of the website are translated. Words that people type (names, reviews, quotes) stay as they wrote them.
- The sample services and products are translated too. A **new** service or product shows exactly as the
  admin or shop typed it, in every language.
- I wrote the translations. Ask someone who speaks French, Kiswahili and Norwegian well to read the main
  pages before the presentation. To change a sentence, open `src/i18n/words`: each line has the English,
  then French, Kiswahili and Norwegian.

### The design
- Black and white only (dark first, light if you choose it), with greys, thin lines, a light film grain and soft dots. No beige.
- Big headings, numbered sections, black-and-white photos, small calm movements.
- People who turn off animations on their phone see no movement.
- Home page picture: the photo is seen through five windows that form a house, with the KoFi roof above.
- Home page: search, what we fix, how it works, why KoFi, reviews, join us, footer.
- Every other page and all dashboards have the same style, on phone, tablet and laptop.
- New KoFi icon and new picture when you share the link.

### Small fixes
- The +47 number is gone. The site shows only the email until you add a Rwandan number.
- Privacy and FAQ now explain the reviews.

---

## 4. Test checklist (with the sample data)

Run `npm run dev` and open http://localhost:3000. The log-in code appears in the terminal.

| Who | Phone number | Opens |
|---|---|---|
| Customer: Isheja Ladouce | **789 001 122** | `/account` |
| Fundi: Jean Bosco Habimana | 781 112 233 | `/fundi` |
| Shop: Amahoro Hardware | 785 550 101 | `/shop` |
| Admin | your number (ADMIN_PHONE) | `/admin` |

### Everyone
- [ ] Open the language menu, choose Français, and walk through a few pages. Try Kiswahili and Norsk too
- [ ] Choose **Light**, then **Dark**. Close the browser and open it again: your choice is still there
- [ ] **Sign up** with a number that is not in KoFi yet. The code is shown on the page
- [ ] **Our fundis** → filter by skill → open a fundi

### Admin
- [ ] Services → **Add a service**, for example "Hang a door", Carpentry, 18,000
- [ ] It is on the home page and on Services
- [ ] **Edit** the price. The website shows the new price
- [ ] Turn it to **Hidden**. It is gone from the website
- [ ] Fundis and Shops: approve or reject an application
- [ ] Payments: practice payments have a "Test" label
- [ ] After a shop rejects a paid order, press **Refund customer**

### Shop
- [ ] My products → **Add a product**. It is on `/materials`
- [ ] **Edit** the price, and turn "In stock" off and on
- [ ] **Delete** a product
- [ ] Confirm an order, press "Driver has left", and type the customer's delivery code

### Customer
- [ ] Book a service, then cancel it
- [ ] Ask for a quote, compare quotes, accept one or decline one
- [ ] Press **Pay**, choose a number, **Send request**. A pretend phone appears: press **Approve**
- [ ] Try **Decline** too. It says nothing was paid, and you can try again
- [ ] Account → **How did it go?** Give stars, write a comment, press **Send review**
- [ ] Or open your fundi under **Our fundis** and write the review there
- [ ] The review is on the home page and on the fundi's page
- [ ] Do another one with **Keep my name private**. It is signed "A KoFi customer"
- [ ] Order materials and follow the order

### Fundi
- [ ] Accept a job, or send a quote
- [ ] Start a job and type the customer's code to finish it. A paid job is paid out by itself
- [ ] Press **See my public profile** and read the reviews

### What I tested, and what I did not
I tested these flows in the final production version, with a **separate test database** on your laptop.
I also opened the pages at phone, tablet and laptop size, in all four languages, and checked the main pages in light mode.
Nothing in your real database was changed.

**Not tested:** logging in on your real database, your own admin number, the live site,
and the clean-up script itself. I did not run the script, as you asked. I tried the same delete steps
on the test database: only the admin stayed.

---

## 5. The clean-up script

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

## 6. Real data to enter before the presentation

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

## 7. Demo script (5 minutes)

**Before:** log in as customer, fundi, shop and admin in four different browsers or private windows.
You stay logged in for 30 days.

| Time | Window | Do | Say |
|---|---|---|---|
| 0:00 | Home | Scroll slowly. Move over "What we fix" | "Something broken at home? KoFi sends a verified fundi at a fixed price." |
| 0:30 | Home | Open the language menu: Français, Kiswahili, then Light and back | "Everyone uses KoFi in their own language." |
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

## 8. Good to know, and questions for the client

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
