/*
  Every text of KoFi, in English. English is also the key: t("Log in") finds
  "Log in" here, "Injira" in rw.ts and "Se connecter" in fr.ts.

  New or changed text? Change it here, in rw.ts and in fr.ts. TypeScript shows an
  error until all three files have it.
  "{}" is replaced by a name or a number. "{1}" and "{2}" choose which one, when a
  language needs another order.
*/
const texts = [
  // pages: account
  "My account",
  "Hello, {}",
  "Book a fix",
  "You have {} to compare.",
  "{} quote",
  "{} quotes",
  "Here is what's happening with your jobs.",
  "Your jobs, quotes and orders in one place.",
  "Your application is being reviewed",
  "Your application was not approved",
  "Active jobs",
  "Requested or in progress",
  "Quotes",
  "Waiting for your answer",
  "Deliveries",
  "Orders on the way",
  "Jobs done",
  "Finished with KoFi",
  "How did it go?",
  "Your review helps other homes in Kigali choose.",
  "My jobs",
  "Nothing to fix right now",
  "See fixed prices",
  "Get a quote",
  "When something breaks, book a verified fundi in two minutes.",
  "My material orders",
  "No orders yet",
  "See materials",
  "Need paint, pipes or tiles? Order from checked shops and we deliver.",
  "Past jobs",
  "My details",
  "Phone number",
  "You log in with this number.",
  "{} item",
  "{} items",

  // pages: admin/analytics
  "Analytics",
  "What customers book, where they live and how they pay.",
  "Average rating",
  "No ratings",
  "From {}",
  "{} customer rating",
  "{} customer ratings",
  "Completed",
  "None yet",
  "Of jobs that have ended",
  "Customers",
  "Who booked a job",
  "Came back",
  "Booked more than once",
  "Top services",
  "Number of bookings",
  "Busiest areas",
  "Number of jobs",
  "Best-selling materials",
  "Value of orders",
  "Busiest fundis",
  "How customers pay",
  "Money received",

  // pages: admin/fundis
  "Fundis",
  "Check the ID and skills first. Approving opens their fundi portal.",
  "Search fundis",
  "No fundis yet",
  "Share the “Join as a fundi” page. New applications appear here for you to check.",
  "Fundi",
  "Skills",
  "Areas",
  "Experience",
  "Rating",
  "Status",

  // pages: admin/jobs
  "Jobs",
  "Quick fixes and quote requests from customers.",
  "Search jobs",
  "No jobs yet",
  "When a customer books a repair or asks for a quote, it appears here.",
  "Job",
  "Customer",
  "Visit",
  "Price",
  "Quote",
  "Quick fix",
  "Not yet",
  "Not set",

  // pages: admin/layout
  "Admin",

  // pages: admin/orders
  "Orders",
  "Materials that customers order from partner shops.",
  "Search orders",
  "When a customer orders materials, you can follow it here.",
  "Order",
  "Shop",
  "Delivery",
  "Total",

  // pages: admin
  "Overview",
  "Everything happening on KoFi right now.",
  "Start here: add your services",
  "Customers can book as soon as the first one is on the website.",
  "Add services",
  "Money held",
  "Safe until jobs are done",
  "Paid out",
  "To fundis and shops",
  "Open jobs",
  "Not finished yet",
  "Open orders",
  "Not delivered yet",
  "Money through KoFi",
  "Payments received per week, last 7 weeks",
  "Received",
  "Needs your attention",
  "All done. Nothing is waiting for you.",
  "Jobs per week",
  "By visit date, up to next week",
  "Latest jobs",
  "No jobs yet.",

  // pages: admin/payments
  "Payments",
  "KoFi holds {} and has paid out {}.",
  "Search payments",
  "No payments yet",
  "Payments appear here as soon as a customer gives their number.",
  "For",
  "Amount",
  "Method",
  "Next step",
  "Payments and payouts happen by themselves, with practice money. You press the button for refunds. If you moved money yourself, record it by hand.",
  "Money moves by hand until MoMo and Airtel Money are connected. First move the money on the phone, then record it here.",

  // pages: admin/services
  "Services",
  "The fixed-price repairs that customers can book. Hide one to take it off the website.",
  "Search services",

  // pages: admin/shops
  "Shops",
  "Partner hardware shops. Approving opens their shop portal.",
  "Search shops",
  "No shops yet",
  "Share the “Partner shops” page. New applications appear here for you to check.",
  "Location",
  "Delivers to",
  "Activity",
  "{} product",
  "{} products",
  "{} order",
  "{} orders",
  "Approved",

  // pages: admin/users
  "Users",
  "Everyone with an account. Suspend someone to keep them out of KoFi.",
  "Search users",
  "No users yet",
  "People appear here as soon as they log in for the first time.",
  "Person",
  "Type of account",
  "Joined",
  "Action",
  "No name yet",
  "Suspended",
  "Can't be changed",

  // pages: application
  "Your application",
  "We could not approve it this time. Contact us if you think this is a mistake, or if you have new documents.",
  "We are checking your ID and skills, and will call you within 3 working days. Once you are approved, your job offers open here.",
  "We are checking your shop, and will call you within 3 working days. Once you are approved, you can add your products here.",
  "Sent",
  "In review",
  "Questions? Talk to us:",
  "Book a repair",
  "My bookings",

  // pages: contact
  "Contact us",
  "Talk to the KoFi team in Kigali.",
  "Contact",
  "Talk to a person",
  "Tell us what you need. If it is about a booking or an order, have its reference ready.",
  "Looking for a quick answer? Read the",
  "questions and answers",

  // pages: demo
  "See how KoFi works",
  "A 3-minute tour of KoFi for customers, fundis, shops and staff.",
  "3-minute demo",
  "Four short stories: the customer, the fundi, the shop and the KoFi team.",
  "Video: how KoFi works",
  "Ready to try it?",
  "Join as a fundi",

  // pages: error
  "Something went wrong",
  "Try again",
  "Get help",
  "Sorry, this page had a problem. Please try again. If it keeps happening, tell us.",

  // pages: fundi
  "Fundi portal",
  "We are checking your details",
  "Contact KoFi",
  "We check your ID and your skills first. When you are approved, job offers appear here.",
  "Talk to us if you think this is a mistake or if you have new documents.",
  "See my public profile",
  "{} in {}",
  "{} rating",
  "Team of {}",
  "Earned",
  "From finished jobs",
  "Held for you",
  "Released when you finish",
  "Job offers",
  "In your areas now",
  "With KoFi",
  "No active jobs",
  "Accept an offer below and it will appear here.",
  "When you get a job, the address and phone number appear here.",
  "New jobs that match your skills and areas.",
  "No new offers right now",
  "Keep this page open. New jobs appear by themselves.",
  "Quotes I sent",
  "{} day",
  "{} days",
  "You were chosen",
  "Waiting for the customer",
  "Not chosen",
  "Finished jobs",

  // pages: fundis
  "Our fundis",
  "Meet the verified fundis of KoFi in Kigali. See their skills, areas and real customer reviews.",
  "Meet the hands behind the work",
  "We check every fundi's ID and skills. Open a profile to read real reviews, or write your own.",

  // pages: fundis/[id]
  "Fundi profile",
  "Skills, areas and real customer reviews of a verified KoFi fundi.",
  "All fundis",
  "ID and skills",
  "Checked before the first job",
  "Works in",
  "Team",
  "Works alone",
  "Verified by KoFi",
  "{} review",
  "{} reviews",
  "No reviews yet",
  "{} job done",
  "{} jobs done",
  "New on KoFi",
  "See prices and book",
  "Get a free quote",
  "Read reviews",
  "What {} can fix",
  "Fixed prices. Your booking goes to every verified fundi with the right skill in your area, and the first to accept takes the job.",
  "Work like this has no fixed price yet. Describe it, and verified fundis send you theirs.",
  "Something else? Ask for a free quote",
  "Checked by KoFi",
  "Reviews",
  "Only customers with a finished job can write here.",
  "Be the first to review",
  "No customer has rated {} yet. After a finished job, your review appears here.",

  // pages: help
  "Questions and answers",
  "How booking, payment, quotes and materials work on KoFi.",
  "Booking a repair",
  "How do I book a fundi?",
  "Choose a service, pick a day and time, and add your address. Verified fundis in your area see the job, and the first one who accepts it is yours. Follow everything in your account.",
  "What if my job is not in the list?",
  "Describe the work, and fundis send you their prices. You compare them and accept the one you like.",
  "Can I cancel?",
  "Yes, for free, until a fundi accepts your job. Use the Cancel button in your account. After that, contact us and we will help.",
  "Are materials included in the price?",
  "No. The price is for the work. You can order paint, pipes, tiles and tools from our partner shops, with delivery.",
  "Payment and safety",
  "When do I pay?",
  "After a fundi accepts your job, or after you accept a quote. You pay with MTN MoMo or Airtel Money. Booking itself is free.",
  "How is my money protected?",
  "KoFi holds your payment while the fundi works. The money is only released to the fundi when you share your completion code.",
  "What is the completion code?",
  "Four digits that you find in your account when a fundi takes your job. Give them to the fundi only when you are happy with the work. Materials have their own delivery code for the shop.",
  "How do you check fundis?",
  "We look at every application, check the person's ID and skills, and only then approve them. After each job, the customer rates the work.",
  "Are the reviews real?",
  "Yes. Only a customer whose job is finished can write one. You can keep your name private if you like.",
  "Something is not right with the work. What now?",
  "Do not share your code yet, and contact us. We hold the money while we look for a solution with you and the fundi.",
  "Fundis and shops",
  "How do I become a KoFi fundi?",
  "Send your application. It takes about 2 minutes and is free. We call you to check your ID and skills. Once you are approved, log in with the same phone number to see jobs.",
  "Can my shop sell on KoFi?",
  "Yes, if it is a hardware shop in Kigali. You add your own products and prices, and choose where you deliver and for how much.",
  "Become a partner",
  "When do fundis and shops get paid?",
  "The payment is released when the customer's code is entered: the completion code for a job, or the delivery code for an order.",
  "Help",
  "How KoFi works, in simple words.",
  "Still have a question?",

  // pages: join
  "Get repair jobs near you in Kigali, with clear prices and safe payment.",
  "For fundis",
  "Good work deserves steady jobs",
  "Join the verified fundis of Kigali. It is free to apply.",
  "Jobs near you",
  "See jobs that match your skills, in the areas you choose.",
  "Safe payment",
  "KoFi holds the customer's money while you work. It is yours when the job is done.",
  "Build your name",
  "Every good job adds to your rating, so more customers choose you.",

  // pages: layout
  "KoFi — Trusted fundis in Kigali",
  "Book a verified fundi in Kigali at a fixed price. Your money is held safely until the job is done.",
  "Skip to content",

  // pages: loading
  "Loading",

  // pages: login
  "Log in",
  "Log in to KoFi with your phone number. No password needed.",

  // pages: materials
  "Materials",
  "Buy paint, pipes, cables and tiles from checked shops in Kigali, delivered to your home.",
  "Everything for the job, delivered",
  "Order from checked hardware shops in Kigali. The price you see is the price you pay.",

  // pages: no-access
  "This page is not for your account",
  "You don't have access to it. If you think you should, tell us and we will help.",
  "Go to my page",

  // pages: not-found
  "Page not found",
  "We can't find this page",
  "Back to home",
  "See services",
  "The link may be old or mistyped. Everything else still works.",

  // pages: orders/[id]/loading
  "Loading your order",

  // pages: orders/[id]
  "Track your order",
  "All orders",
  "My orders",
  "Order {} · {}",
  "{} doesn't have everything you need right now.",
  "Order from another shop",
  "Your delivery code",
  "Items",
  "Payment",

  // pages: home
  "Home repairs in Kigali",
  "Something broken?",
  "Get it",
  "fixed today.",
  "Verified fundis at fixed prices. KoFi holds your payment until the job is done.",
  "What needs fixing?",
  "Search",
  "Quick choices",
  "Describe it and get a free quote",
  "Watch the 3-minute demo",
  "What we fix",
  "One place for the whole house",
  "Every price is fixed and shown before you book.",
  "Services coming soon",
  "We are setting our fixed prices. Need something now? Describe it, and fundis send you their price.",
  "Work with us",
  "Experienced hands measuring a piece of wood",
  "Are you a fundi?",
  "Get jobs near you at clear prices, and know the money is waiting before you finish.",
  "Drill bits lined up in a hardware shop",
  "Partner shops",
  "Sell paint, pipes and tools to homes across Kigali. You set your prices and your delivery.",

  // pages: partners
  "Sell your building materials to homes across Kigali with KoFi.",
  "For hardware shops",
  "Sell to homes across Kigali",
  "Apply in 2 minutes. We check your shop, then you add your products.",
  "New customers",
  "Homeowners with a repair find your products and order online.",
  "You set the delivery",
  "Choose your areas, your fee and your delivery time.",
  "KoFi holds the customer's money and releases it when the order arrives.",

  // pages: privacy
  "Privacy",
  "What KoFi knows about you, why, and who sees it.",
  "Your information, handled with care",
  "What we keep, why we need it, and who can see it.",
  "What we keep",
  "Your phone number and name, so you can log in and we know who you are.",
  "The address, date and notes of your jobs and orders.",
  "The number you pay with, and the amount and status of each payment. We never ask for your MoMo or Airtel Money PIN.",
  "Ratings and reviews that you write.",
  "For fundis and shops: the details in your application, such as skills, areas and shop address.",
  "Who sees it",
  "Fundis who are looking for jobs see your area and the work, but not your full address.",
  "Only the fundi who takes your job sees your name, phone number and address.",
  "Only the shop that you order from sees your delivery details.",
  "Reviews are public. They show your first name, the repair and your area, or “A KoFi customer” if you keep your name private.",
  "Verified fundis have a public page with their short name, skills, areas and reviews. It never shows their phone number.",
  "KoFi staff can see bookings, orders and payments, to help you and solve problems.",
  "We do not sell your information.",
  "Cookies and statistics",
  "One cookie keeps you logged in.",
  "Your cart is saved on your own device until you order.",
  "Your language and your choice of dark or light are also saved on your own device.",
  "We count page visits with Vercel Analytics, which does not use cookies.",
  "Your choices",
  "You can change your name in your account.",
  "To see, correct or delete your information, write to",
  "or use our",
  "contact page",
  ". We may need to keep payment records if the law asks for it.",

  // pages: quote
  "Describe the job and verified fundis in Kigali will send you their prices.",
  "Bigger job? Compare prices first.",
  "For work without a fixed price, like painting a house or new pipes.",
  "Describe the job and where you are.",
  "Verified fundis near you send their prices.",
  "Compare, and accept the one you like.",
  "Pay safely. KoFi holds the money until the job is done.",

  // pages: services
  "Fixed-price repairs",
  "Fixed-price home repairs in Kigali by verified fundis.",
  "Fixed prices, no surprises",
  "Choose a common fix, pick a day, and a verified fundi comes to you.",
  "Loading services",

  // pages: services/[slug]
  "Service not found",
  "{} {}, fixed price in Kigali.",
  "All services",
  "Other quick fixes",
  "Materials are separate",
  "Need parts or paint?",
  "Order from a partner shop",

  // pages: shop
  "Shop portal",
  "We are checking your shop",
  "Your shop was not approved",
  "When your shop is approved, you can add products and receive orders here.",
  "Talk to us if you think this is a mistake.",
  "{} delivery for {} to {}",
  "New orders",
  "Waiting for you",
  "On the road",
  "With your driver",
  "Released on delivery",
  "From delivered orders",
  "Orders to prepare",
  "Confirm, send, then type the customer's code on delivery.",
  "All orders are done",
  "Keep this page open. New orders appear by themselves.",
  "Add your products below, so customers can order them.",
  "Past orders",
  "Order {} · {} · {} · {}",

  // pages: signup
  "Create your account",
  "Create a free KoFi account with your phone number. No password needed.",

  // pages: terms
  "Terms",
  "The simple rules for customers, fundis and shops on KoFi.",
  "The rules, in plain words",
  "By using KoFi, you agree to these rules.",
  "What KoFi does",
  "KoFi connects customers with fundis and hardware shops in Kigali.",
  "Fundis and shops are independent. They are responsible for their own work and products.",
  "We check fundis and shops before we approve them, and we can remove anyone who breaks these rules.",
  "For customers",
  "Give a correct address and phone number, and be there at the time you chose.",
  "The price of a quick fix covers the work that is described. Extra work needs a new agreement.",
  "You can cancel for free until a fundi accepts your job.",
  "Share your completion or delivery code only when you are satisfied. Sharing the code confirms the work or delivery and releases the payment.",
  "For fundis and shops",
  "Only accept jobs and orders that you can complete.",
  "Keep to the agreed price. Do not ask the customer to pay outside KoFi.",
  "Use the customer's phone number and address only for that job or order.",
  "Payments and problems",
  "Customers pay with MTN MoMo or Airtel Money. KoFi holds the money until the code confirms the job or delivery.",
  "If something goes wrong, do not share your code, and",
  "contact us",
  ". We look at both sides before we release or return the money.",

  // pages: welcome
  "Complete your profile",

  // account/cancel-job
  "Cancel request",
  "Cancel this request?",
  "Yes, cancel",
  "Your request is cancelled",

  // account/edit-name
  "Your name",
  "Your fundi sees this name.",
  "Save name",
  "Saved",

  // account/job-card
  "Verified fundis in {} can see your request. Their prices will appear here.",
  "Verified fundis in {} can see your job. The first one to accept will appear here.",
  "{} fundi has sent a price",
  "{} fundis have sent a price",
  "Your fundi",
  "{} job",
  "{} jobs",
  "Materials to buy before the job",
  "Buy materials",
  "Your money is safe with KoFi until the job is done.",
  "Your completion code",
  "your fundi",
  "Thank you for your review",
  "(your name is private)",

  // active-job
  "Finished? Ask the customer for their 4-digit code.",
  "Finish job",
  "Well done! The job is complete.",
  "Start job",

  // admin/admin-sidebar
  "KoFi admin",
  "Back to website",
  "Log out",

  // admin/charts
  "Week of {}",
  "Nothing to show yet.",

  // admin/decide-buttons
  "{} is approved and can log in",
  "Approve after all",
  "Approve",
  "Reject",
  "Reject?",
  "Yes",
  "{} was rejected",
  "The payout is sent",
  "The customer has their money back",
  "Send payout",
  "Refund customer",
  "Did it arrive?",
  "KoFi now holds this payment",
  "Mark as paid out",
  "Money sent?",
  "Marked as paid out",
  "Mark as refunded",
  "Money sent back?",
  "Marked as refunded",

  // admin/fundis-table
  "Not rated",
  "New",

  // admin/payments-table
  "Test",
  "Last try: {}",
  "Waiting for the code",
  "Nothing to do",

  // admin/services-manager
  "Add a service",
  "No service matches",
  "Try another word or filter.",
  "Add your first service",
  "What you add here appears on the home page and on the Services page straight away.",
  "{} booking",
  "{} bookings",
  "{} is visible on the website",
  "Visible",
  "Hidden",
  "{} is hidden",
  "{} is on the website",
  "Edit {}",
  "Edit",
  "{} is saved",
  "Edit service",
  "New service",
  "Title",
  "Fix a leaking tap",
  "Category",
  "Fundis with this skill see the job.",
  "Choose one",
  "Description",
  "One clear sentence about what is included.",
  "Repair or replace a dripping tap.",
  "Price (RWF)",
  "Jobs that are already booked keep their old price.",
  "How long does it take?",
  "About 1 hour",
  "Save service",
  "Cancel",

  // admin/ui
  "See all",
  "Filter by status",
  "All",
  "Nothing matches",
  "Try another filter or search.",

  // admin/user-buttons
  "{} can log in again",
  "Let back in",
  "Suspend",
  "Suspend this person?",
  "{} is suspended",
  "Make staff",
  "Give full admin access?",
  "{} is now KoFi staff",
  "Remove from staff",
  "Take away admin access?",
  "{} is a customer again",

  // auth-page
  "Your home, in good hands.",
  "Good hands, fair prices, safe money.",

  // booking-form
  "Fixed price",
  "Log in to book",
  "You only need your phone number. No payment now.",
  "Booking sent",
  "Follow my booking",
  "Book it again",
  "Verified fundis in {} can now see “{}”. When one accepts, their name and number appear in your account.",
  "Book this fix",
  "Which day?",
  "Area",
  "Choose your area",
  "Street or house details",
  "KG 11 Ave, blue gate",
  "Note for the fundi",
  "What is happening?",
  "Book for {}",
  "No payment now. You can cancel for free until a fundi accepts.",

  // checkout-panel
  "Your order",
  "Your order is empty. Press",
  "Add",
  "on the products you need.",
  "Log in to order",
  "It takes a minute. Your order stays here.",
  "Delivery area",
  "Delivery date",
  "Place order · {}",
  "Next, you approve the payment on your phone. KoFi holds the money until your delivery arrives.",
  "You don't pay now. We contact you on this number to collect the payment, and hold it until your delivery arrives.",

  // demo/scenes
  "Full name",
  "6-digit code",
  "Create account",
  "Morning",
  "Afternoon",
  "Evening",
  "Is your job bigger?",
  "Accept this quote",
  "Share it only when you are happy with the work.",
  "Fundi confirmed",
  "In progress",
  "On time, clean work and a fair price. Thank you!",
  "Send review",
  "Interior wall paint",
  "20 L bucket",
  "PVC water pipe",
  "4 lengths",
  "Order placed",
  "Shop confirmed",
  "On the way",
  "Delivered",
  "Your skills",
  "Plumbing",
  "Tiling",
  "Painting",
  "Electrical",
  "Where you work",
  "Send application",
  "You are approved!",
  "Log in with the same phone number to see your job offers.",
  "ID checked",
  "Skills checked",
  "Accept job",
  "New pipes for a bathroom",
  "The customer wants a quote",
  "Your price for the work (RWF)",
  "Days needed",
  "Message to the customer",
  "I will replace all the pipes and test for leaks.",
  "Send quote",
  "Type the customer's 4-digit code",
  "The money is on its way to you",
  "KoFi pays you after every finished job.",
  "You receive",
  "Shop name",
  "Street address",
  "Where you deliver",
  "Your shop is approved!",
  "Log in with the same phone number to add your products.",
  "Add my first product",
  "My products",
  "Cement",
  "50 kg bag",
  "Add a product",
  "New order",
  "Paid. KoFi holds the money for you.",
  "Confirm order",
  "Out for delivery",
  "Delivered! The order is complete.",
  "Repaint the living room",
  "Jean B. · code confirmed",
  "Held by KoFi",

  // demo/walkthrough
  "Choose who you are",
  "Step {} of {}",
  "Step back",
  "Play again",
  "Pause",
  "Play",

  // fundi-list
  "Our first fundis are on their way",
  "We are checking their ID and skills now. Are you a fundi? Apply for free.",
  "Filter by skill",
  "{} verified fundi",
  "{} verified fundis",
  "Nothing here yet",
  "Show all fundis",
  "No fundi has this skill right now.",

  // home/category-showcase
  "{} service from",
  "{} services from",
  "See {} services",
  "See all services",
  "Stop changing the category",
  "Change the category by itself",

  // home/hero-photo
  "A KoFi fundi repairing a pipe in a Kigali home",
  "Every fundi is verified",
  "We check ID and skills",
  "MoMo, held until it's done",

  // home/timelines
  "How it works",
  "Three steps.",
  "That's all.",
  "Why KoFi",
  "Why Kigali homes choose KoFi",

  // join-form
  "(choose one or more)",
  "Application received",
  "Thank you, {}. We will call you within 3 working days to check your ID and skills. After that, log in with this phone number to see job offers.",
  "Apply in 2 minutes",
  "How do you work?",
  "Alone",
  "With a team",
  "People in your team",
  "Cooperative",

  // login-form
  "Book repairs, compare prices and follow every job. It is free, and there is no password.",
  "Enter your phone number and we will send you a 6-digit code. No password needed.",
  "Your account is suspended. Please contact KoFi, and we will help you.",
  "Please log in first. Then we bring you back to where you were.",
  "Send code",
  "Already have an account?",
  "New to KoFi?",
  "Create an account",
  "Want to earn with KoFi? Apply first, then log in with the same number.",
  "I am a fundi",
  "I have a shop",
  "By continuing you agree to our",
  "terms",
  "and",
  "privacy policy",
  "Change number",
  "Enter your code",
  "We sent 6 digits to",
  "Send a new code",
  "A new code is on its way.",
  "Test mode: your code is",
  "Testing: the code appears in the VS Code terminal.",

  // materials-shop
  "Where should we deliver?",
  "All areas",
  "No shop delivers to {} yet",
  "Partner shops coming soon",
  "See all shops",
  "We are adding more partner shops. Try another area for now.",
  "Our first partner shops are joining soon. Please come back in a few days.",
  "Choose a shop",
  "{} delivery",
  "Filter by category",
  "Out of stock",
  "Add {}",
  "This shop is still adding its products. Please come back soon.",
  "Review order · {}",

  // no-profile
  "For our fundis",
  "For our partner shops",
  "No fundi is linked to your account",
  "No shop is linked to your account",
  "Contact us and we will connect it for you.",

  // offer-card
  "You set the price",
  "(agree a new day)",
  "{} other fundi has sent a quote.",
  "{} other fundis have sent a quote.",
  "You see the address and phone number after you get the job.",
  "Write a quote",
  "The job is yours. Call the customer to say hello.",

  // partner-form
  "Thank you, {}. We will call you within 3 working days to check {}. After that, log in with this phone number to add your products.",
  "Tell us about your shop",
  "Owner's full name",
  "Shop area",
  "Choose the area",
  "KG 11 Ave, next to the market",
  "Delivery fee (RWF)",
  "Delivery time",

  // pay-fields
  "Pay with",
  "{} number",
  "Use my number, {}",

  // lib/next-step, next-step, payments/payment-steps, toast
  "Your next step",
  "What happens now",
  "Next step: {}",
  "Close this message",
  "Approve the payment on your phone",
  "We sent a request for {} to {}. It works for 3 minutes.",
  "{} Nothing was paid. Try again, or use another number.",
  "Keep your phone near you",
  "KoFi contacts you on {} to collect {}. We never ask for your PIN.",
  "Choose your fundi",
  "Compare the prices below and accept the one you like.",
  "Waiting for prices",
  "Finding your fundi",
  "The work is done. Pay now, and KoFi passes the money on to {}.",
  "{} is your fundi. KoFi holds your money until the job is done.",
  "Your code is right",
  "KoFi is sending the money to {}. You don't have to do anything.",
  "Job done. {} is paid.",
  "Last step: tell others how it went.",
  "Check the work, then give your code",
  "Happy? Give {} the completion code. Only then do we pay them.",
  "Paid. KoFi holds your money.",
  "{} comes on {}. You don't have to do anything until then.",
  "your number",
  "Your order has arrived. Pay now, and KoFi passes the money on to the shop.",
  "KoFi holds your money until everything has arrived.",
  "You have not been charged",
  "{} doesn't have everything you need right now. Try another shop.",
  "Your refund is on its way",
  "KoFi sends {} back to {}. You see it here when it is done.",
  "Your money is back",
  "We sent {} to {}. You can order from another shop.",
  "KoFi is sending the money to the shop. You don't have to do anything.",
  "Order complete",
  "Everything arrived and the shop is paid. Nothing more to do.",
  "Check your items, then give your code",
  "Is everything there? Give the driver your delivery code. Only then do we pay the shop.",
  "The shop is preparing your order",
  "It comes on {}. Keep your delivery code ready.",
  "Next, {} confirms your order. You don't have to do anything.",
  "You are paid",
  "KoFi sent {} to your phone.",
  "Your money is on its way",
  "KoFi is sending {} to your phone. You don't have to do anything.",
  "Finish the work, then ask for the code",
  "The customer gives you 4 digits when they are happy. Then we send you {}.",
  "The customer has paid. You can go.",
  "Be there on {}. Press Start job when you begin.",
  "The customer is paying now",
  "Please wait a moment. You see it here when the money arrives.",
  "Waiting for the customer to pay",
  "As soon as they pay, we send {} to your phone.",
  "The customer has not paid yet",
  "Wait before you start. You see it here when the money arrives.",
  "Paid. Now confirm the order.",
  "Check that you have every item, then press Confirm order.",
  "Prepare the items and send them",
  "Press Driver has left when the order is on the road.",
  "Ask for the delivery code",
  "The customer gives the driver 4 digits. Type them here and we send you {}.",
  "Wait before you send anything. You see it here when the money arrives.",
  "Your money is on its way to your phone.",
  "We send your money as soon as the customer pays.",
  "Next, prepare the items.",
  "Next, ask for the delivery code when it arrives.",
  "Next, pay safely with KoFi.",
  "Give it to {} only when the work is done and you are happy.",
  "Give it to the driver only when everything has arrived.",
  "Payment steps",
  "You approve",
  "Number saved",
  "You pay",
  "KoFi holds it",
  "Fundi is paid",
  "Shop is paid",
  "You paid",
  "KoFi sends it back",
  "KoFi contacts you to collect the payment.",
  "Processing your payment",
  "This takes a few seconds. Please keep this page open.",
  "Test mode: press Approve here. With real payments, you type your PIN on your own phone. KoFi never asks for it.",
  "Time left: {}",
  // payments/pay-now
  "Call {} to agree on a new day.",
  "Call the customer to agree on a new day. Press Start job when you begin.",
  "Which number will pay {}?",
  "Send request",
  "Confirm number",
  "Not now",

  // payments/payment-panel
  "The payment did not go through",
  "Pay {}",

  // payments/test-mode-note
  "Payment test mode.",
  "No real money moves.",

  // payments/test-phone
  "Payment request",
  "Pay KoFi",
  "from {}",
  "Decline",
  "Check your phone",

  // preferences-menu
  "Language",
  "Switch to dark",
  "Switch to light",

  // progress
  "done",
  "not yet",

  // quantity
  "Remove one {}",
  "Add one {}",

  // quote-compare
  "Verified fundi",
  "{} day of work",
  "{} days of work",
  "Materials you need to buy",
  "{} is your fundi",
  "Decline it?",
  "Quote declined",

  // quote-form
  "Log in to ask for a quote",
  "Prices from fundis arrive in your KoFi account. You only need your phone number.",
  "Log in to continue",
  "Request sent",
  "See my requests",
  "Ask for another quote",
  "Verified fundis in {} can now send you their price. You choose the one you like.",
  "Type of work",
  "What do you need?",
  "Tell the fundis more",
  "How big is the room? What is broken, and since when?",
  "Best day for the work",
  "Only the fundi you choose sees this.",
  "Send to fundis",
  "Free. You only pay if you accept a quote.",

  // rate-job
  "How was {}'s work?",
  "{} star",
  "{} stars",
  "Tap a star",
  "Add a few words",
  "(optional)",
  "On time, clean work…",
  "Keep my name private",
  "Your review is signed “A KoFi customer”.",
  "Your review is public and shows your first name.",

  // reviews
  "What customers say",
  "See all fundis and their reviews",
  "Had a repair with KoFi?",
  "Rate your fundi and help your neighbours choose.",
  "Find your fundi",
  "Fundi:",
  "Rated without a comment.",

  // send-quote-form
  "Quote sent. We show you here if you are chosen.",
  "Materials the customer must buy",
  "Material {}",
  "How many of material {}",
  "Remove material {}",
  "Add another material",

  // services-list
  "{} service",
  "{} services",
  "No fixed price for “{}”",
  "Show all services",
  "Describe the problem and fundis will send you their prices.",
  "Describe it once, and compare prices from several fundis.",

  // shop-order-card
  "Order {}",
  "Order confirmed. The customer can see it.",
  "The customer knows it is on the way.",
  "Driver has left",
  "Can't deliver this order",
  "Reject this order?",
  "Yes, reject",

  // site-footer
  "KoFi home",
  "Verified fundis, fair prices and safe payments for homes in Kigali.",
  "Social media",
  "KoFi on {}",
  "{}: coming soon",
  "{}, coming soon",
  "© 2026 KoFi. Made in Kigali.",

  // site-header
  "Account",
  "Main",
  "Sign up",
  "Close menu",
  "Open menu",
  "Mobile",

  // stars
  "{} out of 5 stars",

  // status-badge
  "Not charged",
  "Refund on its way",

  // stock-list
  "Customers can only order what is in stock.",
  "Your shelves are ready",
  "Add what you sell, and homes across Kigali can order it right away.",
  "{} in stock",
  "In stock",
  "Delete",
  "Delete this product?",
  "Yes, delete",
  "{} is deleted",
  "{} is now in your shop",
  "Edit product",
  "Product name",
  "Size or unit",
  "Save product",

  // text-page
  "Last updated: December 2026",

  // ui/confirm
  "Keep",

  // ui/form
  "Time of day",

  // welcome-form
  "What is your name? Fundis and shops see it when you book or order.",
  "Continue",

  // whatsapp-button
  "Chat with KoFi on WhatsApp",

  // work-photo
  "Home repair",

  // write-review
  "Has {} worked for you?",
  "Log in to write your review.",
  "Log in to review",
  "Book {}'s skills again any time.",
  "Want to write a review?",
  "You can review {} as soon as they finish a job for you.",

  // pages: contact
  "Chat on WhatsApp",
  "The easiest way. You can also send photos of the problem.",
  "Write to us",
  "Send a message to {}. Photos of the problem help a lot.",
  "Call us",
  "Email us",
  "Where we work",
  "Fundi visits",

  // pages: orders/[id]
  "Waiting for the shop",
  "Your order is being prepared",
  "Your order is on the way",
  "Your order has arrived",
  "The shop couldn't accept this order",

  // pages: services/[slug]
  "A verified fundi",
  "We check the ID and skills of every fundi before their first job.",
  "No payment now",
  "Pay with MoMo or Airtel Money once a fundi accepts. KoFi holds the money until you share your completion code.",

  // account/job-card
  "Requested",
  "Done",
  "Fundi chosen",
  "Working",
  "Lowest price",
  "Fastest",
  "Best rated",

  // admin/services-manager
  "1–2 hours",
  "2–3 hours",
  "Half a day",
  "1 day",
  "2 days",

  // booking-form
  "Tell us your name.",
  "Choose today or a later date.",
  "Choose your area.",
  "Add your street or house details so the fundi can find you.",

  // checkout-panel
  "Choose your delivery area.",
  "Add your street or house details so the driver can find you.",

  // demo/walkthrough
  "Create an account with your phone number. No password.",
  "Book a fixed-price fix, or ask for a free quote.",
  "Accept a quote and pay with MoMo. KoFi holds the money.",
  "Job done? Give the fundi your 4-digit completion code.",
  "Rate the fundi, so other homes can choose well.",
  "Buy materials and follow the delivery to your door.",
  "Apply in 2 minutes with your skills and areas.",
  "See job offers near you that match your skills.",
  "Accept a fixed price, or send your own quote.",
  "Finish the job and type the customer's code.",
  "Get paid on MoMo or Airtel Money.",
  "Apply with your shop name, address and delivery areas.",
  "Add your products and your prices.",
  "A customer orders. Confirm it and prepare the delivery.",
  "Deliver, type the delivery code, and get paid.",
  "Check new fundis and shops, then approve them.",
  "Add services and set the fixed prices.",
  "Watch every job, order and payment in one place.",
  "Code confirmed? Release the payment to the fundi or shop.",

  // home/timelines
  "Choose",
  "Find your repair and see the fixed price. For bigger work, ask for a free quote.",
  "Book",
  "Pick a day, a time and your address. A verified fundi near you takes the job.",
  "Pay when done",
  "Verified fundis",
  "We check every fundi's ID and skills before they get jobs.",
  "Fixed, fair prices",
  "You see the price before you book. No surprises.",
  "Your money is safe",
  "Real reviews",
  "Only customers with a finished job can leave a review.",

  // join-form
  "Enter your full name.",
  "Enter a valid MTN or Airtel number, like 788 123 456.",
  "Choose at least one skill.",
  "Choose at least one area where you work.",
  "Choose your experience.",
  "Enter your team size (2 or more).",

  // login-form
  "We could not reach KoFi. Check your internet and try again.",
  "Too many tries. Wait a minute, then try again.",
  "We couldn't send the code. Please try again.",
  "Enter the 6-digit code.",
  "That code is wrong or has expired. Try again.",

  // partner-form
  "Enter the shop name.",
  "Enter the owner's full name.",
  "Choose where the shop is.",
  "Add the shop's street address.",
  "Choose at least one delivery area.",

  // quote-form
  "Choose the type of work.",
  "Give the job a short title.",
  "Describe the work in a few more words.",
  "Add your street or house details.",

  // rate-job
  "Poor",
  "Not great",
  "Okay",
  "Good",
  "Excellent",

  // send-quote-form
  "Enter your price in RWF, from 1,000 upwards.",
  "Enter how many days you need.",
  "Write a short message to the customer.",

  // site-header
  "My shop",
  "Admin dashboard",

  // use-action
  "Something went wrong. Check your internet and try again.",

  // data/categories
  "Leaks, taps, toilets and drains, so the water goes where it should.",
  "Water pipes and fittings on a workbench",
  "Sockets, lights and power faults, done safely and tested before we leave.",
  "An electrician working on a fuse box",
  "Rooms, walls and gates with straight lines and an even finish.",
  "A painter in overalls in front of a fresh white wall",
  "Floors and bathrooms, from one broken tile to fresh grout.",
  "A wall of small six-sided tiles",
  "Walls, steps and repairs in brick, block and concrete.",
  "A stone wall with clean joints",
  "Doors, shelves, cupboards and everything else made of wood.",
  "A carpenter smoothing wood with a hand plane",
  "The small jobs around the house that never fit in one box.",
  "A workshop full of tools",
  "Drill bits in a tool case",
  "A hand holding a paint roller",
  "Other",

  // lib/actions/admin
  "Only KoFi staff can do this.",
  "This has already been changed. Refresh the page to see the latest.",
  "This phone number already belongs to another type of KoFi account.",

  // lib/actions/applications
  "Enter a valid MTN or Airtel number.",
  "Enter your team size (2 to 50 people).",
  "This number has already applied. We will contact you soon.",
  "Enter a delivery fee between 0 and 50,000 RWF.",
  "Choose how fast you deliver.",

  // lib/actions/bookings
  "Please log in to book.",
  "Choose a time of day.",
  "This service is not available right now.",

  // lib/actions/fundi
  "Only approved fundis can do this. Please log in again.",
  "This job is no longer open. Another fundi may have taken it.",
  "Enter how many days you need (1 to 90).",
  "This job has already started.",
  "Enter the customer's 4-digit code.",
  "This job is not in progress.",
  "That code is not right. Ask the customer to check their account.",

  // lib/actions/jobs
  "Please log in again.",
  "This job has changed. Refresh the page to see the latest.",
  "Choose from 1 to 5 stars.",

  // lib/actions/orders
  "Please log in to order.",
  "Choose between 1 and 99 of each item.",
  "Add at least one item.",
  "This shop is not available right now.",
  "{} does not deliver to {}.",
  "An item is no longer sold. Please check your order.",
  "{} just went out of stock. Please remove it.",

  // lib/actions/payments
  "This has changed. Refresh the page to see the latest.",

  // lib/actions/quotes
  "Please log in to ask for a quote.",
  "Give the job a short title (3 to 80 letters).",
  "Describe the problem in a few more words.",

  // lib/actions/services
  "We couldn't find this service. Refresh the page.",
  "Give the service a title of 3 to 60 letters.",
  "Choose a category.",
  "Describe the service in 10 to 200 letters.",
  "Enter a price from RWF 100 upwards.",
  "Say how long it takes, like 1–2 hours.",
  "There is already a service with this title.",

  // lib/actions/shop
  "Only approved partner shops can do this. Please log in again.",
  "This order has changed. Refresh the page to see the latest.",
  "We couldn't find this product.",
  "That code is not right. Ask the customer to check their order page.",
  "Enter the product name.",
  "Enter the size or unit, like 25 kg bag.",
  "You already have this product with the same size.",

  // lib/actions/users
  "You can't change your own account here.",
  "The owner's account can't be changed.",

  // lib/code-attempts
  "Too many wrong codes. Please wait 15 minutes and try again.",

  // lib/contact
  "Kigali, Rwanda",
  "Every day, 8:00–18:00",

  // lib/format
  "A KoFi customer",

  // lib/payments
  "A payment request is still open. Answer it first, or wait 3 minutes.",
  "This payment has changed. Refresh the page to see the latest.",
  "The payment did not work.",
  "The request on your phone ran out of time.",
  "This request ran out of time. Please try again.",
  "You declined the request.",
  "There is no phone number. Send the money by hand and record it.",
  "The number could not receive the money.",
  "A payment request is still open. Wait 3 minutes, then refresh.",

  // lib/queries/admin
  "Fundis to approve",
  "Shops to approve",
  "Payments to collect",
  "Refunds to send",
  "Jobs without a fundi",
  "Orders to confirm",

  // lib/status
  "Finding a fundi",
  "Quotes ready",
  "Cancelled",
  "Not accepted",
  "Waiting for payment",
  "Refunded",
  "Waiting",
  "Rejected",

  // lib/validation
  "Masonry",
  "Carpentry",
  "Less than 1 year",
  "1–3 years",
  "3–5 years",
  "5+ years",
  "Same day",
  "Next day",
  "2–3 days",
  "Tools",
  "Choose MTN MoMo or Airtel Money.",
  "Enter an MTN number that starts with 078 or 079.",
  "Enter an Airtel number that starts with 072 or 073.",

  // lib/queries/admin
  "Materials, order {}",
  "Unknown",

  // demo/walkthrough
  "KoFi checks your ID and skills, then approves you.",
  "KoFi checks your shop, then approves you.",

  // home/timelines
  "KoFi holds your money. The fundi is paid only after you share your code.",
  "KoFi pays the fundi only after you confirm the job is done.",

  // lib/status
  "KoFi staff",

  // lib/queries/admin
  "FAQ",

  // lib/actions/admin
  "Verified ID",

  // data/materials
  "Paint",
  "Tiles",

  // demo log-in and service fundis
  "Fundis who do this",
  "Book now and we will find a verified fundi near you.",
  "Book once: a verified fundi near you accepts the job.",
  "Demo: open KoFi as",
  "Opening…",
  "The demo accounts are not ready yet. Run the demo data script first.",
  "Demo log-in is off.",
  "Choose a demo account.",
  "We couldn't open the demo. Please try again.",
] as const;

