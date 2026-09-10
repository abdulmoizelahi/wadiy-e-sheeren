/* =====================================================================
 * Wadiy e Sheeren — shared shop runtime
 * Product catalog, persisted cart (localStorage), nav wiring, and the
 * Product Detail Page renderer. Loaded by every page via:
 *   <script src="shop.js"></script>
 * Markup/classes in every page are left untouched — this file only
 * fills in data and wires behaviour onto ids that already exist (or
 * that were added purely as functional hooks, never visual changes).
 * ===================================================================== */
(function (global) {
  "use strict";

  /* ---------------------------------------------------------------
   * Helpers
   * ------------------------------------------------------------- */
  function slug(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }
  function formatRs(n) {
    return "Rs. " + Number(n || 0).toLocaleString("en-PK");
  }
  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }
  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  /* A tasteful inline placeholder tile for the brand-new Bakery &
   * Savouries products that have no real photography yet. Same
   * dimensions/box as every other product image, just a monogram on
   * the surface-container cream with a gold hairline ring, so the
   * grid/hero layouts are pixel-identical either way. */
  function placeholder(name) {
    var initial = (name || "?").trim().charAt(0).toUpperCase();
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">' +
      '<rect width="800" height="800" fill="#f2e0c2"/>' +
      '<circle cx="400" cy="400" r="220" fill="none" stroke="#D2A56B" stroke-width="3" opacity="0.55"/>' +
      '<text x="400" y="430" font-family="Georgia, \'Playfair Display\', serif" font-size="240" fill="#D2A56B" text-anchor="middle">' +
      initial +
      "</text></svg>";
    return "data:image/svg+xml," + encodeURIComponent(svg);
  }

  /* ---------------------------------------------------------------
   * Shared descriptive copy (per category) — used on the Product
   * Detail Page for Ingredients/Serving/Delivery blocks.
   * ------------------------------------------------------------- */
  var CATEGORY_COPY = {
    mithai: {
      ingredients:
        "Premium milk, refined sugar, ghee (clarified butter), select nuts, saffron and cardamom, prepared in small batches. <br /><br /><strong>Contains:</strong> Dairy, Tree Nuts. Prepared in a facility that handles gluten.",
      serving:
        "Store in a cool, dry place away from direct sunlight. Do not refrigerate to maintain the ideal texture. <br /><br />Best consumed within 7-10 days of receiving for optimal freshness and flavor. Serve at room temperature.",
      delivery:
        "Each box is carefully packed to ensure it arrives in pristine condition. <br /><br />Standard delivery within 2-3 business days. Next-day premium delivery available for select metropolitan areas.",
    },
    cake: {
      ingredients:
        "Wheat flour, farm-fresh eggs, butter, refined sugar, milk and natural flavouring, baked fresh to order. <br /><br /><strong>Contains:</strong> Gluten, Dairy, Egg. May contain traces of nuts.",
      serving:
        "Refrigerate on arrival and bring to room temperature before serving for the best texture. <br /><br />Best enjoyed within 3-4 days of delivery.",
      delivery:
        "Delivered in a rigid, cushioned cake box to protect its shape in transit. <br /><br />Standard delivery within 2-3 business days; select cities offer next-day delivery.",
    },
    bakery: {
      ingredients:
        "Wheat flour, butter, refined sugar, farm-fresh eggs and natural flavouring, baked fresh in small batches. <br /><br /><strong>Contains:</strong> Gluten, Dairy, Egg. May contain traces of nuts.",
      serving:
        "Store in an airtight container at room temperature. <br /><br />Best enjoyed within 3-5 days of delivery for peak freshness.",
      delivery:
        "Packed in a protective box to keep every piece intact. <br /><br />Standard delivery within 2-3 business days.",
    },
    savoury: {
      ingredients:
        "Wheat flour, seasonal vegetables and/or chicken, butter, house-blended spices, prepared fresh to order. <br /><br /><strong>Contains:</strong> Gluten, Dairy. May contain traces of egg.",
      serving:
        "Best served warm. Reheat in an oven at 160°C for 6-8 minutes to restore crispness — avoid microwaving. <br /><br />Best enjoyed within 2-3 days of delivery, or freeze on arrival.",
      delivery:
        "Packed chilled to preserve freshness in transit. <br /><br />Standard delivery within 1-2 business days for optimal quality.",
    },
  };

  var CATEGORY_LABEL = {
    mithai: "Mithai",
    cake: "Bakery",
    bakery: "Bakery",
    savoury: "Savouries",
  };
  var CATEGORY_COLLECTION = {
    mithai: "Mithai-Collection.html",
    cake: "Bakery-Collection.html",
    bakery: "Bakery-Collection.html",
    savoury: "Savouries-Collection.html",
  };

  /* ---------------------------------------------------------------
   * Product catalog
   *
   * unitWord      : label for the primary option group ("Weight",
   *                 "Size", "Box Quantity", "Quantity")
   * choices       : [{ key, label, price }] — price is the absolute
   *                 Rs. amount for that variant (already reflects
   *                 the base price shown on the product's card)
   * defaultKey    : which choice is pre-selected
   * packaging     : true only for Mithai + Cake products (Standard /
   *                 Gift Wrap, gift wrap adds a flat surcharge)
   * ------------------------------------------------------------- */
  var IMG = {
    pistaRoll:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCzCOfuhJ9B7RFLpOdTnr4Bwk5gu3vYbu3Wk-fykhevjiuwxSqbBHpPiZJRJaf8JDZOvxc7rq1L8ru1jYGrJF3KO2mW04yCEPVYJIMPin-tRgPa9Vmqs0QQLBGOHGrCxNdYu046FUHUaNnMSBbU3CDD8Mz3xut18CbZxzGqb_rPxBDtCBCWJv2lFEhGeSbjfkqO2AeNLCDA1-42FsDo8lBT-2qKck6XsaacjWmPU7O_UcSIZFoCqbLM",
    ladoo:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDui2WR5DOsZpJwujZdQbSbIiRFIK9NetQlENLZsBeREyROPj0Nmt8NBB5Q8Z5zcbNSSGk_IaG9KtUDbk2xG16w5oYletTrM79YK7fnSKnbA_AW3zK3LKZyLQNwNR0Hcaj48sSQgV9Zc1DhQYtYNNZ2zZRwJ2Nxl849ZuKJ01OyRkfLPLM70aZq1AZFcaLZ8LZKG8qiZcflKEodiIOsWKImmIHQw3lNEJHjJg05IXAYVB7CnFH8z9ss",
    saffronCake:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBw6y4RMvBWRqx_ra9De3O8fuoBNojGZ5k1s0EbegjsIb0aAtjTM1DxmfGrbbfA6Ri3dSoReXHyWXbVYEpW-I0Z52-wJzWhEU6rtSL9Sz5QFF1GcJTHnRbUH0fBs2dK2pkgfGBbTeO8Zbr94nUJgY8IJXrqLSLeZfFcs-92glPpBn47EhZ7G7OuE0sgCwS3FX84tmA6c70cSMoAflVMvpR_MXhM0KFoSKup8cj1b-_Sc9NKqs9iG7OA",
    gulabJamun:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD8_Nok-UPRD5PkWWrRulbkuOeM3wWkXNh6lp7iRnT9BdOiIZjqR8GFSQTJdrOYiKaR7jU_ASBHgQaEOGwpTnxh945HkOnjhi5ZADawZ4gVijuM9Uo_DO28-3vkNTougWnfTzahivbBB6duemTN0cbtOqH-OcvCi3uRAoUfIxxHeESsOA-uLXvo-LzBTavwwfbglc7YK__Xvb0Kgz4xXkNXlN0_jNjSsjn4elsm4VEtlOe_arms74BC",
    bakarkhani:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBSFg1s-D7BsBGgZruJwuKmyX9wUhKhgj5IUKQFmw-rv2oQaR3ZxPVuWfxb7JcsdDXbJCvnQik92QjMUmTD5GZKmbiiSWb4s0Htv_oEwAQoF4IuAWxJNZ7pNTm4QZlZ-0S-etSt1aAyHg7rN0XylSiHbZFJmST8EoGJPxQ5Wt-n8hTudQY0LxQixjj_PqVWMEN4RDe0MXgmCNEhZMlztWnG8TD0gegaKhKRh0QmPNWFQLmyiHVIXlVH",
    fruitCake:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBjulxv6TJBBkMQ8zQXeE-v10VHofghfrf0M_XSV1clJbvTbyb34hO-Syu0qaLNOsIe35tr7oZuJLuyRuCUU2nW7H5zpDQusckM__ApTRj_wReSMOUMjTUBXjyyGVjxnWpK6gGMQd0yNgMnqIWIUx69Pn3Pq9UCPYXybi2GA-_8VJ0q_TQEHOov_sn0qLIKAS35azSMOhbB3SxP6384A8IUMs6W2zqu9kA0RWBwuamSS0MchlBpE5tA",
    motichoor:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBCHvu3Rqph4ZhHnVsOE0B1Dy8CfvPHyMLHtxiR4EgkW5CixNmykkCQo58ADuV8VrLb5hFrLGOqkWEKcWETlpfEKK3ej8D6segTfRqvFc_l99O-hMxkBhNqVZ7h1OXmOHNmm2L_lQNFZB8iMRocxm43GOw4BJOHs8SHngMtl7vLLQXomw1YULcU-b79zVZt6RqoYq-AS3VP_6p8njcwR0UJ_taHAJ8-Lh4TREeUIj4htcl0s0bAysasWg",
    kajuKatli:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBofT-L3B2MaVeEm0tDJCucdnAl9ksT0slWColDmMiWgVGaLgCytcz0I8v78rTzi8-f9TxaTnvOR_ZQJM2IERxh5EDg5ANo29XAQUKL0euWsbjx9-1r6g7Wp28Eq8tEBIGc4yUJT4WYBPr7Nk-zxRa3UVMvFTMxmqSeeQTqthSAkhSYtkXaW28t6eWBsxVARXUBU-0OQeo6QtjqObXi73ao-WrQ4xRsuaptftpBG2LYFa4fHwGoFn1Mfw",
    sugarFree:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBKMeDvFf2LSf8UmZ6yipisLc8VP7QcMA4Ki0ik186efS-zplDUjfu3ZhtD4T1boo7SfobZbn3_xlHhgcBXU8VVdGTNvXWkqRiMQKCk00Hag525DhXQz6gJs9rOCcTsOEH-8XVR2D1wQqnixZq9KjM4crEBlcNoW6ziBlX75kvUQgswO_9kuU0T2sqIdGtEOPcYELXOB3HMZX-kjOKrO1qZJoSU_1-m6X_AxMk19leJVeM4CvpNH68Ug",
  };

  function weightChoices(base500) {
    return [
      { key: "500g", label: "500g", price: base500 },
      { key: "1kg", label: "1kg", price: Math.round(base500 * 1.9) },
      { key: "2kg", label: "2kg", price: Math.round(base500 * 3.6) },
    ];
  }
  function kgChoices(base1kg) {
    return [
      { key: "500g", label: "500g", price: Math.round(base1kg * 0.55) },
      { key: "1kg", label: "1kg", price: base1kg },
      { key: "2kg", label: "2kg", price: Math.round(base1kg * 1.9) },
    ];
  }
  function boxChoices(baseBox, word, n1, n2, n3) {
    word = word || "Box of ";
    return [
      { key: "n1", label: word + n1, price: baseBox },
      { key: "n2", label: word + n2, price: Math.round(baseBox * 1.9) },
      { key: "n3", label: word + n3, price: Math.round(baseBox * 3.6) },
    ];
  }
  function cakeSizeChoices(baseSlice) {
    return [
      { key: "slice", label: "Slice", price: baseSlice },
      { key: "half", label: "Half Cake", price: Math.round(baseSlice * 2.8) },
      { key: "whole", label: "Whole Cake", price: Math.round(baseSlice * 5.3) },
    ];
  }
  function sizeChoices(baseMed) {
    return [
      { key: "small", label: "Small", price: Math.round(baseMed * 0.65) },
      { key: "medium", label: "Medium", price: baseMed },
      { key: "large", label: "Large", price: Math.round(baseMed * 1.4) },
    ];
  }
  function loafChoices(baseFull) {
    return [
      { key: "half", label: "Half Loaf", price: Math.round(baseFull * 0.58) },
      { key: "full", label: "Full Loaf", price: baseFull },
      { key: "large", label: "Large Loaf", price: Math.round(baseFull * 1.48) },
    ];
  }
  function pieceChoices(basePiece, n1, n2) {
    return [
      { key: "single", label: "Single Piece", price: basePiece },
      { key: "boxN1", label: "Box of " + n1, price: Math.round(basePiece * n1 * 0.9) },
      { key: "boxN2", label: "Box of " + n2, price: Math.round(basePiece * n2 * 0.86) },
    ];
  }

  var PACKAGING = [
    { key: "standard", label: "Standard", price: 0 },
    { key: "giftwrap", label: "Gift Wrap", price: 150 },
  ];

  var PRODUCTS = [
    /* ---------------- Mithai ---------------- */
    {
      id: "pistachio-barfi",
      name: "Pistachio Barfi",
      category: "mithai",
      image: IMG.pistaRoll,
      shortDesc: "Fine almond paste with premium pistachio filling",
      unitWord: "Weight",
      choices: weightChoices(1450),
      defaultKey: "500g",
      packaging: true,
    },
    {
      id: "royal-pista-roll",
      name: "Royal Pista Roll",
      category: "mithai",
      image: IMG.pistaRoll,
      shortDesc: "Fine almond paste with premium pistachio filling",
      unitWord: "Weight",
      choices: weightChoices(1450),
      defaultKey: "500g",
      packaging: true,
    },
    {
      id: "baklava-bites",
      name: "Baklava Bites",
      category: "mithai",
      image: IMG.pistaRoll,
      shortDesc: "Fine almond paste with premium pistachio filling",
      unitWord: "Weight",
      choices: weightChoices(1450),
      defaultKey: "500g",
      packaging: true,
    },
    {
      id: "premium-kaju-katli",
      name: "Premium Kaju Katli",
      category: "mithai",
      image: IMG.kajuKatli,
      shortDesc: "Smooth cashew fudge finished with delicate silver foil",
      unitWord: "Weight",
      choices: weightChoices(1450),
      defaultKey: "500g",
      packaging: true,
    },
    {
      id: "lotus-delight",
      name: "Lotus Delight",
      category: "mithai",
      image: IMG.ladoo,
      shortDesc: "A curated selection of our finest traditional ladoos",
      unitWord: "Weight",
      choices: kgChoices(2100),
      defaultKey: "1kg",
      packaging: true,
    },
    {
      id: "gulab-jamun-supreme",
      name: "Gulab Jamun Supreme",
      category: "mithai",
      image: IMG.gulabJamun,
      shortDesc: "Soft milk-solid dumplings in rose-scented syrup",
      unitWord: "Weight",
      choices: kgChoices(1200),
      defaultKey: "1kg",
      packaging: true,
    },
    {
      id: "chocolate-dates",
      name: "Chocolate Dates",
      category: "mithai",
      image: IMG.saffronCake,
      shortDesc: "Rich sponge soaked in Kashmiri saffron milk",
      unitWord: "Box Quantity",
      choices: boxChoices(850, "Box of ", 6, 12, 24),
      defaultKey: "n1",
      packaging: true,
    },
    {
      id: "premium-mix-mithai-box",
      name: "Premium Mix Mithai Box",
      category: "mithai",
      image: IMG.ladoo,
      shortDesc: "A curated selection of our finest traditional ladoos",
      unitWord: "Box Quantity",
      choices: boxChoices(2100, "Box of ", 6, 12, 24),
      defaultKey: "n1",
      packaging: true,
    },
    {
      id: "signature-ladoo-box",
      name: "Signature Ladoo Box",
      category: "mithai",
      image: IMG.ladoo,
      shortDesc: "A curated selection of our finest traditional ladoos",
      unitWord: "Box Quantity",
      choices: boxChoices(2100, "Box of ", 6, 12, 24),
      defaultKey: "n1",
      packaging: true,
    },
    {
      id: "classic-motichoor-box",
      name: "Classic Motichoor Box",
      category: "mithai",
      image: IMG.motichoor,
      shortDesc: "Traditional motichoor ladoo crafted for celebrations",
      unitWord: "Box Quantity",
      choices: boxChoices(1100, "Box of ", 6, 12, 24),
      defaultKey: "n1",
      packaging: true,
    },
    {
      id: "sugar-free-assortment",
      name: "Sugar-Free Assortment",
      category: "mithai",
      image: IMG.sugarFree,
      shortDesc: "A refined assortment of naturally indulgent sugar-free mithai",
      unitWord: "Box Quantity",
      choices: boxChoices(1400, "Box of ", 6, 12, 24),
      defaultKey: "n1",
      packaging: true,
    },
    {
      id: "saffron-milk-cake",
      name: "Saffron Milk Cake",
      category: "cake",
      image: IMG.saffronCake,
      shortDesc: "Rich sponge soaked in Kashmiri saffron milk",
      unitWord: "Size",
      choices: cakeSizeChoices(850),
      defaultKey: "slice",
      packaging: true,
    },
    {
      id: "old-school-fruit-cake",
      name: "Old-School Fruit Cake",
      category: "cake",
      image: IMG.fruitCake,
      shortDesc: "Classic English tea cake with premium dried fruits",
      unitWord: "Weight",
      choices: loafChoices(950),
      defaultKey: "full",
      packaging: true,
    },
    {
      id: "artisan-bakarkhani",
      name: "Artisan Bakarkhani",
      category: "bakery",
      image: IMG.bakarkhani,
      shortDesc: "Authentic layered flakes, baked to perfection",
      unitWord: "Box Quantity",
      choices: boxChoices(450, "Pack of ", 6, 12, 24),
      defaultKey: "n1",
      packaging: false,
    },

    /* ---------------- Bakery (new) ---------------- */
    {
      id: "brownies",
      name: "Brownies",
      category: "bakery",
      image: placeholder("Brownies"),
      shortDesc: "Fudgy dark chocolate brownies with a crackled top",
      unitWord: "Quantity",
      choices: pieceChoices(350, 6, 12),
      defaultKey: "single",
      packaging: false,
    },
    {
      id: "tea-cakes",
      name: "Tea Cakes",
      category: "cake",
      image: placeholder("Tea Cakes"),
      shortDesc: "Buttery, delicately spiced cakes perfect with chai",
      unitWord: "Size",
      choices: sizeChoices(1200),
      defaultKey: "medium",
      packaging: true,
    },
    {
      id: "cookies",
      name: "Cookies",
      category: "bakery",
      image: placeholder("Cookies"),
      shortDesc: "Hand-baked butter cookies with a delicate crumb",
      unitWord: "Box Quantity",
      choices: boxChoices(250, "Box of ", 6, 12, 24),
      defaultKey: "n1",
      packaging: false,
    },
    {
      id: "tres-leches",
      name: "Tres Leches",
      category: "cake",
      image: placeholder("Tres Leches"),
      shortDesc: "Soaked sponge cake finished with fresh cream",
      unitWord: "Size",
      choices: cakeSizeChoices(350),
      defaultKey: "slice",
      packaging: true,
    },
    {
      id: "cupcakes",
      name: "Cupcakes",
      category: "bakery",
      image: placeholder("Cupcakes"),
      shortDesc: "Moist, freshly frosted cupcakes in classic flavours",
      unitWord: "Quantity",
      choices: pieceChoices(180, 6, 12),
      defaultKey: "single",
      packaging: false,
    },
    {
      id: "banana-bread",
      name: "Banana Bread",
      category: "cake",
      image: placeholder("Banana Bread"),
      shortDesc: "Moist banana loaf baked with roasted walnuts",
      unitWord: "Weight",
      choices: loafChoices(950),
      defaultKey: "full",
      packaging: true,
    },

    /* ---------------- Savouries (new) ---------------- */
    {
      id: "chicken-patties",
      name: "Chicken Patties",
      category: "savoury",
      image: placeholder("Chicken Patties"),
      shortDesc: "Flaky pastry filled with spiced minced chicken",
      unitWord: "Box Quantity",
      choices: boxChoices(650, "Box of ", 6, 12, 24),
      defaultKey: "n1",
      packaging: false,
    },
    {
      id: "pizza-rolls",
      name: "Pizza Rolls",
      category: "savoury",
      image: placeholder("Pizza Rolls"),
      shortDesc: "Golden rolls stuffed with cheese and spiced toppings",
      unitWord: "Box Quantity",
      choices: boxChoices(700, "Box of ", 6, 12, 24),
      defaultKey: "n1",
      packaging: false,
    },
    {
      id: "croissants",
      name: "Croissants",
      category: "savoury",
      image: placeholder("Croissants"),
      shortDesc: "Buttery, flaky croissants baked fresh every morning",
      unitWord: "Box Quantity",
      choices: boxChoices(550, "Box of ", 4, 8, 12),
      defaultKey: "n1",
      packaging: false,
    },
    {
      id: "mini-sandwiches",
      name: "Mini Sandwiches",
      category: "savoury",
      image: placeholder("Mini Sandwiches"),
      shortDesc: "Assorted finger sandwiches for teas and gatherings",
      unitWord: "Box Quantity",
      choices: boxChoices(900, "Box of ", 10, 20, 30),
      defaultKey: "n1",
      packaging: false,
    },
    {
      id: "puff-pastry-snacks",
      name: "Puff Pastry Snacks",
      category: "savoury",
      image: placeholder("Puff Pastry Snacks"),
      shortDesc: "Crisp, golden puff pastry with savoury fillings",
      unitWord: "Box Quantity",
      choices: boxChoices(600, "Box of ", 6, 12, 24),
      defaultKey: "n1",
      packaging: false,
    },
  ];

  PRODUCTS.forEach(function (p) {
    p.collectionPage = CATEGORY_COLLECTION[p.category];
    p.categoryLabel = CATEGORY_LABEL[p.category];
    var copy = CATEGORY_COPY[p.category] || CATEGORY_COPY.bakery;
    p.ingredients = copy.ingredients;
    p.serving = copy.serving;
    p.delivery = copy.delivery;
  });

  function getProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id === id) return PRODUCTS[i];
    }
    return null;
  }
  function byCategory(cat, excludeId, limit) {
    var out = PRODUCTS.filter(function (p) {
      return p.category === cat && p.id !== excludeId;
    });
    if (out.length < limit) {
      PRODUCTS.forEach(function (p) {
        if (out.length >= limit) return;
        if (p.id === excludeId) return;
        if (out.indexOf(p) === -1) out.push(p);
      });
    }
    return out.slice(0, limit);
  }

  /* ---------------------------------------------------------------
   * Cart — localStorage-backed so it survives page navigation.
   * ------------------------------------------------------------- */
  var CART_KEY = "wadiy_cart_v1";
  function loadCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }
  function persistCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (e) {
      /* ignore (private browsing / storage disabled) */
    }
  }

  var Cart = (function () {
    var items = loadCart();
    var listeners = [];

    function notify() {
      persistCart(items);
      listeners.forEach(function (fn) {
        fn(items);
      });
    }
    function onChange(fn) {
      listeners.push(fn);
    }
    function find(lineId) {
      for (var i = 0; i < items.length; i++) {
        if (items[i].lineId === lineId) return items[i];
      }
      return null;
    }
    function add(entry) {
      var existing = find(entry.lineId);
      if (existing) {
        existing.qty += entry.qty;
      } else {
        items.push(entry);
      }
      notify();
    }
    function changeQty(lineId, delta) {
      var it = find(lineId);
      if (!it) return;
      it.qty += delta;
      if (it.qty < 1) it.qty = 1;
      notify();
    }
    function remove(lineId) {
      var it = find(lineId);
      items = items.filter(function (x) {
        return x.lineId !== lineId;
      });
      notify();
      return it;
    }
    function all() {
      return items;
    }
    function totalQty() {
      return items.reduce(function (s, it) {
        return s + it.qty;
      }, 0);
    }
    function subtotal() {
      return items.reduce(function (s, it) {
        return s + it.qty * it.price;
      }, 0);
    }

    // Keep the badge/drawer in sync if the cart is changed in another tab.
    window.addEventListener("storage", function (e) {
      if (e.key === CART_KEY) {
        items = loadCart();
        listeners.forEach(function (fn) {
          fn(items);
        });
      }
    });

    return {
      add: add,
      changeQty: changeQty,
      remove: remove,
      all: all,
      totalQty: totalQty,
      subtotal: subtotal,
      onChange: onChange,
    };
  })();

  /* ---------------------------------------------------------------
   * Page chrome: nav scroll-shrink, mobile drawer, cart drawer, toasts.
   * Identical behaviour to what previously lived inline on every page.
   * ------------------------------------------------------------- */
  function initChrome() {
    var reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    /* 1. Sticky nav padding on scroll */
    var nav = document.getElementById("site-nav");
    function handleNavScroll() {
      if (!nav) return;
      if (window.scrollY > 50) {
        nav.classList.add("py-3");
        nav.classList.remove("py-6");
      } else {
        nav.classList.add("py-6");
        nav.classList.remove("py-3");
      }
    }
    window.addEventListener("scroll", handleNavScroll, { passive: true });
    handleNavScroll();

    /* 1b. Homepage CTA buttons that need a real destination (index.html only) */
    var ctaLinks = {
      "hero-explore-collections": "Mithai-Collection.html",
      "hero-order-custom": "Custom-Order-Page.html",
      "custom-cta-start": "Custom-Order-Page.html",
      "custom-cta-corporate": "Custom-Order-Page.html",
      "mobile-shop-collections": "Mithai-Collection.html",
    };
    Object.keys(ctaLinks).forEach(function (id) {
      var el = document.getElementById(id);
      if (el)
        el.addEventListener("click", function () {
          window.location.href = ctaLinks[id];
        });
    });

    /* 2. Mobile navigation drawer */
    var menu = document.getElementById("mobile-menu");
    var mPanel = document.getElementById("mobile-menu-panel");
    var mBackdrop = document.getElementById("mobile-menu-backdrop");
    var toggleBtn = document.getElementById("menu-toggle");
    var menuCloseBtn = document.getElementById("menu-close");
    var mobileLinks = qsa(".mobile-link");
    var lastFocusedMenu = null;

    function openMenu() {
      if (!menu) return;
      lastFocusedMenu = document.activeElement;
      menu.classList.remove("hidden");
      document.body.classList.add("menu-open");
      if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "true");
      requestAnimationFrame(function () {
        if (mBackdrop) mBackdrop.classList.remove("opacity-0");
        if (mPanel) mPanel.classList.remove("translate-x-full");
      });
      if (menuCloseBtn) menuCloseBtn.focus();
    }
    function closeMenu() {
      if (!menu) return;
      if (mBackdrop) mBackdrop.classList.add("opacity-0");
      if (mPanel) mPanel.classList.add("translate-x-full");
      document.body.classList.remove("menu-open");
      if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
      var onEnd = function () {
        menu.classList.add("hidden");
        mPanel.removeEventListener("transitionend", onEnd);
      };
      if (mPanel) mPanel.addEventListener("transitionend", onEnd);
      if (lastFocusedMenu && typeof lastFocusedMenu.focus === "function") {
        lastFocusedMenu.focus();
      }
    }
    if (toggleBtn) toggleBtn.addEventListener("click", openMenu);
    if (menuCloseBtn) menuCloseBtn.addEventListener("click", closeMenu);
    if (mBackdrop) mBackdrop.addEventListener("click", closeMenu);
    mobileLinks.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu && !menu.classList.contains("hidden")) {
        closeMenu();
      }
    });

    /* 3. Cart drawer + persisted cart rendering */
    var root = document.getElementById("cart-drawer-root");
    if (!root) return; // page has no cart drawer markup

    var panel = document.getElementById("cart-panel");
    var backdrop = document.getElementById("cart-backdrop");
    var closeBtn = document.getElementById("cart-close");
    var continueBtn = document.getElementById("cart-continue");
    var browseBtn = document.getElementById("cart-empty-browse");
    var checkoutBtn = document.getElementById("cart-checkout");
    var itemsEl = document.getElementById("cart-items");
    var emptyEl = document.getElementById("cart-empty");
    var footerEl = document.getElementById("cart-footer");
    var subtotalEl = document.getElementById("cart-subtotal");
    var countLabel = document.getElementById("cart-count-label");
    var itemTpl = document.getElementById("cart-item-template");
    var cartTriggers = qsa('button[aria-label="View cart"]');

    var badge = null;
    if (cartTriggers[0]) {
      var host = cartTriggers[0];
      host.style.position = "relative";
      badge = document.createElement("span");
      badge.id = "cart-badge";
      badge.setAttribute("aria-hidden", "true");
      badge.className =
        "absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-deep-brown text-white " +
        "text-[10px] leading-[18px] text-center font-semibold ring-2 ring-surface scale-0 transition-transform duration-200";
      host.appendChild(badge);
    }

    function renderCart() {
      if (!itemsEl || !itemTpl) return;
      itemsEl.innerHTML = "";
      var cartItems = Cart.all();
      var isEmpty = cartItems.length === 0;
      if (emptyEl) emptyEl.classList.toggle("hidden", !isEmpty);
      itemsEl.classList.toggle("hidden", isEmpty);
      if (footerEl) footerEl.classList.toggle("hidden", isEmpty);

      cartItems.forEach(function (it) {
        var node = itemTpl.content.firstElementChild.cloneNode(true);
        var img = node.querySelector("[data-img]");
        img.src = it.image;
        img.alt = it.name;
        node.querySelector("[data-name]").textContent = it.name;
        node.querySelector("[data-unit]").textContent = it.unitLabel
          ? formatRs(it.price) + " · " + it.unitLabel
          : formatRs(it.price);
        node.querySelector("[data-qty]").textContent = it.qty;
        node.querySelector("[data-line]").textContent = formatRs(
          it.price * it.qty,
        );
        node
          .querySelector("[data-inc]")
          .addEventListener("click", function () {
            Cart.changeQty(it.lineId, 1);
          });
        node
          .querySelector("[data-dec]")
          .addEventListener("click", function () {
            Cart.changeQty(it.lineId, -1);
          });
        node
          .querySelector("[data-remove]")
          .addEventListener("click", function () {
            var removed = Cart.remove(it.lineId);
            if (removed) {
              toast({
                variant: "info",
                title: "Removed from selection",
                message: removed.name,
              });
            }
          });
        itemsEl.appendChild(node);
      });

      var q = Cart.totalQty();
      if (subtotalEl) subtotalEl.textContent = formatRs(Cart.subtotal());
      if (countLabel)
        countLabel.textContent = q + (q === 1 ? " item" : " items");
      if (badge) {
        badge.textContent = q > 9 ? "9+" : String(q);
        badge.classList.toggle("scale-0", q === 0);
        badge.classList.toggle("scale-100", q > 0);
      }
    }
    Cart.onChange(renderCart);

    var lastFocusedCart = null;
    function openCart() {
      lastFocusedCart = document.activeElement;
      root.classList.remove("hidden");
      root.setAttribute("aria-hidden", "false");
      document.body.classList.add("cart-open");
      requestAnimationFrame(function () {
        backdrop.classList.remove("opacity-0");
        panel.classList.remove("translate-x-full");
      });
      if (closeBtn) closeBtn.focus();
    }
    function closeCart() {
      backdrop.classList.add("opacity-0");
      panel.classList.add("translate-x-full");
      document.body.classList.remove("cart-open");
      root.setAttribute("aria-hidden", "true");
      var done = function () {
        root.classList.add("hidden");
        panel.removeEventListener("transitionend", done);
      };
      if (reduceMotion) {
        done();
      } else {
        panel.addEventListener("transitionend", done);
      }
      if (lastFocusedCart && lastFocusedCart.focus) lastFocusedCart.focus();
    }

    cartTriggers.forEach(function (btn) {
      btn.addEventListener("click", openCart);
    });
    if (closeBtn) closeBtn.addEventListener("click", closeCart);
    if (backdrop) backdrop.addEventListener("click", closeCart);
    if (continueBtn) continueBtn.addEventListener("click", closeCart);
    if (browseBtn) browseBtn.addEventListener("click", closeCart);
    if (checkoutBtn)
      checkoutBtn.addEventListener("click", function () {
        if (Cart.all().length === 0) return;
        toast({
          variant: "success",
          title: "Checkout",
          message:
            "Proceeding with " +
            Cart.totalQty() +
            " item(s) · " +
            formatRs(Cart.subtotal()),
        });
      });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !root.classList.contains("hidden"))
        closeCart();
    });
    panel.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = qsa(
        'button, a[href], select, input, [tabindex]:not([tabindex="-1"])',
        panel,
      ).filter(function (el) {
        return el.offsetParent !== null;
      });
      if (!f.length) return;
      var first = f[0],
        last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    /* Toasts */
    var region = document.getElementById("toast-region");
    var toastTpl = document.getElementById("toast-template");
    var ICONS = {
      check:
        '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
      info: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
    };
    function toast(opts) {
      if (!region || !toastTpl) return;
      var el = toastTpl.content.firstElementChild.cloneNode(true);
      el.querySelector("[data-icon]").innerHTML =
        ICONS[opts.variant === "info" ? "info" : "check"];
      el.querySelector("[data-title]").textContent = opts.title || "";
      el.querySelector("[data-msg]").textContent = opts.message || "";
      var remove = function () {
        el.classList.add("toast-out");
        el.classList.remove("toast-in");
        var gone = function () {
          el.remove();
          el.removeEventListener("transitionend", gone);
        };
        if (reduceMotion) gone();
        else el.addEventListener("transitionend", gone);
      };
      el.querySelector("[data-close]").addEventListener("click", remove);
      region.appendChild(el);
      requestAnimationFrame(function () {
        el.classList.add("toast-in");
      });
      setTimeout(remove, 3400);
    }

    renderCart();

    global.Shop.openCart = openCart;
    global.Shop.toast = toast;
    global.Shop.addToCart = function (entry) {
      Cart.add(entry);
      openCart();
      toast({
        variant: "success",
        title: "Added to your selection",
        message: entry.name,
      });
    };
  }

  /* ---------------------------------------------------------------
   * Collection pages: "Select Options" / "Add to Cart" cards always
   * navigate to the product's detail page — variant selection always
   * happens there, never straight from a listing card.
   * ------------------------------------------------------------- */
  function wireCollectionSelectOptions(gridSelector) {
    var containers = gridSelector ? qsa(gridSelector) : [document.body];
    containers.forEach(function (grid) {
      grid.addEventListener("click", function (e) {
        var btn = e.target.closest("button");
        if (!btn) return;
        var card = e.target.closest(".card-frame");
        if (!card) return;
        var h4 = card.querySelector("h4, h3");
        if (!h4) return;
        var id = slug(h4.textContent);
        e.preventDefault();
        window.location.href =
          "Product-Detail-Page.html?product=" + encodeURIComponent(id);
      });
    });
  }

  /* ---------------------------------------------------------------
   * Product Detail Page renderer
   * ------------------------------------------------------------- */
  function buildOptionButton(choice, selected, onPick) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = choice.label;
    btn.dataset.key = choice.key;
    setOptionButtonState(btn, selected);
    btn.addEventListener("click", function () {
      onPick(choice.key);
    });
    return btn;
  }
  function setOptionButtonState(btn, selected) {
    btn.className = selected
      ? "border border-deep-brown bg-deep-brown px-6 py-2 font-label-md text-label-md uppercase text-on-primary rounded-none"
      : "border border-deep-brown px-6 py-2 font-label-md text-label-md uppercase text-deep-brown hover:border-secondary transition-colors focus:border-secondary focus:ring-1 focus:ring-secondary rounded-none bg-background";
  }

  function renderProductDetail() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get("product");
    var product = getProduct(id) || PRODUCTS[0];

    var state = {
      optionKey: product.defaultKey,
      packagingKey: "standard",
      qty: 1,
    };

    function currentChoice() {
      for (var i = 0; i < product.choices.length; i++) {
        if (product.choices[i].key === state.optionKey) return product.choices[i];
      }
      return product.choices[0];
    }
    function currentPackaging() {
      for (var i = 0; i < PACKAGING.length; i++) {
        if (PACKAGING[i].key === state.packagingKey) return PACKAGING[i];
      }
      return PACKAGING[0];
    }
    function unitPrice() {
      var p = currentChoice().price;
      if (product.packaging) p += currentPackaging().price;
      return p;
    }

    /* Breadcrumb + masthead */
    var breadcrumbCat = qs("#pdp-breadcrumb-cat");
    var breadcrumbName = qs("#pdp-breadcrumb-name");
    if (breadcrumbCat) {
      breadcrumbCat.textContent = product.categoryLabel;
      breadcrumbCat.setAttribute("href", product.collectionPage);
    }
    if (breadcrumbName) breadcrumbName.textContent = product.name;

    var img = qs("#pdp-image");
    if (img) {
      img.src = product.image;
      img.alt = product.name;
    }
    var catLabel = qs("#pdp-category-label");
    if (catLabel) catLabel.textContent = product.categoryLabel;
    var titleEl = qs("#pdp-title");
    if (titleEl) titleEl.textContent = product.name;
    var descEl = qs("#pdp-desc");
    if (descEl) descEl.textContent = product.shortDesc;
    document.title = "Wadiy e Sheeren - " + product.name;
    var exploreAll = qs("#pdp-explore-all");
    if (exploreAll) exploreAll.setAttribute("href", product.collectionPage);

    var priceEl = qs("#pdp-price");
    var priceUnitEl = qs("#pdp-price-unit");

    /* Primary option group (Weight / Size / Box Quantity / Quantity) */
    var optionLabel = qs("#pdp-option-label");
    var optionButtons = qs("#pdp-option-buttons");
    if (optionLabel) optionLabel.textContent = product.unitWord;

    function renderOptionButtons() {
      if (!optionButtons) return;
      optionButtons.innerHTML = "";
      product.choices.forEach(function (choice) {
        var btn = buildOptionButton(
          choice,
          choice.key === state.optionKey,
          function (key) {
            state.optionKey = key;
            renderOptionButtons();
            renderPrice();
          },
        );
        optionButtons.appendChild(btn);
      });
    }

    /* Packaging group — Mithai & Cake only */
    var packagingGroup = qs("#pdp-packaging-group");
    var packagingButtons = qs("#pdp-packaging-buttons");
    if (packagingGroup) {
      packagingGroup.classList.toggle("hidden", !product.packaging);
    }
    function renderPackagingButtons() {
      if (!packagingButtons || !product.packaging) return;
      packagingButtons.innerHTML = "";
      PACKAGING.forEach(function (choice) {
        var btn = buildOptionButton(
          choice,
          choice.key === state.packagingKey,
          function (key) {
            state.packagingKey = key;
            renderPackagingButtons();
            renderPrice();
          },
        );
        packagingButtons.appendChild(btn);
      });
    }

    function renderPrice() {
      if (priceEl) priceEl.textContent = formatRs(unitPrice());
      if (priceUnitEl)
        priceUnitEl.textContent = "(per " + currentChoice().label + ")";
    }

    /* Quantity stepper */
    var qtyValueEl = qs("#pdp-qty-value");
    var qtyDecBtn = qs("#pdp-qty-dec");
    var qtyIncBtn = qs("#pdp-qty-inc");
    function renderQty() {
      if (qtyValueEl) qtyValueEl.textContent = state.qty;
    }
    if (qtyDecBtn)
      qtyDecBtn.addEventListener("click", function () {
        state.qty = Math.max(1, state.qty - 1);
        renderQty();
      });
    if (qtyIncBtn)
      qtyIncBtn.addEventListener("click", function () {
        state.qty += 1;
        renderQty();
      });

    /* Add to cart */
    var addBtn = qs("#pdp-add-to-cart");
    if (addBtn) {
      addBtn.addEventListener("click", function () {
        var choice = currentChoice();
        var pack = currentPackaging();
        var unitLabel = choice.label;
        var lineId = product.id + "::" + choice.key;
        if (product.packaging) {
          unitLabel += " · " + pack.label;
          lineId += "::" + pack.key;
        }
        global.Shop.addToCart({
          lineId: lineId,
          productId: product.id,
          name: product.name,
          image: product.image,
          unitLabel: unitLabel,
          price: unitPrice(),
          qty: state.qty,
        });
      });
    }

    /* Ingredients / Serving / Delivery */
    var ingredientsEl = qs("#pdp-ingredients");
    var servingEl = qs("#pdp-serving");
    var deliveryEl = qs("#pdp-delivery");
    if (ingredientsEl) ingredientsEl.innerHTML = product.ingredients;
    if (servingEl) servingEl.innerHTML = product.serving;
    if (deliveryEl) deliveryEl.innerHTML = product.delivery;

    /* Related products */
    var relatedGrid = qs("#pdp-related-grid");
    if (relatedGrid) {
      var related = byCategory(product.category, product.id, 4);
      relatedGrid.innerHTML = "";
      related.forEach(function (rp) {
        var card = document.createElement("div");
        card.className =
          "card-frame p-4 space-y-6 flex flex-col group border border-[#d2a56b33] transition-colors duration-300 hover:border-[rgba(210,165,107,0.8)]";
        card.innerHTML =
          '<a href="Product-Detail-Page.html?product=' +
          encodeURIComponent(rp.id) +
          '" class="block">' +
          '<div class="aspect-square overflow-hidden bg-surface-container">' +
          '<img class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" src="' +
          rp.image +
          '" alt="' +
          rp.name +
          '" loading="lazy" decoding="async" />' +
          "</div></a>" +
          '<div class="text-center flex-grow">' +
          '<h3 class="font-title-lg text-deep-brown mb-1">' +
          rp.name +
          "</h3>" +
          '<p class="font-body-md text-on-surface-variant mb-4 italic text-sm">' +
          rp.shortDesc +
          "</p>" +
          '<span class="font-title-lg text-label-md text-deep-brown mb-1">' +
          formatRs(rp.choices[0].price) +
          "</span>" +
          "</div>" +
          '<button type="button" class="w-full py-2.5 border border-deep-brown text-deep-brown font-label-uppercase text-label-uppercase transition-all duration-300 hover:bg-deep-brown hover:text-white">Select Options</button>';
        card
          .querySelector("button")
          .addEventListener("click", function () {
            window.location.href =
              "Product-Detail-Page.html?product=" + encodeURIComponent(rp.id);
          });
        relatedGrid.appendChild(card);
      });
    }

    renderOptionButtons();
    renderPackagingButtons();
    renderPrice();
    renderQty();
  }

  /* ---------------------------------------------------------------
   * Boot
   * ------------------------------------------------------------- */
  global.Shop = {
    slug: slug,
    formatRs: formatRs,
    PRODUCTS: PRODUCTS,
    getProduct: getProduct,
    byCategory: byCategory,
    Cart: Cart,
    wireCollectionSelectOptions: wireCollectionSelectOptions,
    renderProductDetail: renderProductDetail,
  };

  document.addEventListener("DOMContentLoaded", function () {
    initChrome();
    if (document.body.hasAttribute("data-page-product-detail")) {
      renderProductDetail();
    }
    var grid = document.getElementById("product-grid");
    if (grid) {
      wireCollectionSelectOptions("#product-grid");
      var sortSelect = document.getElementById("sort-select");
      var countEl = document.getElementById("product-count");
      var original = qsa(".card-frame", grid);
      if (countEl) countEl.textContent = original.length;
      function parsePrice(text) {
        return parseInt((text || "").replace(/[^0-9]/g, ""), 10) || 0;
      }
      if (sortSelect) {
        sortSelect.addEventListener("change", function () {
          var v = sortSelect.value;
          var arr = original.slice();
          if (v === "price-asc" || v === "price-desc") {
            arr.sort(function (a, b) {
              var pa = parsePrice(a.querySelector("span").textContent);
              var pb = parsePrice(b.querySelector("span").textContent);
              return v === "price-asc" ? pa - pb : pb - pa;
            });
          } else if (v === "name-asc") {
            arr.sort(function (a, b) {
              return a
                .querySelector("h4")
                .textContent.trim()
                .localeCompare(b.querySelector("h4").textContent.trim());
            });
          }
          arr.forEach(function (c) {
            grid.appendChild(c);
          });
        });
      }
    }
    // Any other product-card grid on the page (homepage trending /
    // best-sellers showcases) gets the same navigate-to-detail wiring.
    qsa(".card-frame").forEach(function (card) {
      if (grid && grid.contains(card)) return; // already wired above
      if (card.closest("#pdp-related-grid")) return; // wired individually in renderProductDetail
      card.addEventListener("click", function (e) {
        var btn = e.target.closest("button");
        if (!btn) return;
        var h4 = card.querySelector("h3, h4");
        if (!h4) return;
        var id = slug(h4.textContent);
        if (!getProduct(id)) return;
        window.location.href =
          "Product-Detail-Page.html?product=" + encodeURIComponent(id);
      });
    });
  });
})(window);
