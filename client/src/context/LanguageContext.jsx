import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
  bn: {
    brandName: 'ক্লাসিও',
    tagline: 'অথেনটিক টেস্ট ও দ্রুত ডেলিভারি',
    home: 'হোম',
    menu: 'মেনু',
    trackOrder: 'অর্ডার ট্র্যাকিং',
    cart: 'কার্ট',
    login: 'লগইন',
    register: 'রেজিস্ট্রেশন',
    loginRegister: 'লগইন / রেজিস্টার',
    customerAccount: 'কাস্টমার একাউন্ট',
    staffPortal: 'স্টাফ পোর্টাল',
    createAccount: 'নতুন একাউন্ট তৈরি করুন',
    alreadyHaveAccount: 'ইতিমধ্যে একাউন্ট আছে? লগইন করুন',
    dontHaveAccount: 'একাউন্ট নেই? রেজিস্ট্রেশন করুন',
    myAccount: 'আমার প্রোফাইল',
    logout: 'লগআউট',
    pos: 'পিওএস (POS)',
    kds: 'কিচেন (KDS)',
    admin: 'অ্যাডমিন',
    allCategories: 'সকল আইটেম',
    soups: 'স্যুপ ও স্টার্টার',
    burgers: 'বার্গার ও স্যান্ডউইচ',
    pasta: 'পাস্তা ও চাউমিন',
    chicken: 'চিকেন স্পেশাল',
    beverages: 'পানীয় ও বেভারেজ',
    addToCart: 'কার্টে যোগ করুন',
    addedToCart: 'যোগ করা হয়েছে',
    soldOut: 'স্টক শেষ / Sold Out',
    mathaNosto: 'মাথা নষ্ট 🤯',
    viewCart: 'কার্ট দেখুন',
    checkout: 'অর্ডার কনফার্ম করুন',
    subtotal: 'সাবটোটাল',
    deliveryFee: 'ডেলিভারি চার্জ',
    discount: 'ডিসকাউন্ট',
    totalPayable: 'সর্বমোট প্রদেয়',
    currency: '৳',
    takeaway: 'টেকঅ্যাওয়ে (পিকআপ)',
    homeDelivery: 'হোম ডেলিভারি',
    selectArea: 'ডেলিভারি এরিয়া সিলেক্ট করুন',
    customerName: 'আপনার নাম',
    phone: 'মোবাইল নম্বর',
    address: 'ডেলিভারি ঠিকানা',
    notes: 'স্পেশাল নোট (যেমন: কম ঝাল)',
    paymentMethod: 'পেমেন্ট মাধ্যম',
    cashOnDelivery: 'ক্যাশ অন ডেলিভারি / পিকআপ',
    bkashPayment: 'বিকাশ (bKash Send Money)',
    nagadPayment: 'নগদ (Nagad)',
    cardPayment: 'কার্ড পেমেন্ট',
    bankPayment: 'ব্যাংক ট্রান্সফার',
    trxIdLabel: 'বিকাশ ট্রানজেকশন আইডি (TrxID)',
    placeOrder: 'অর্ডার সাবমিট করুন',
    emptyCartTitle: 'আপনার কার্ট খালি',
    emptyCartDesc: 'মেনু থেকে আপনার পছন্দের সুস্বাদু খাবার বেছে নিন!',
    browseMenu: 'মেনু ব্রাউজ করুন',
    orderSuccessTitle: 'অর্ডার সফলভাবে গ্রহণ করা হয়েছে!',
    orderRef: 'অর্ডার রেফারেন্স',
    statusPlaced: 'অর্ডার গ্রহণ করা হয়েছে',
    statusConfirmed: 'কনফার্মড (রান্না প্রস্তুতি চলছে)',
    statusPrep: 'রান্না হচ্ছে',
    statusReady: 'খাবার প্রস্তুত',
    statusFulfilled: 'ডেলিভারি সম্পন্ন',
    statusCancelled: 'বাতিল করা হয়েছে',
    paymentPending: 'পেমেন্ট যাচাই প্রক্রিয়াধীন',
    paymentPaid: 'পেমেন্ট পরিশোধিত',
    rightsReserved: 'সর্বস্বত্ব সংরক্ষিত।',
  },
  en: {
    brandName: 'Classio',
    tagline: 'Authentic Delights & Quick Service',
    home: 'Home',
    menu: 'Menu',
    trackOrder: 'Track Order',
    cart: 'Cart',
    login: 'Login',
    register: 'Register',
    loginRegister: 'Login / Register',
    customerAccount: 'Customer Account',
    staffPortal: 'Staff Portal',
    createAccount: 'Create New Account',
    alreadyHaveAccount: 'Already have an account? Sign In',
    dontHaveAccount: "Don't have an account? Register",
    myAccount: 'My Account',
    logout: 'Logout',
    pos: 'POS Terminal',
    kds: 'Kitchen Display',
    admin: 'Admin',
    allCategories: 'All Items',
    soups: 'Soups & Starters',
    burgers: 'Burgers & Sandwiches',
    pasta: 'Pasta & Chow Mein',
    chicken: 'Chicken Specials',
    beverages: 'Drinks & Beverages',
    addToCart: 'Add to Cart',
    addedToCart: 'Added to Cart',
    soldOut: 'Sold Out',
    mathaNosto: 'Top Seller 🤯',
    viewCart: 'View Cart',
    checkout: 'Proceed to Checkout',
    subtotal: 'Subtotal',
    deliveryFee: 'Delivery Fee',
    discount: 'Discount',
    totalPayable: 'Total Payable',
    currency: '৳',
    takeaway: 'Takeaway (Self-Pickup)',
    homeDelivery: 'Home Delivery',
    selectArea: 'Select Delivery Area',
    customerName: 'Full Name',
    phone: 'Phone Number',
    address: 'Delivery Address',
    notes: 'Order Notes (e.g., less spicy)',
    paymentMethod: 'Payment Method',
    cashOnDelivery: 'Cash on Delivery / Pickup',
    bkashPayment: 'bKash (Send Money)',
    nagadPayment: 'Nagad',
    cardPayment: 'Card on Counter/Delivery',
    bankPayment: 'Bank Transfer',
    trxIdLabel: 'bKash Transaction ID (TrxID)',
    placeOrder: 'Place Order Now',
    emptyCartTitle: 'Your Cart is Empty',
    emptyCartDesc: 'Explore our delicious menu to add mouth-watering dishes!',
    browseMenu: 'Browse Menu',
    orderSuccessTitle: 'Order Placed Successfully!',
    orderRef: 'Order Reference',
    statusPlaced: 'Order Placed',
    statusConfirmed: 'Confirmed (Kitchen Queued)',
    statusPrep: 'Cooking in Progress',
    statusReady: 'Ready for Service',
    statusFulfilled: 'Fulfilled / Delivered',
    statusCancelled: 'Cancelled',
    paymentPending: 'Verification Pending',
    paymentPaid: 'Paid',
    rightsReserved: 'All rights reserved.',
  }
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('classio_lang') || 'bn';
  });

  useEffect(() => {
    localStorage.setItem('classio_lang', lang);
    document.documentElement.lang = lang;
    document.body.setAttribute('data-lang', lang);
  }, [lang]);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'bn' ? 'en' : 'bn'));
  };

  const t = (key) => {
    return translations[lang]?.[key] || translations['en']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