export type Key = (typeof texts)[number];
export type Dictionary = Record<Key, string>;

/**
 * Plainer English for the words people see most. The left side stays the key
 * (rw.ts and fr.ts use it); the right side is what an English visitor reads.
 */
const plainer: Partial<Dictionary> = {
  "Book a fix": "Get a fundi",
  "Book this fix": "Request a fundi",
  "Log in to book": "Log in to request a fundi",
  "Booking sent": "Request sent",
  "Follow my booking": "See my request",
  "Get a quote": "Ask for prices",
  "Get a free quote": "Ask for prices, free",
  "Describe it and get a free quote": "Something else? Describe it",
  "Something else? Ask for a free quote": "Something else? Describe it",
  "Log in to ask for a quote": "Log in to ask for prices",
  "Quotes": "Prices",
  "Quotes I sent": "Prices I sent",
  "The customer wants a quote": "The customer wants your price",
  "Write a quote": "Give your price",
  "Send quote": "Send price",
  "Accept this quote": "Choose this fundi",
  "Fundi portal": "My work",
  "Shop portal": "My shop",
  "Job offers": "New jobs for you",
  "No new offers right now": "No new jobs right now",
  "Held for you": "Waiting for you",
  "Released when you finish": "Paid when you finish",
  "Released on delivery": "Paid on delivery",
  "Your completion code": "Your code",
  "Book once: a verified fundi near you accepts the job.": "Send one request. A fundi near you takes the job.",
};

export const en = {
  ...(Object.fromEntries(texts.map((text) => [text, text])) as Dictionary),
  ...plainer,
} as Dictionary;
