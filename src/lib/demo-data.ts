import { LandingPage, Product, SiteSettings } from "@/types/database";

export const DEMO_SETTINGS: SiteSettings = {
  id: 1,
  shop_name: "Barnish-Shop",
  tagline: "সেরা কোয়ালিটির প্রোডাক্ট, সারাদেশে দ্রুত হোম ডেলিভারি",
  announcement_text:
    "সারাদেশে ক্যাশ অন ডেলিভারি! ২টির বেশি প্রোডাক্ট অর্ডারে বিশেষ ছাড়!",
  phone: "01700-000000",
  whatsapp: "8801700000000",
  address: "Dhaka, Bangladesh",
  inside_dhaka_charge: 70,
  outside_dhaka_charge: 130,
  bkash_number: "01700-000000",
  nagad_number: "01700-000000",
  facebook_pixel_id: "",
  tiktok_pixel_id: "",
  block_duplicate_orders: true,
  duplicate_block_hours: 24,
};

export const DEMO_PRODUCTS: Product[] = [
  {
    id: "demo-1",
    name: "Premium AMOLED Smart Watch Ultra",
    slug: "premium-amoled-smart-watch-ultra",
    category: "Gadgets",
    price: 2490,
    compare_price: 3600,
    stock: 45,
    short_description:
      "ব্লুটুথ কলিং, হার্ট-রেট মনিটর, ওয়াটার রেজিস্ট্যান্ট এবং ৭ দিনের ব্যাটারি ব্যাকআপ।",
    description:
      "আধুনিক স্টাইল এবং ফিটনেস ট্র্যাকিংয়ের সেরা কম্বিনেশন। এই AMOLED ডিসপ্লে স্মার্ট ওয়াচে থাকছে ব্লুটুথ কলিং, স্পোর্টস মোড, স্লিপ ট্র্যাকিং এবং স্মার্ট নোটিফিকেশন সাপোর্ট। সাথে থাকছে ৭ দিনের রিপ্লেসমেন্ট ওয়ারেন্টি।",
    images: [
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
    ],
    variants: ["Black Strap", "Orange Strap", "Silver Metal"],
    is_featured: true,
    is_active: true,
  },
  {
    id: "demo-2",
    name: "Pure Sundarban Natural Honey (500g)",
    slug: "pure-sundarban-natural-honey-500g",
    category: "Organic Food",
    price: 850,
    compare_price: 1100,
    stock: 80,
    short_description:
      "সুন্দরবনের শতভাগ খাঁটি প্রাকৃতিক মধু — কোনো চিনি বা কেমিক্যাল মেশানো নেই।",
    description:
      "সরাসরি সুন্দরবনের মৌয়ালদের কাছ থেকে সংগৃহীত ১০০% খাঁটি খলিশা ফুলের মধু। ল্যাব টেস্টেড ও সম্পূর্ণ হাইজেনিক গ্লাস জারে প্যাক করা।",
    images: [
      "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=900&q=80",
    ],
    variants: ["500g Jar", "1kg Family Jar"],
    is_featured: true,
    is_active: true,
  },
  {
    id: "demo-3",
    name: "Classic Genuine Leather Wallet & Belt Combo",
    slug: "classic-leather-wallet-belt-combo",
    category: "Fashion",
    price: 1490,
    compare_price: 2100,
    stock: 35,
    short_description:
      "১০০% অরিজিনাল কাউ লেদার ওয়ালেট ও রিভার্সিবল বেল্ট গিফট বক্স কম্বো।",
    description:
      "প্রিয়জনকে উপহার দেওয়ার জন্য বা নিজের ব্যবহারের জন্য প্রিমিয়াম জেনুইন লেদার কম্বো। দীর্ঘদিন ব্যবহারেও রঙ নষ্ট হবে না। সাথে পাচ্ছেন প্রিমিয়াম গিফট বক্স।",
    images: [
      "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80",
    ],
    variants: ["Dark Brown", "Classic Black"],
    is_featured: true,
    is_active: true,
  },
  {
    id: "demo-4",
    name: "ANC Wireless Pro Earbuds",
    slug: "anc-wireless-pro-earbuds",
    category: "Gadgets",
    price: 1650,
    compare_price: 2400,
    stock: 60,
    short_description:
      "অ্যাক্টিভ নয়েজ ক্যান্সেলেশন, ডিপ বেস এবং ৩২ ঘণ্টার টোটাল প্লেব্যাক টাইম।",
    description:
      "ক্রিস্টাল ক্লিয়ার কল এবং মিউজিকের জন্য প্রিমিয়াম ANC ইয়ারবাডস। টাইপ-সি ফাস্ট চার্জিং, টাচ কন্ট্রোল এবং ঘাম-প্রতিরোধী IPX5 ডিজাইন।",
    images: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80",
    ],
    variants: ["Matte Black", "Pearl White"],
    is_featured: true,
    is_active: true,
  },
];

