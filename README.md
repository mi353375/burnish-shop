# Barnish-Shop — E-Commerce & Dynamic Landing Page Builder

Next.js + Tailwind CSS + Supabase দিয়ে তৈরি সম্পূর্ণ ই-কমার্স ওয়েবসাইট এবং নো-কোড ল্যান্ডিং পেজ বিল্ডার।

## প্রধান ফিচারসমূহ
- **মেইন ই-কমার্স স্টোর:** হোম পেজ, ক্যাটাগরি ফিল্টার, সার্চ, প্রোডাক্ট ডিটেইল, ভ্যারিয়েন্ট, স্লাইড-ওভার কার্ট ও চেকআউট।
- **ডাইনামিক ল্যান্ডিং পেজ (`/offer/[slug]`):** কোড ছাড়াই অ্যাডমিন প্যানেল থেকে আনলিমিটেড হাই-কনভার্টিং ল্যান্ডিং পেজ তৈরি, কম্বো প্যাকেজ, কাউন্টডাউন টাইমার, রিভিউ, FAQ, YouTube ভিডিও এবং ওয়ান-পেজ অর্ডার ফর্ম।
- **অ্যাডমিন প্যানেল (`/admin`):** অর্ডার ম্যানেজমেন্ট, প্রোডাক্ট CRUD, Supabase Storage ইমেজ আপলোড, ল্যান্ডিং পেজ বিল্ডার, Facebook Pixel ও শপ সেটিংস।
- **পেমেন্ট ও ডেলিভারি:** Cash on Delivery (ঢাকার ভেতরে ও বাইরে আলাদা চার্জ) + bKash / Nagad।

## ১. Supabase ডাটাবেস সেটআপ
1. Supabase Dashboard-এ **SQL Editor** ওপেন করুন।
2. `supabase/schema.sql` ফাইলের পুরো কোড পেস্ট করে **Run** করুন।
3. প্রথমবার `/admin/login`-এ গিয়ে **নতুন অ্যাকাউন্ট** ট্যাব থেকে অ্যাডমিন ইমেইল ও পাসওয়ার্ড তৈরি করুন।

## ২. লোকালি রান করা
```bash
npm install
npm run dev
```

## ৩. Vercel-এ ফ্রি লাইভ ডিপ্লয় ও ডোমেইন কানেক্ট
1. প্রজেক্টটি GitHub-এ পুশ করুন।
2. [vercel.com](https://vercel.com)-এ গিয়ে রিপোজিটরি Import করুন।
3. Environment Variables-এ `.env.local`-এর ২টি ভেরিয়েবল (`NEXT_PUBLIC_SUPABASE_URL` এবং `NEXT_PUBLIC_SUPABASE_ANON_KEY`) যোগ করে **Deploy** করুন।
4. Vercel প্রজেক্টের **Settings → Domains**-এ গিয়ে আপনার `.com` ডোমেইন যোগ করুন এবং DNS রেকর্ড সেট করুন।
