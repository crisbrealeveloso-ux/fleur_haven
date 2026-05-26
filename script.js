// ===== SWIPER =====
const swiperEl = document.querySelector(".slider-wrapper");
if (swiperEl) {
  const swiper = new Swiper(".slider-wrapper", {
    loop: true,
    grabCursor: true,
    slidesPerView: 1,
    spaceBetween: 10,
    breakpoints: {
      800: {
        slidesPerView: 4,
        spaceBetween: 20,
      },
    },
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
      dynamicBullets: true,
    },
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
    on: {
      init: function () {
        this.update(); // ← force recalculate on init
      },
    },
  });

  // Force update after full page load
  window.addEventListener("load", () => {
    swiper.update();
  });
}

// ===== CATEGORY FILTER =====
const params = new URLSearchParams(window.location.search);
const category = params.get("category");

if (category) {
  const allCards = document.querySelectorAll(".shop-card");
  allCards.forEach((card) => {
    if (card.dataset.category !== category) {
      card.style.display = "none";
    }
  });
}

// ===== UPDATE TITLE BASED ON CATEGORY =====
const categoryTitles = {
  anniversary: "Anniversary Collection",
  birthday: "Birthday Collection",
  congratulatory: "Congratulatory Collection",
  sympathy: "Sympathy & Funeral Collection",
  thankyou: "Thank You Collection",
  apology: "Apology Collection",
  getwellsoon: "Get Well Soon Collection",
  romantic: "Romantic Collection",
};

if (category && categoryTitles[category]) {
  const titleEl = document.querySelector("#ShopProducts h2");
  if (titleEl) {
    titleEl.textContent = categoryTitles[category];
  }
}