export const DEMO_LANDING_PAGES: LandingPage[] = [
  {
    id: "demo-lp-1",
    title: "AMOLED Smart Watch Ultra Offer",
    slug: "smart-watch-ultra",
    product_id: "demo-1",
    theme_color: "emerald",
    hero_badge: "৩০% স্পেশাল ডিসকাউন্ট — সীমিত স্টক!",
    hero_headline:
      "প্রিমিয়াম AMOLED Smart Watch Ultra — স্টাইল, কলিং ও ফিটনেস একসাথে!",
    hero_subheadline:
      "এক টাকাও অগ্রিম ছাড়া সম্পূর্ণ ক্যাশ অন ডেলিভারিতে অর্ডার করুন। প্রোডাক্ট হাতে পেয়ে চেক করে টাকা পরিশোধ করবেন।",
    hero_image:
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=1000&q=80",
    video_url: "",
    offer_price: 2490,
    regular_price: 3600,
    cta_text: "এখনই অর্ডার করুন — ক্যাশ অন ডেলিভারি",
    countdown_hours: 18,
    features: [
      {
        title: "২.০৪ ইঞ্চি সুপার AMOLED ডিসপ্লে",
        description:
          "রোদের আলোতেও একদম ঝকঝকে কালার এবং স্মুথ টাচ এক্সপেরিয়েন্স।",
      },
      {
        title: "সরাসরি ব্লুটুথ কলিং সুবিধা",
        description:
          "ফোন পকেটে রেখেই ঘড়ি থেকে কল রিসিভ করুন ও কথা বলুন পরিষ্কার সাউন্ডে।",
      },
      {
        title: "৭ দিন পর্যন্ত ব্যাটারি ব্যাকআপ",
        description:
          "একবার ফুল চার্জেই নিশ্চিন্তে ব্যবহার করুন পুরো সপ্তাহ।",
      },
      {
        title: "ওয়াটার রেজিস্ট্যান্ট ও ফিটনেস ট্র্যাকার",
        description:
          "হার্ট-রেট, স্টেপ কাউন্ট, স্লিপ মনিটর ও ১০০+ স্পোর্টস মোড।",
      },
    ],
    gallery_images: [
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80",
    ],
    packages: [
      {
        label: "১ পিস স্মার্ট ওয়াচ + ২টি স্ট্র্যাপ",
        qty: 1,
        price: 2490,
        badge: "সেরা ডিল",
        free_delivery: false,
      },
      {
        label: "২ পিস কম্বো প্যাক (ফ্রি ডেলিভারি!)",
        qty: 2,
        price: 4690,
        badge: "সর্বোচ্চ সেভিংস",
        free_delivery: true,
      },
    ],
    reviews: [
      {
        name: "তানভীর আহমেদ",
        location: "মিরপুর, ঢাকা",
        rating: 5,
        comment:
          "ছবিতে যেমন দেখেছি বাস্তবে আরও সুন্দর! ডিসপ্লে কোয়ালিটি অসাধারণ আর ১ দিনেই ডেলিভারি পেয়েছি।",
      },
      {
        name: "সাকিবুল ইসলাম",
        location: "চট্টগ্রাম",
        rating: 5,
        comment:
          "ব্লুটুথ কলিং সাউন্ড খুব ক্লিয়ার। এই দামের মধ্যে সেরা স্মার্ট ওয়াচ। ধন্যবাদ Barnish-Shop!",
      },
      {
        name: "নুসরাত জাহান",
        location: "সিলেট",
        rating: 5,
        comment:
          "আমার ভাইয়ের জন্য গিফট হিসেবে নিয়েছি, ও খুব পছন্দ করেছে। প্যাকেজিংও দারুণ ছিল।",
      },
    ],
    faqs: [
      {
        question: "অর্ডার করতে কি কোনো অগ্রিম টাকা দিতে হবে?",
        answer:
          "না! কোনো অগ্রিম টাকা লাগবে না। প্রোডাক্ট হাতে পেয়ে চেক করে তারপর ডেলিভারি ম্যানকে টাকা দেবেন।",
      },
      {
        question: "কত দিনে ডেলিভারি পাবো?",
        answer:
          "ঢাকার ভেতরে ২৪ ঘণ্টার মধ্যে এবং ঢাকার বাইরে ৪৮–৭২ ঘণ্টার মধ্যে হোম ডেলিভারি দেওয়া হয়।",
      },
      {
        question: "কোনো ওয়ারেন্টি আছে কি?",
        answer:
          "হ্যাঁ, কোনো টেকনিক্যাল সমস্যা থাকলে ৭ দিনের মধ্যে ফ্রি রিপ্লেসমেন্ট ওয়ারেন্টি পাবেন।",
      },
    ],
    delivery_inside_dhaka: 70,
    delivery_outside_dhaka: 130,
    is_published: true,
    views_count: 142,
  },
];
