"use client";

import Image from "next/image";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, PointerEvent as ReactPointerEvent } from "react";
import { AccountControls } from "@/app/account-controls";
import {
  isProductList,
  type Product,
  type ProductCategory,
} from "@/lib/product-types";

type Language = "en" | "rw";
type Category = "All" | ProductCategory;

type CartLine = {
  product: Product;
  quantity: number;
};

type OrderConfirmation = {
  id: string;
  totalAmount: number;
  message: string;
};

const initialProducts: Product[] = [
  {
    id: "1",
    name: "Smart TV 43” Full HD",
    category: "TV & Entertainment",
    description: "A 43-inch Full HD smart television for everyday home entertainment.",
    price: 285000,
    image:
      "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=85",
    media: [{ type: "image", url: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=85" }],
    isNewArrival: false,
    badge: "Bestseller",
  },
  {
    id: "2",
    name: "Portable Bluetooth Speaker",
    category: "Audio & Radio",
    description: "A portable Bluetooth speaker for wireless listening at home or on the go.",
    price: 48000,
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85",
    media: [{ type: "image", url: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85" }],
    isNewArrival: true,
    badge: "New arrival",
  },
  {
    id: "3",
    name: "Solar Power Kit",
    category: "Power & Lighting",
    description: "A solar power kit for home lighting and everyday energy needs.",
    price: 195000,
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=85",
    media: [{ type: "image", url: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=85" }],
    isNewArrival: false,
  },
  {
    id: "4",
    name: "Wireless Headphones",
    category: "Audio & Radio",
    description: "Wireless headphones for personal listening at home or while travelling.",
    price: 72000,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
    media: [{ type: "image", url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85" }],
    isNewArrival: true,
    badge: "Just in",
  },
  {
    id: "5",
    name: "32” Smart TV",
    category: "TV & Entertainment",
    description: "A compact smart television for everyday entertainment.",
    price: 205000,
    image:
      "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=85",
    media: [{ type: "image", url: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=85" }],
    isNewArrival: true,
    badge: "Fresh pick",
  },
  {
    id: "6",
    name: "Rechargeable LED Lamp",
    category: "Power & Lighting",
    description: "A rechargeable LED lamp for portable light around the home.",
    price: 18000,
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85",
    media: [{ type: "image", url: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85" }],
    isNewArrival: true,
    badge: "New arrival",
  },
];

const words = {
  en: {
    nav: ["Home", "How we work", "Products", "Contact"],
    search: "Search products...",
    shopNow: "Explore products",
    makeRequest: "Request an item",
    orbit: "NEW ARRIVALS",
    processLabel: "How we work",
    processTitle: "A better way to shop.",
    steps: [
      ["01", "Browse", "Explore our latest products or tell us what you’re looking for."],
      ["02", "Order", "Choose your item and send your order in a few simple clicks."],
      ["03", "Confirm", "We’ll get back to you to confirm availability and delivery."],
      ["04", "Receive", "Get your new electronics, with help when you need it."],
    ],
    productLabel: "The latest & greatest",
    productTitle: "Find your next favourite.",
    productBody: "Fresh finds, dependable quality, and prices that make sense.",
    seeAll: "View all products",
    seeFewer: "Show fewer products",
    all: "All",
    buyNow: "Buy now",
    paymentTitle: "Pay with MTN Mobile Money",
    paymentProvider: "Payment method",
    paymentNumber: "Send payment to",
    paymentAccountName: "Account name",
    paymentUssdLabel: "USSD code",
    paymentUssdHelp: "On your phone, open the dialer and review the recipient and amount before confirming.",
    payWithMobileMoney: "Open MTN payment dialer",
    paymentUnavailable: "Payment is not verified automatically yet. Please contact us to confirm your transfer.",
    order: "Order on WhatsApp",
    productWhatsapp: "Ask on WhatsApp",
    productEmail: "Email us",
    productContactMessage: "Hello Romeo Electronic Ltd, I'm interested in this product:",
    viewDetails: "View details",
    addToCart: "Add to cart",
    cartTitle: "Your order",
    cartEmpty: "Your cart is empty. Choose a product to get started.",
    total: "Total",
    quantity: "Quantity",
    sendWhatsapp: "Send by WhatsApp",
    sendEmail: "Send by email",
    placeOrder: "Place order",
    orderReceived: "Order received!",
    orderConfirmation: "Your order is saved. We’ll contact you to confirm availability and delivery.",
    orderReference: "Order reference",
    continueShopping: "Continue shopping",
    orderFailed: "We couldn’t save your order. Please try again or contact the store.",
    orderPrivacyNote: "Your name and phone number are saved with this order so the store can follow up.",
    sendDetailsWhatsapp: "Send details on WhatsApp",
    sendDetailsEmail: "Send details by email",
    decreaseQuantity: "Decrease quantity",
    increaseQuantity: "Increase quantity",
    fillCustomerDetails: "Please enter your name and phone number.",
    itemAdded: "Added to your cart.",
    requestLabel: "A little something else?",
    requestTitle: "Tell us what you need.",
    requestBody: "We can source more than what’s on the shelf. Send us a request and we’ll take it from there.",
    name: "Your name",
    item: "What are you looking for?",
    phone: "Your phone number",
    sendRequest: "Send your request",
    ctaTitle: "Looking for something specific?",
    ctaBody: "We’re here to help you find exactly what you need.",
    chat: "Chat with us",
    footerText: "Making everyday technology easier to find, buy and enjoy.",
    quickLinks: "Quick links",
    contact: "Get in touch",
    address: "Kigali, Rwanda",
    follow: "Follow along",
    rights: "All rights reserved.",
    login: "Login",
    close: "Close",
    noResults: "No products found. Try another search or category.",
    requestWhatsapp: "Continue on WhatsApp",
    searchLabel: "Search products",
    account: "Your account",
    admin: "Admin",
    catalogUnavailable: "The live catalog could not be loaded. Showing preview products.",
    shoppingBag: "Shopping bag",
  },
  rw: {
    nav: ["Ahabanza", "Uko dukora", "Ibicuruzwa", "Twandikire"],
    search: "Shakisha ibicuruzwa...",
    shopNow: "Reba ibicuruzwa",
    makeRequest: "Saba igicuruzwa",
    orbit: "IBISHYA",
    processLabel: "Uko dukora",
    processTitle: "Kugura byoroheje.",
    steps: [
      ["01", "Shakisha", "Reba ibicuruzwa bishya cyangwa utubwire icyo ushaka."],
      ["02", "Tegeka", "Hitamo igicuruzwa wohereze ubusabe mu ntambwe nke."],
      ["03", "Emeza", "Turakumenyesha niba gihari n'uko cyakugeraho."],
      ["04", "Akira", "Akira ibicuruzwa byawe, kandi tugufashe igihe ubikeneye."],
    ],
    productLabel: "Ibishya kandi byiza",
    productTitle: "Hitamo icyo ukunda.",
    productBody: "Ibishya, bifite ireme kandi ku giciro cyiza.",
    seeAll: "Reba ibicuruzwa byose",
    seeFewer: "Erekana bike mu bicuruzwa",
    all: "Byose",
    buyNow: "Gura ubu",
    paymentTitle: "Ishyura kuri MTN Mobile Money",
    paymentProvider: "Uburyo bwo kwishyura",
    paymentNumber: "Ohereza amafaranga kuri",
    paymentAccountName: "Amazina ya konti",
    paymentUssdLabel: "Kode ya USSD",
    paymentUssdHelp: "Kuri telefone yawe, fungura aho guhamagara, urebe neza nimero n'amafaranga mbere yo kwemeza.",
    payWithMobileMoney: "Fungura uburyo bwo kwishyura kuri MTN",
    paymentUnavailable: "Kwishyura ntibiragenzurwa mu buryo bwikora. Twandikire kugira ngo twemeze ko wohereje amafaranga.",
    order: "Tegeka kuri WhatsApp",
    productWhatsapp: "Baza kuri WhatsApp",
    productEmail: "Ohereza imeyili",
    productContactMessage: "Muraho Romeo Electronic Ltd, ndashaka kumenya amakuru kuri iki gicuruzwa:",
    viewDetails: "Reba amakuru",
    addToCart: "Shyira mu gitebo",
    cartTitle: "Ibyo watumije",
    cartEmpty: "Nta bicuruzwa urashyira mu gitebo. Hitamo igicuruzwa utangire.",
    total: "Igiteranyo",
    quantity: "Umubare",
    sendWhatsapp: "Ohereza kuri WhatsApp",
    sendEmail: "Ohereza kuri imeyili",
    placeOrder: "Ohereza ibyo watumije",
    orderReceived: "Ubusabe bwawe bwakiriwe!",
    orderConfirmation: "Ubusabe bwawe bwabitswe. Turaguhamagara twemeze ko ibicuruzwa bihari n’uko bizakugeraho.",
    orderReference: "Numero y’ubusabe",
    continueShopping: "Komeza guhaha",
    orderFailed: "Ntitwabashije kubika ubusabe bwawe. Ongera ugerageze cyangwa utwandikire.",
    orderPrivacyNote: "Amazina na telefone byawe bibikwa kuri ubu busabe kugira ngo iduka rikurikirane.",
    sendDetailsWhatsapp: "Ohereza ibisobanuro kuri WhatsApp",
    sendDetailsEmail: "Ohereza ibisobanuro kuri imeyili",
    decreaseQuantity: "Gabanya umubare",
    increaseQuantity: "Ongera umubare",
    fillCustomerDetails: "Andika amazina na nimero ya telefone.",
    itemAdded: "Igicuruzwa cyashyizwe mu gitebo.",
    requestLabel: "Hari ikindi ukeneye?",
    requestTitle: "Tubwire icyo ushaka.",
    requestBody: "Dushobora kukugurira n'ibitari ku iduka. Ohereza ubusabe tukurikirane.",
    name: "Amazina yawe",
    item: "Ni iki ushaka?",
    phone: "Nimero ya telefone",
    sendRequest: "Ohereza ubusabe",
    ctaTitle: "Ukeneye igicuruzwa runaka?",
    ctaBody: "Turi hano kugira ngo tugufashe kubona icyo ukeneye.",
    chat: "Twandikire kuri WhatsApp",
    footerText: "Dufasha kubona, kugura no gukoresha ikoranabuhanga rya buri munsi.",
    quickLinks: "Aho wahera",
    contact: "Twandikire",
    address: "Kigali, Rwanda",
    follow: "Dukurikire",
    rights: "Uburenganzira bwose burarinzwe.",
    login: "Injira",
    close: "Funga",
    noResults: "Nta bicuruzwa bihuye. Gerageza gushakisha ukundi.",
    requestWhatsapp: "Komeza kuri WhatsApp",
    searchLabel: "Shakisha ibicuruzwa",
    account: "Konti yawe",
    admin: "Ubuyobozi",
    catalogUnavailable: "Ibicuruzwa byo kuri sisitemu ntibyafungutse. Haragaragara iby'icyitegererezo.",
    shoppingBag: "Ibicuruzwa wahisemo",
  },
} as const;

const categoryFilters: Category[] = [
  "All",
  "TV & Entertainment",
  "Audio & Radio",
  "Power & Lighting",
];

const categoryLabels: Record<Language, Record<Category, string>> = {
  en: {
    All: "All",
    "TV & Entertainment": "TV & Entertainment",
    "Audio & Radio": "Audio & Radio",
    "Power & Lighting": "Power & Lighting",
  },
  rw: {
    All: "Byose",
    "TV & Entertainment": "Televiziyo & imyidagaduro",
    "Audio & Radio": "Amajwi & amaradiyo",
    "Power & Lighting": "Ingufu & amatara",
  },
};

const whatsappNumber = "250787680187";
const mobileMoneyProvider = "MTN Mobile Money";
const mobileMoneyNumber = "+250 787 680 187";
const mobileMoneyUssdNumber = "0787680187";
const mobileMoneyAccountName = "Nashimwe Romain";
const businessEmail = "romeoelectronicltd@gmail.com";

function Icon({
  name,
  size = 20,
}: {
  name: "search" | "bag" | "user" | "arrow" | "whatsapp" | "menu" | "close" | "plus" | "mail" | "pin" | "instagram" | "facebook";
  size?: number;
}) {
  const shared = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  const paths = {
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    bag: <><path d="M4.5 8h15l1 12h-17l1-12Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.7-3.2 3.2-5 7-5s6.3 1.8 7 5" /></>,
    arrow: <><path d="M4.5 12h15" /><path d="m13 5.5 6.5 6.5-6.5 6.5" /></>,
    whatsapp: <><path d="M20.2 11.6a8.3 8.3 0 0 1-12.4 7.2L3.5 20l1.2-4.1a8.3 8.3 0 1 1 15.5-4.3Z" /><path d="M8.2 8.5c.4 2.4 2.4 4.5 4.8 5.1l1.3-1.1 2.1 1c-.2 1.1-1 1.8-2.1 1.8-3.4-.2-7.3-4-7.2-7.2 0-.9.7-1.7 1.6-1.9l1.1 2.2-1.6.1Z" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
    facebook: <><path d="M14 8h3V4h-3a5 5 0 0 0-5 5v2H6v4h3v5h4v-5h3l1-4h-4V9a1 1 0 0 1 1-1Z" /></>,
  };

  return <svg {...shared}>{paths[name]}</svg>;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-RW").format(price);
}

function getMobileMoneyUssdCode(amount: number) {
  return `*182*1*1*${mobileMoneyUssdNumber}*${amount}#`;
}

function getMobileMoneyDialUrl(amount: number) {
  return `tel:${getMobileMoneyUssdCode(amount).replace("#", "%23")}`;
}

function getProductContactMessage(product: Product, language: Language) {
  const priceLabel = language === "rw" ? "Igiciro" : "Price";
  return `${words[language].productContactMessage}\n${product.name}\n${priceLabel}: RWF ${formatPrice(product.price)}`;
}

export default function Home() {
  const [language, setLanguage] = useState<Language>("en");
  const [catalogProducts, setCatalogProducts] = useState<Product[] | null>(null);
  const [catalogStatus, setCatalogStatus] = useState<
    "preview" | "live" | "unavailable"
  >("preview");
  const products = catalogProducts ?? initialProducts;
  const arrivals = products.filter((product) => product.isNewArrival);
  const carouselProducts = (arrivals.length > 0 ? arrivals : products).slice(0, 6);
  const [category, setCategory] = useState<Category>("All");
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productQuantity, setProductQuantity] = useState(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [cartMessage, setCartMessage] = useState("");
  const [orderConfirmation, setOrderConfirmation] = useState<OrderConfirmation | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [modal, setModal] = useState<"cart" | "product" | "payment" | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [productZoom, setProductZoom] = useState(1);
  const productSwipeStart = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const [showProcess, setShowProcess] = useState(false);
  const t = words[language];
  const selectedProductMessage = selectedProduct
    ? getProductContactMessage(selectedProduct, language)
    : "";

  useEffect(() => {
    let cancelled = false;

    async function loadCatalog() {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        if (response.status === 503) {
          if (!cancelled) setCatalogStatus("preview");
          return;
        }
        if (!response.ok) {
          throw new Error(`Catalog request failed with status ${response.status}.`);
        }

        const data: unknown = await response.json();
        if (!isProductList(data)) {
          throw new Error("The catalog response has an invalid shape.");
        }
        if (!cancelled) {
          setCatalogProducts(data);
          setCatalogStatus("live");
        }
      } catch (error) {
        console.error("Unable to load the live product catalog.", error);
        if (!cancelled) setCatalogStatus("unavailable");
      }
    }

    void loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (showProcess) {
      document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [showProcess]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = category === "All" || product.category === category;
      const matchesQuery =
        !normalizedQuery ||
        `${product.name} ${product.category}`.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [category, products, query]);
  const visibleProducts = showAllProducts ? filteredProducts : filteredProducts.slice(0, 4);

  const cartCount = cart.reduce((total, line) => total + line.quantity, 0);
  const cartTotal = cart.reduce((total, line) => total + line.product.price * line.quantity, 0);

  function openProduct(product: Product) {
    setSelectedProduct(product);
    setProductQuantity(1);
    setActiveMediaIndex(0);
    setProductZoom(1);
    productSwipeStart.current = null;
    setModal("product");
  }

  function startProductSwipe(event: ReactPointerEvent<HTMLDivElement>) {
    if (
      !selectedProduct ||
      selectedProduct.media.length < 2 ||
      (event.pointerType === "mouse" && event.button !== 0)
    ) {
      return;
    }

    productSwipeStart.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishProductSwipe(event: ReactPointerEvent<HTMLDivElement>) {
    const start = productSwipeStart.current;
    productSwipeStart.current = null;
    if (!start || start.pointerId !== event.pointerId || !selectedProduct) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) return;

    const mediaCount = selectedProduct.media.length;
    setActiveMediaIndex((current) =>
      (current + (deltaX < 0 ? 1 : mediaCount - 1)) % mediaCount,
    );
    setProductZoom(1);
  }

  function changeProductMedia(direction: -1 | 1) {
    if (!selectedProduct) return;
    setActiveMediaIndex((current) => {
      const count = selectedProduct.media.length;
      return (current + direction + count) % count;
    });
    setProductZoom(1);
  }

  function adjustProductZoom(direction: -1 | 1) {
    setProductZoom((current) =>
      Math.min(3, Math.max(1, Math.round((current + direction * 0.25) * 100) / 100)),
    );
  }

  function openPayment(product: Product, quantity = 1) {
    setSelectedProduct(product);
    setProductQuantity(quantity);
    setModal("payment");
  }

  function addToCart(product: Product, quantity: number) {
    setOrderConfirmation(null);
    setCartMessage("");
    setCart((current) => {
      const existingLine = current.find((line) => line.product.id === product.id);
      if (existingLine) {
        return current.map((line) =>
          line.product.id === product.id
            ? { ...line, quantity: line.quantity + quantity }
            : line,
        );
      }
      return [...current, { product, quantity }];
    });
    setCartMessage(t.itemAdded);
    setModal("cart");
  }

  function changeCartQuantity(productId: string, amount: number) {
    setCart((current) =>
      current
        .map((line) =>
          line.product.id === productId
            ? { ...line, quantity: line.quantity + amount }
            : line,
        )
        .filter((line) => line.quantity > 0),
    );
    setCartMessage("");
  }

  async function placeOrder() {
    if (!cart.length) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      setCartMessage(t.fillCustomerDetails);
      return;
    }

    const items = cart
      .map(
        ({ product, quantity }) =>
          `• ${quantity} × ${product.name} — RWF ${formatPrice(product.price * quantity)}`,
      )
      .join("\n");

    setIsSubmittingOrder(true);
    setCartMessage("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          items: cart.map(({ product, quantity }) => ({
            productId: product.id,
            quantity,
          })),
        }),
      });
      const result: unknown = await response.json();
      if (typeof result !== "object" || result === null || Array.isArray(result)) {
        throw new Error("The order service returned an invalid response.");
      }

      const responseRecord = result as Record<string, unknown>;
      if (!response.ok) {
        setCartMessage(
          typeof responseRecord.error === "string"
            ? responseRecord.error
            : t.orderFailed,
        );
        return;
      }
      if (typeof responseRecord.orderId !== "string") {
        throw new Error("The order service did not return an order reference.");
      }
      const totalAmount =
        typeof responseRecord.totalAmount === "number"
          ? responseRecord.totalAmount
          : Number(responseRecord.totalAmount);
      if (!Number.isSafeInteger(totalAmount) || totalAmount < 1) {
        throw new Error("The order service returned an invalid total.");
      }

      const orderReference = responseRecord.orderId.slice(0, 8).toUpperCase();
      const message = `Hello Romeo Electronic Ltd, I would like to place an order:\nOrder reference: ${orderReference}\n${items}\n${t.total}: RWF ${formatPrice(totalAmount)}\nName: ${customerName.trim()}\nPhone: ${customerPhone.trim()}`;
      setOrderConfirmation({
        id: responseRecord.orderId,
        totalAmount,
        message,
      });
      setCart([]);
    } catch (error) {
      console.error("Unable to submit the customer order.", error);
      setCartMessage(t.orderFailed);
    } finally {
      setIsSubmittingOrder(false);
    }
  }

  function handleRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const customerName = String(formData.get("customerName") ?? "").trim();
    const item = String(formData.get("item") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const message = `Hello Romeo Electronic Ltd, my name is ${customerName}. I am looking for: ${item}. My phone number is ${phone}.`;
    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
    event.currentTarget.reset();
  }

  return (
    <main>
      <div className="topline">
        <span>Reliable electronics. Right here in Rwanda.</span>
        <a href={`mailto:${businessEmail}`}>Need a hand? Talk to our team <Icon name="arrow" size={14} /></a>
      </div>
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Romeo Electronic Ltd home">
          <span className="brand-mark">
            <Image src="/romeo-brand.png" alt="" width={84} height={84} priority />
          </span>
        </a>
        <button
          type="button"
          className="icon-button mobile-search-trigger"
          aria-label={t.searchLabel}
          aria-expanded={searchOpen}
          aria-controls="mobile-store-search"
          onClick={() => {
            setMenuOpen(false);
            setSearchOpen((open) => !open);
          }}
        >
          <Icon name="search" />
        </button>
        {searchOpen && (
          <label className="mobile-search-panel">
            <Icon name="search" size={19} />
            <input
              id="mobile-store-search"
              autoFocus
              type="search"
              aria-label={t.searchLabel}
              placeholder={t.search}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  document.getElementById("products")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                  setSearchOpen(false);
                  setMenuOpen(false);
                }
              }}
            />
            <button
              type="button"
              aria-label={t.close}
              onClick={() => setSearchOpen(false)}
            >
              <Icon name="close" size={18} />
            </button>
          </label>
        )}
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          {t.nav.map((label, index) => (
            <Fragment key={label}>
              {index === 2 && (
                searchOpen ? (
                  <label className="nav-search-field">
                    <Icon name="search" size={19} />
                    <input
                      id="store-search"
                      autoFocus
                      type="search"
                      aria-label={t.searchLabel}
                      placeholder={t.search}
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" });
                          setSearchOpen(false);
                          setMenuOpen(false);
                        }
                      }}
                    />
                    <button type="button" aria-label={t.close} onClick={() => setSearchOpen(false)}>
                      <Icon name="close" size={18} />
                    </button>
                  </label>
                ) : (
                  <button
                    type="button"
                    className="nav-search-trigger"
                    aria-label={t.searchLabel}
                    aria-expanded={searchOpen}
                    onClick={() => setSearchOpen(true)}
                  >
                    <Icon name="search" size={19} />
                  </button>
                )
              )}
              {index === 1 ? (
                <button
                  type="button"
                  aria-expanded={showProcess}
                  aria-controls="how-it-works"
                  onClick={() => {
                    setShowProcess((open) => !open);
                    setMenuOpen(false);
                  }}
                >
                  {label}
                </button>
              ) : (
                <a
                  href={index === 0 ? "#home" : index === 2 ? "#products" : "#contact"}
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </a>
              )}
            </Fragment>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" className="icon-button cart-trigger" aria-label={`${t.shoppingBag}: ${cartCount}`} onClick={() => { setCartMessage(""); setOrderConfirmation(null); setModal("cart"); }}>
            <Icon name="bag" /><span className="cart-count">{cartCount}</span>
          </button>
          <AccountControls accountLabel={t.login} adminLabel={t.admin} />
          <div className="language-toggle" aria-label="Choose language">
            <button type="button" className={language === "en" ? "selected" : ""} onClick={() => setLanguage("en")}>EN</button>
            <span />
            <button type="button" className={language === "rw" ? "selected" : ""} onClick={() => setLanguage("rw")}>RW</button>
          </div>
          <button type="button" className="icon-button menu-button" aria-label="Toggle menu" onClick={() => {
            setSearchOpen(false);
            setMenuOpen((open) => !open);
          }}>
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </header>

      <section className="hero" id="home">
        <video className="hero-video" autoPlay loop muted playsInline preload="metadata" aria-hidden="true">
          <source src="/phone-repair.mp4" type="video/mp4" />
        </video>
        <div className="hero-visual" aria-label="Newest products rotating in a three-dimensional carousel">
          <div className="orbit-note">{t.orbit}</div>
          <div className="orbit-glow" />
          <div className="carousel-stage">
            <div
              className={`product-carousel${carouselProducts.length === 1 ? " is-static" : ""}`}
            >
              {carouselProducts.map((product, index) => (
                <button
                  type="button"
                  className="carousel-card"
                  key={product.id}
                  aria-label={`${t.viewDetails}: ${product.name}, RWF ${formatPrice(product.price)}`}
                  onClick={() => openProduct(product)}
                  style={{ transform: `rotateY(${index * 60}deg) translateZ(var(--carousel-radius))` }}
                >
                  <div className="carousel-product-image" style={{ backgroundImage: `url("${product.image}")` }} />
                  <div className="carousel-product-info">
                    <span>{product.badge ?? (product.isNewArrival ? "New arrival" : "Fresh pick")}</span>
                    <strong>{product.name}</strong>
                    <small>RWF {formatPrice(product.price)}</small>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <span className="hero-star star-one">✳</span><span className="hero-star star-two">✦</span><span className="hero-star star-three">·</span>
        </div>
        <div className="hero-content">
          <div className="hero-actions">
            <a className="button button-primary" href="#products">{t.shopNow}</a>
            <a className="button button-text" href="#request">{t.makeRequest}</a>
          </div>
        </div>
      </section>

      <section className="process" id="how-it-works" hidden={!showProcess}>
        <div className="process-inner">
          <div className="process-heading"><span className="section-kicker">{t.processLabel}<span>.</span></span><h2>{t.processTitle}</h2></div>
          <div className="steps-grid">
            {t.steps.map(([number, title, body], index) => (
              <div className="step-card" key={number}>
                <div className="step-number">{number}<span>{index < 3 && <Icon name="arrow" size={16} />}</span></div>
                <h3>{title}</h3><p>{body}</p>
              </div>
            ))}
          </div>
          <div className="process-decoration">ROMEO <span>●</span> ELECTRONIC</div>
        </div>
      </section>

      <section className="products section-wrap" id="products">
        <div className="section-heading product-heading">
          <div><span className="section-kicker">{t.productLabel}<span>.</span></span><h2>{t.productTitle}</h2></div>
          <p>{t.productBody}</p>
        </div>
        {catalogStatus === "unavailable" && (
          <p className="catalog-status" role="status">
            {t.catalogUnavailable}
          </p>
        )}
        <div className="product-toolbar">
          <div className="category-list" role="group" aria-label="Filter products by category">
            {categoryFilters.map((filter) => (
              <button type="button" className={category === filter ? "active" : ""} key={filter} onClick={() => setCategory(filter)}>{categoryLabels[language][filter]}</button>
            ))}
          </div>
        </div>
        {filteredProducts.length ? (
          <div className="product-grid" id="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <button type="button" className="product-card-details" onClick={() => openProduct(product)} aria-label={`${t.viewDetails}: ${product.name}`}>
                  <div className="product-image" style={{ backgroundImage: `url("${product.image}")` }}>
                    {(product.badge || product.isNewArrival) && (
                      <span className="product-badge">
                        {product.badge ?? "New arrival"}
                      </span>
                    )}
                    <span className="product-quick-add"><Icon name="arrow" size={18} /></span>
                  </div>
                  <div className="product-info"><span>{categoryLabels[language][product.category]}</span><h3>{product.name}</h3><div className="product-bottom"><strong>RWF {formatPrice(product.price)}</strong><span>{t.viewDetails}<Icon name="arrow" size={15} /></span></div></div>
                </button>
                <div className="product-hover-panel">
                  <p>{product.description}</p>
                  <div className="product-hover-meta">
                    <span>{categoryLabels[language][product.category]}</span>
                    <strong>RWF {formatPrice(product.price)}</strong>
                  </div>
                  <div className="product-hover-actions">
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => openProduct(product)}
                    >
                      {t.viewDetails}
                    </button>
                    <button
                      type="button"
                      className="button button-primary buy-now-button"
                      onClick={() => openPayment(product)}
                    >
                      {t.buyNow}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : <div className="empty-results">{t.noResults}</div>}
        {filteredProducts.length > 4 && (
          <div className="products-foot">
            <button
              type="button"
              aria-expanded={showAllProducts}
              aria-controls="product-grid"
              onClick={() => setShowAllProducts((showAll) => !showAll)}
            >
              {showAllProducts ? t.seeFewer : t.seeAll}
              <Icon name="arrow" size={16} />
            </button>
          </div>
        )}
      </section>

      <section className="request-section section-wrap" id="request">
        <div className="request-intro"><span className="section-kicker">{t.requestLabel}<span>.</span></span><h2>{t.requestTitle}</h2><p>{t.requestBody}</p><div className="request-contact"><Icon name="whatsapp" size={19} /><span>Prefer a quick chat?</span><a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">Message us directly <Icon name="arrow" size={14} /></a></div></div>
        <form className="request-form" onSubmit={handleRequest}>
          <label>{t.name}<input name="customerName" autoComplete="name" required placeholder={language === "en" ? "e.g. Alex" : "Urugero: Alex"} /></label>
          <label>{t.item}<input name="item" required placeholder={language === "en" ? "Tell us the product or model" : "Andika igicuruzwa ushaka"} /></label>
          <label>{t.phone}<input name="phone" type="tel" autoComplete="tel" required placeholder="+250 ..." /></label>
          <button type="submit" className="button button-primary request-submit">{t.sendRequest}<Icon name="arrow" /></button>
          <small>Your details are only used to respond to your request.</small>
        </form>
      </section>

      <section className="cta-band" id="contact">
        <div className="cta-mark">
          <Image src="/romeo-brand.png" alt="" width={64} height={64} />
        </div>
        <div className="cta-copy"><span className="section-kicker">LET’S FIND IT TOGETHER</span><h2>{t.ctaTitle}<br /><em>{t.ctaBody}</em></h2></div>
        <div className="cta-actions"><a className="button button-light" href="#request">{t.makeRequest}<Icon name="arrow" /></a><a className="button button-outline" href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer"><Icon name="whatsapp" />{t.chat}</a></div>
        <span className="cta-decoration">R</span>
      </section>

      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand"><a className="brand brand-footer" href="#home" aria-label="Romeo Electronic Ltd home"><span className="brand-mark"><Image src="/romeo-brand.png" alt="" width={70} height={70} /></span></a><p>{t.footerText}</p></div>
          <div className="footer-column"><h3>{t.quickLinks}</h3><button type="button" aria-expanded={showProcess} aria-controls="how-it-works" onClick={() => setShowProcess((open) => !open)}>{t.nav[1]}</button><a href="#products">{t.nav[2]}</a><a href="#request">{t.makeRequest}</a></div>
          <div className="footer-column footer-contact"><h3>{t.contact}</h3><a href="mailto:romeoelectronicltd@gmail.com"><Icon name="mail" size={16} />romeoelectronicltd@gmail.com</a><a href="tel:+250787680187">+250 787 680 187</a><a href="tel:+250798919247">+250 798 919 247</a><span><Icon name="pin" size={16} />{t.address}</span></div>
          <div className="footer-column footer-social"><h3>{t.follow}</h3><div className="social-links"><a href="https://www.facebook.com/search/top?q=romeo%20electronic%20ltd" aria-label="Facebook" target="_blank" rel="noreferrer"><Icon name="facebook" /></a><a href="https://www.instagram.com/explore/search/keyword/?q=Romeo%20Electronic%20Ltd" aria-label="Instagram search for Romeo Electronic Ltd" target="_blank" rel="noreferrer"><Icon name="instagram" /></a><a href={`https://wa.me/${whatsappNumber}`} aria-label="WhatsApp" target="_blank" rel="noreferrer"><Icon name="whatsapp" /></a></div><a className="email-link" href={`mailto:${businessEmail}`}>{businessEmail}</a></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Romeo Electronic Ltd. {t.rights}</span><span>Made for everyday life <b>✳</b></span></div>
      </footer>

      {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
        <section className={`modal-card ${modal === "cart" ? "order-modal" : ""} ${modal === "product" ? "product-modal" : ""}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <button className="modal-close icon-button" type="button" aria-label={t.close} onClick={() => setModal(null)}><Icon name="close" /></button>
          {modal === "payment" && selectedProduct ? <>
            <span className="section-kicker">{t.buyNow}</span>
            <h2 id="modal-title">{t.paymentTitle}</h2>
            <div className="payment-product">
              <span>{selectedProduct.name} × {productQuantity}</span>
              <strong>RWF {formatPrice(selectedProduct.price * productQuantity)}</strong>
            </div>
            <dl className="payment-details">
              <div><dt>{t.paymentProvider}</dt><dd>{mobileMoneyProvider}</dd></div>
              <div><dt>{t.paymentNumber}</dt><dd>{mobileMoneyNumber}</dd></div>
              <div><dt>{t.paymentAccountName}</dt><dd>{mobileMoneyAccountName}</dd></div>
            </dl>
            <div className="payment-ussd">
              <span>{t.paymentUssdLabel}</span>
              <code>{getMobileMoneyUssdCode(selectedProduct.price * productQuantity)}</code>
              <a
                className="button button-primary"
                href={getMobileMoneyDialUrl(selectedProduct.price * productQuantity)}
              >
                {t.payWithMobileMoney}
              </a>
              <p>{t.paymentUssdHelp}</p>
            </div>
            <p className="payment-note">{t.paymentUnavailable}</p>
          </> : modal === "product" && selectedProduct ? <>
            <div className="product-modal-grid">
              <div className="product-modal-gallery">
                <div className="product-gallery-stage">
                  {selectedProduct.media[activeMediaIndex]?.type === "video" ? (
                    <video
                      key={selectedProduct.media[activeMediaIndex].url}
                      className="product-modal-video"
                      src={selectedProduct.media[activeMediaIndex].url}
                      controls
                      playsInline
                      preload="metadata"
                      aria-label={`${selectedProduct.name} product video`}
                    />
                  ) : (
                    <div
                      className="product-modal-image"
                      role="img"
                      aria-label={`${selectedProduct.name} product photo`}
                      onPointerDown={startProductSwipe}
                      onPointerUp={finishProductSwipe}
                      onPointerCancel={() => {
                        productSwipeStart.current = null;
                      }}
                      style={{
                        backgroundImage: `url("${selectedProduct.media[activeMediaIndex]?.url ?? selectedProduct.image}")`,
                        transform: `scale(${productZoom})`,
                      }}
                    />
                  )}
                  {selectedProduct.media.length > 1 && (
                    <>
                      <button
                        className="product-gallery-arrow is-previous"
                        type="button"
                        aria-label="Previous product photo"
                        onClick={() => changeProductMedia(-1)}
                      >
                        <Icon name="arrow" size={18} />
                      </button>
                      <button
                        className="product-gallery-arrow is-next"
                        type="button"
                        aria-label="Next product photo"
                        onClick={() => changeProductMedia(1)}
                      >
                        <Icon name="arrow" size={18} />
                      </button>
                      <span className="product-gallery-count" aria-live="polite">
                        {activeMediaIndex + 1} / {selectedProduct.media.length}
                      </span>
                    </>
                  )}
                  {selectedProduct.media[activeMediaIndex]?.type !== "video" && (
                    <div className="product-gallery-zoom" aria-label="Product photo zoom controls">
                      <button
                        type="button"
                        aria-label="Zoom out"
                        onClick={() => adjustProductZoom(-1)}
                        disabled={productZoom <= 1}
                      >
                        −
                      </button>
                      <span aria-live="polite">{Math.round(productZoom * 100)}%</span>
                      <button
                        type="button"
                        aria-label="Zoom in"
                        onClick={() => adjustProductZoom(1)}
                        disabled={productZoom >= 3}
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
                {selectedProduct.media.length > 1 && (
                  <div className="product-media-thumbnails" aria-label="Product photos and videos">
                    {selectedProduct.media.map((media, index) => (
                      <button
                        key={`${media.type}-${media.url}`}
                        type="button"
                        className={index === activeMediaIndex ? "active" : ""}
                        aria-label={`View product ${media.type} ${index + 1}`}
                        aria-pressed={index === activeMediaIndex}
                        onClick={() => {
                          setActiveMediaIndex(index);
                          setProductZoom(1);
                        }}
                      >
                        {media.type === "video" ? (
                          <span>Video</span>
                        ) : (
                          <span
                            className="product-media-thumbnail-photo"
                            style={{ backgroundImage: `url("${media.url}")` }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="product-modal-content">
                <span className="section-kicker">{categoryLabels[language][selectedProduct.category]}</span>
                <h2 id="modal-title">{selectedProduct.name}</h2>
                <p className="product-modal-description">{selectedProduct.description}</p>
                <strong className="product-modal-price">RWF {formatPrice(selectedProduct.price)}</strong>
                <div className="modal-quantity">
                  <span>{t.quantity}</span>
                  <div className="quantity-control">
                    <button type="button" aria-label={t.decreaseQuantity} onClick={() => setProductQuantity((quantity) => Math.max(1, quantity - 1))}>−</button>
                    <strong>{productQuantity}</strong>
                    <button type="button" aria-label={t.increaseQuantity} onClick={() => setProductQuantity((quantity) => quantity + 1)}>+</button>
                  </div>
                </div>
                <div className="product-purchase-actions">
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => addToCart(selectedProduct, productQuantity)}
                  >
                    {t.addToCart}
                    <Icon name="bag" />
                  </button>
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => openPayment(selectedProduct, productQuantity)}
                  >
                    {t.buyNow}
                  </button>
                </div>
                <div className="product-contact-actions">
                  <a
                    className="button button-secondary"
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(selectedProductMessage)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon name="whatsapp" />
                    {t.productWhatsapp}
                  </a>
                  <a
                    className="button button-secondary"
                    href={`mailto:${businessEmail}?subject=${encodeURIComponent(`Product question: ${selectedProduct.name}`)}&body=${encodeURIComponent(selectedProductMessage)}`}
                  >
                    <Icon name="mail" />
                    {t.productEmail}
                  </a>
                </div>
              </div>
            </div>
          </> : modal === "cart" && orderConfirmation ? <>
            <span className="section-kicker">{t.shoppingBag}</span>
            <h2 id="modal-title">{t.orderReceived}</h2>
            <p className="order-confirmation-copy">{t.orderConfirmation}</p>
            <div className="order-reference">
              <span>{t.orderReference}</span>
              <strong>{orderConfirmation.id.slice(0, 8).toUpperCase()}</strong>
            </div>
            <div className="order-payment">
              <strong>{t.paymentTitle}</strong>
              <span>RWF {formatPrice(orderConfirmation.totalAmount)}</span>
              <code>{getMobileMoneyUssdCode(orderConfirmation.totalAmount)}</code>
              <a
                className="button button-primary"
                href={getMobileMoneyDialUrl(orderConfirmation.totalAmount)}
              >
                {t.payWithMobileMoney}
              </a>
              <p>{t.paymentUnavailable}</p>
            </div>
            <div className="cart-actions order-followup-actions">
              <a
                className="button button-primary"
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(orderConfirmation.message)}`}
                target="_blank"
                rel="noreferrer"
              >
                <Icon name="whatsapp" />
                {t.sendDetailsWhatsapp}
              </a>
              <a
                className="button button-secondary"
                href={`mailto:${businessEmail}?subject=${encodeURIComponent("Order for Romeo Electronic Ltd")}&body=${encodeURIComponent(orderConfirmation.message)}`}
              >
                <Icon name="mail" />
                {t.sendDetailsEmail}
              </a>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setModal(null)}
              >
                {t.continueShopping}
              </button>
            </div>
          </> : modal === "cart" ? <>
            <span className="section-kicker">{t.shoppingBag}</span>
            <h2 id="modal-title">{t.cartTitle}</h2>
            {cart.length ? <div className="cart-lines">
              {cart.map(({ product, quantity }) => (
                <div className="cart-line" key={product.id}>
                  <div className="cart-line-copy">
                    <strong>{product.name}</strong>
                    <span>RWF {formatPrice(product.price)} × {quantity}</span>
                  </div>
                  <div className="quantity-control">
                    <button type="button" aria-label={`${t.decreaseQuantity}: ${product.name}`} onClick={() => changeCartQuantity(product.id, -1)}>−</button>
                    <strong>{quantity}</strong>
                    <button type="button" aria-label={`${t.increaseQuantity}: ${product.name}`} onClick={() => changeCartQuantity(product.id, 1)}>+</button>
                  </div>
                </div>
              ))}
            </div> : <p className="cart-empty">{t.cartEmpty}</p>}
            <div className="cart-total"><span>{t.total}</span><strong>RWF {formatPrice(cartTotal)}</strong></div>
            <div className="cart-customer-fields">
              <input aria-label={t.name} autoComplete="name" placeholder={t.name} value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
              <input aria-label={t.phone} autoComplete="tel" placeholder={t.phone} type="tel" value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} />
              <p>{t.orderPrivacyNote}</p>
            </div>
            <div className="cart-actions">
              <button
                type="button"
                className="button button-primary"
                disabled={!cart.length || isSubmittingOrder}
                onClick={() => void placeOrder()}
              >
                {isSubmittingOrder ? "Saving order..." : t.placeOrder}
              </button>
            </div>
            {cartMessage && <p className="cart-message" role="status">{cartMessage}</p>}
          </> : null}
        </section>
      </div>}
    </main>
  );
}