// ===== PRODUCT DATA =====
const products = {
  "Sweet Heart": {
    img: "IMAGES/Flowers/Home page/1.png",
    original: "₱4,990.00",
    sale: "₱3,990.00 PHP",
    description:
      "A sweet and romantic bouquet of soft pink roses wrapped in elegant white paper. Perfect for expressing love and affection to someone special.",
  },
  "Pink Bubbles": {
    img: "IMAGES/Flowers/Home page/2.png",
    original: "₱4,190.00",
    sale: "₱3,990.00 PHP",
    description:
      "Soft, radiant, and full of grace — this bouquet of pink gerberas and champagne eustoma is the perfect way to show love and appreciation.",
  },
  "Into You": {
    img: "IMAGES/Flowers/Home page/3.png",
    original: "₱4,190.00",
    sale: "₱3,690.00 PHP",
    description:
      "A passionate arrangement that speaks volumes. Deep, rich blooms arranged to express your deepest feelings.",
  },
  "Darling Devotion": {
    img: "IMAGES/Flowers/Home page/4.png",
    original: "₱4,190.00",
    sale: "₱3,790.00 PHP",
    description:
      "A devoted bouquet of premium blooms for the one who holds your heart. Elegant, timeless, and full of meaning.",
  },
  "Candy Rush": {
    img: "IMAGES/Flowers/Home page/5.png",
    original: "₱4,190.00",
    sale: "₱3,490.00 PHP",
    description:
      "Bursting with color and sweetness, this bouquet is as delightful as candy. Perfect for birthdays and cheerful occasions.",
  },
  "Blush Rose": {
    img: "IMAGES/Flowers/Home page/6.png",
    original: "₱4,190.00",
    sale: "₱3,190.00 PHP",
    description:
      "Soft blush roses arranged with care and elegance. A classic choice for anyone who appreciates timeless beauty.",
  },
  Blushed: {
    img: "IMAGES/Flowers/Home page/7.png",
    original: "₱4,190.00",
    sale: "₱3,190.00 PHP",
    description:
      "A blushing bouquet of delicate petals that whispers romance and grace. Perfect for anniversaries and date nights.",
  },
  "Be Mine": {
    img: "IMAGES/Flowers/Home page/8.png",
    original: "₱4,190.00",
    sale: "₱3,490.00 PHP",
    description:
      "Say it all with flowers. This heartfelt bouquet is the perfect way to ask someone to be yours forever.",
  },
  Belle: {
    img: "IMAGES/Flowers/Home page/9.png",
    original: "₱4,190.00",
    sale: "₱5,200.00 PHP",
    description:
      "Beautiful and refined, just like its name. A stunning arrangement of premium blooms for someone truly special.",
  },
  Amalia: {
    img: "IMAGES/Flowers/Home page/10.png",
    original: "₱4,190.00",
    sale: "₱3,890.00 PHP",
    description:
      "A charming and graceful bouquet inspired by natural beauty. Perfect for any occasion worth celebrating.",
  },
  Esmeralde: {
    img: "IMAGES/Flowers/Anniversary/1.png",
    original: "₱4,190.00",
    sale: "₱3,490.00 PHP",
    description:
      "An elegant anniversary bouquet featuring premium roses and seasonal blooms. A timeless gift to celebrate your love story.",
  },
  Carmine: {
    img: "IMAGES/Flowers/Anniversary/4.png",
    original: "₱4,190.00",
    sale: "₱3,090.00 PHP",
    description:
      "Rich and passionate, Carmine is a bold anniversary bouquet that speaks of deep love and lasting commitment.",
  },
  "Belinda Tulips": {
    img: "IMAGES/Flowers/Anniversary/5.png",
    original: "₱4,190.00",
    sale: "₱2,790.00 PHP",
    description:
      "A graceful arrangement of fresh tulips perfect for celebrating love and new beginnings.",
  },
  "Expressions of Love": {
    img: "IMAGES/Flowers/Anniversary/6.png",
    original: "₱4,190.00",
    sale: "₱2,790.00 PHP",
    description:
      "Say everything you feel with this heartfelt bouquet. A beautiful expression of love for your most cherished moments.",
  },
  "Your Moment": {
    img: "IMAGES/Flowers/Anniversary/7.png",
    original: "₱4,190.00",
    sale: "₱2,490.00 PHP",
    description:
      "Celebrate your special moment with this stunning arrangement of fresh blooms.",
  },
  "Sincere Love": {
    img: "IMAGES/Flowers/Anniversary/8.png",
    original: "₱4,190.00",
    sale: "₱2,690.00 PHP",
    description:
      "A sincere and heartfelt bouquet that speaks of genuine love and deep affection.",
  },
  "Deeply in Love": {
    img: "IMAGES/Flowers/Apology/1.png",
    original: "₱4,190.00",
    sale: "₱2,590.00 PHP",
    description:
      "An apologetic yet loving bouquet to help mend hearts and rebuild connections.",
  },
  "Fire Sunset": {
    img: "IMAGES/Flowers/Apology/2.png",
    original: "₱4,190.00",
    sale: "₱2,790.00 PHP",
    description:
      "Warm and vibrant like a sunset, this bouquet is a heartfelt gesture of apology and reconciliation.",
  },
  Garnet: {
    img: "IMAGES/Flowers/Apology/3.png",
    original: "₱4,190.00",
    sale: "₱2,390.00 PHP",
    description:
      "Deep red garnet-inspired blooms to express your sincerest apologies.",
  },
  "Pink Puff": {
    img: "IMAGES/Flowers/Apology/4.png",
    original: "₱4,190.00",
    sale: "₱4,390.00 PHP",
    description:
      "Soft and gentle pink blooms to soften any heart and heal any misunderstanding.",
  },
  "Dawn Sunflower and Fruites": {
    img: "IMAGES/Flowers/Apology/5.png",
    original: "₱4,190.00",
    sale: "₱4,190.00 PHP",
    description:
      "A cheerful mix of sunflowers and seasonal fruits to brighten someone's day and say sorry with a smile.",
  },
  "My Princess": {
    img: "IMAGES/Flowers/Apology/7.png",
    original: "₱4,190.00",
    sale: "₱3,190.00 PHP",
    description:
      "A royal and delicate bouquet for the princess in your life. Perfect for apologies and sweet gestures.",
  },
  "Bernice Teddy Bouquet": {
    img: "IMAGES/Flowers/Birthday/1.png",
    original: "₱4,190.00",
    sale: "₱3,690.00 PHP",
    description:
      "A fun and adorable birthday bouquet complete with a teddy bear. Perfect for making someone's birthday extra special.",
  },
  "Sweeter Blooms": {
    img: "IMAGES/Flowers/Birthday/3.png",
    original: "₱4,190.00",
    sale: "₱3,690.00 PHP",
    description:
      "Celebrate birthdays with this sweet and colorful arrangement of fresh blooms.",
  },
  "Fire Lily": {
    img: "IMAGES/Flowers/Birthday/5.png",
    original: "₱4,190.00",
    sale: "₱2,790.00 PHP",
    description:
      "Bold and beautiful lilies to set a birthday celebration on fire with joy and excitement.",
  },
  Amity: {
    img: "IMAGES/Flowers/Birthday/10.png",
    original: "₱4,190.00",
    sale: "₱3,090.00 PHP",
    description:
      "A friendly and warm birthday bouquet to celebrate friendship and joy.",
  },
  "Grand Opening Flowers": {
    img: "IMAGES/Flowers/Congratulatory/1.png",
    original: "₱4,190.00",
    sale: "₱5,590.00 PHP",
    description:
      "Mark a grand opening with these impressive congratulatory flowers. Perfect for business launches and new beginnings.",
  },
  "Perfect Combination": {
    img: "IMAGES/Flowers/Congratulatory/2.png",
    original: "₱4,190.00",
    sale: "₱2,990.00 PHP",
    description:
      "A perfectly combined arrangement to congratulate someone on their achievement.",
  },
  "My Sweet Basket": {
    img: "IMAGES/Flowers/Congratulatory/3.png",
    original: "₱4,190.00",
    sale: "₱2,790.00 PHP",
    description:
      "A sweet basket of blooms to celebrate success and congratulate your loved ones.",
  },
  "Purple Dreams": {
    img: "IMAGES/Flowers/Congratulatory/4.png",
    original: "₱4,190.00",
    sale: "₱3,190.00 PHP",
    description:
      "Dream big and celebrate bigger with this stunning purple arrangement.",
  },
  "Bubble Gum": {
    img: "IMAGES/Flowers/Congratulatory/5.png",
    original: "₱4,190.00",
    sale: "₱2,690.00 PHP",
    description:
      "Fun, bubbly, and full of joy — a perfect congratulatory bouquet for happy occasions.",
  },
  "Eternal Serenity Arrangement": {
    img: "IMAGES/Flowers/Funeral/1.png",
    original: "₱4,190.00",
    sale: "₱7,590.00 PHP",
    description:
      "A serene and peaceful arrangement to honor and remember a loved one who has passed.",
  },
  "Faith and Adoration Sympathy Flowers": {
    img: "IMAGES/Flowers/Funeral/2.png",
    original: "₱4,190.00",
    sale: "₱7,790.00 PHP",
    description:
      "Express your deepest condolences with this faithful and adorned sympathy arrangement.",
  },
  "Petals of Quiet Memory": {
    img: "IMAGES/Flowers/Funeral/3.png",
    original: "₱4,190.00",
    sale: "₱2,800.00 PHP",
    description:
      "A quiet and gentle arrangement to honor the memory of someone dearly missed.",
  },
  "Peaceful Demise": {
    img: "IMAGES/Flowers/Funeral/4.png",
    original: "₱4,190.00",
    sale: "₱6,690.00 PHP",
    description:
      "A dignified and peaceful floral arrangement to pay respects to the departed.",
  },
  "Condolences Flower Stand": {
    img: "IMAGES/Flowers/Funeral/5.png",
    original: "₱4,190.00",
    sale: "₱7,290.00 PHP",
    description:
      "A grand condolence flower stand to express your heartfelt sympathy.",
  },
  "Funeral Flower Basket": {
    img: "IMAGES/Flowers/Funeral/6.png",
    original: "₱4,190.00",
    sale: "₱3,390.00 PHP",
    description:
      "A tasteful funeral flower basket to offer comfort and condolences.",
  },
  "Sympathy Flowers": {
    img: "IMAGES/Flowers/Funeral/7.png",
    original: "₱4,190.00",
    sale: "₱5,590.00 PHP",
    description:
      "Express your sympathy and support with this thoughtful floral arrangement.",
  },
  "Round Condolence Flowers": {
    img: "IMAGES/Flowers/Funeral/8.png",
    original: "₱4,190.00",
    sale: "₱6,890.00 PHP",
    description:
      "A round and elegant condolence arrangement to honor a life well lived.",
  },
  "White Condolence Flowers": {
    img: "IMAGES/Flowers/Funeral/9.png",
    original: "₱4,190.00",
    sale: "₱5,790.00 PHP",
    description:
      "Pure white blooms symbolizing peace and eternal rest for the dearly departed.",
  },
  "Simple Sympathy Flowers": {
    img: "IMAGES/Flowers/Funeral/10.png",
    original: "₱4,190.00",
    sale: "₱5,090.00 PHP",
    description:
      "A simple yet meaningful arrangement to offer comfort and love during difficult times.",
  },
  "Multi Color Bouquet": {
    img: "IMAGES/Flowers/Get well soon/1.png",
    original: "₱5,190.00",
    sale: "₱4,590.00 PHP",
    description:
      "A vibrant and colorful bouquet to brighten someone's day and wish them a speedy recovery.",
  },
  "Pink Mix Bouquet": {
    img: "IMAGES/Flowers/Get well soon/2.png",
    original: "₱5,190.00",
    sale: "₱3,590.00 PHP",
    description:
      "A cheerful mix of pink blooms to lift spirits and send get well soon wishes.",
  },
  "Basket Of Sun": {
    img: "IMAGES/Flowers/Get well soon/3.png",
    original: "₱5,190.00",
    sale: "₱2,690.00 PHP",
    description:
      "A sunny basket of blooms to bring warmth and positivity to someone on the mend.",
  },
  "Yellow Flower Basket": {
    img: "IMAGES/Flowers/Get well soon/4.png",
    original: "₱5,190.00",
    sale: "₱2,890.00 PHP",
    description:
      "Bright yellow flowers to bring sunshine and cheer to someone who needs it most.",
  },
  "Garden Bouquet": {
    img: "IMAGES/Flowers/Get well soon/5.png",
    original: "₱5,190.00",
    sale: "₱1,690.00 PHP",
    description:
      "A fresh garden-inspired bouquet to help someone feel better and refreshed.",
  },
  "Better Days": {
    img: "IMAGES/Flowers/Get well soon/7.png",
    original: "₱5,190.00",
    sale: "₱3,090.00 PHP",
    description:
      "Wishing better days ahead with this warm and uplifting get well soon bouquet.",
  },
  "Sunshine Galore": {
    img: "IMAGES/Flowers/Get well soon/9.png",
    original: "₱5,190.00",
    sale: "₱4,090.00 PHP",
    description:
      "A galore of sunshine-inspired blooms to brighten any recovery room.",
  },
  "Crimson Sun": {
    img: "IMAGES/Flowers/Romantic/2.png",
    original: "₱5,190.00",
    sale: "₱3,090.00 PHP",
    description:
      "Bold and passionate like a crimson sunset. The perfect romantic gesture for your special someone.",
  },
  "Beautiful You": {
    img: "IMAGES/Flowers/Romantic/5.png",
    original: "₱5,190.00",
    sale: "₱3,090.00 PHP",
    description:
      "Tell her she is beautiful with this stunning romantic bouquet crafted with love.",
  },
  "A Lifetime With You": {
    img: "IMAGES/Flowers/Romantic/9.png",
    original: "₱5,190.00",
    sale: "₱4,590.00 PHP",
    description:
      "A romantic bouquet for a lifetime of love. Perfect for proposals and anniversaries.",
  },
  "A Sunny Surprise Love Bundle": {
    img: "IMAGES/Flowers/Romantic/10.png",
    original: "₱5,190.00",
    sale: "₱4,690.00 PHP",
    description:
      "Surprise your love with this sunny and cheerful romantic bundle full of warmth and affection.",
  },
  "Red Honesty": {
    img: "IMAGES/Flowers/Thank you/1.png",
    original: "₱5,190.00",
    sale: "₱3,690.00 PHP",
    description:
      "Say thank you with honesty and sincerity through this bold red bouquet.",
  },
  Peachie: {
    img: "IMAGES/Flowers/Thank you/2.png",
    original: "₱5,190.00",
    sale: "₱3,590.00 PHP",
    description:
      "A soft and peachy bouquet to express gratitude and appreciation.",
  },
  "Carmelite Tulips": {
    img: "IMAGES/Flowers/Thank you/5.png",
    original: "₱5,190.00",
    sale: "₱2,690.00 PHP",
    description:
      "Elegant tulips in caramel tones to thank someone who has made a difference in your life.",
  },
  "Peach Perfect": {
    img: "IMAGES/Flowers/Thank you/7.png",
    original: "₱5,190.00",
    sale: "₱3,590.00 PHP",
    description:
      "Perfectly peach blooms to say thank you in the sweetest way possible.",
  },

  "Beautiful Heart": {
    img: "IMAGES/Flowers/Home page/10.png",
    original: "₱5,190.00",
    sale: "₱3,590.00 PHP",
    description:
      "Perfectly peach blooms to say thank you in the sweetest way possible.",
  },

  "Sunflower and Fruit Basket": {
    img: "IMAGES/Flowers/Birthday/2.png",
    original: "₱5,190.00",
    sale: "₱3,590.00 PHP",
    description:
      "Perfectly peach blooms to say thank you in the sweetest way possible.",
  },
};

// ===== PRODUCT DETAIL PAGE LOADER =====
const detailImg = document.getElementById("detailImg");
if (detailImg) {
  const params2 = new URLSearchParams(window.location.search);
  const name = params2.get("name");
  if (name && products[name]) {
    const p = products[name];
    document.getElementById("detailImg").src = p.img;
    document.getElementById("detailName").textContent = name;
    document.getElementById("detailOriginal").textContent = p.original;
    document.getElementById("detailSale").textContent = p.sale;
    document.getElementById("detailDesc").textContent = p.description;
  }
}

// ===== QUANTITY CONTROL =====
function changeQty(change) {
  const qtyEl = document.getElementById("qtyValue");
  if (qtyEl) {
    let current = parseInt(qtyEl.textContent);
    current = Math.max(1, current + change);
    qtyEl.textContent = current;
  }
}

const user = JSON.parse(localStorage.getItem("fleur_user"));
if (user) {
  console.log("Logged in as:", user.name);
}
