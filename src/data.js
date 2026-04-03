export const defaultData = {
  taxRate: 5,
  branches: [
    { id: "b1", name: "Lado Sarai (HQ)", address: "F-123, Lado Sarai, New Delhi" },
    { id: "b2", name: "Malviya Nagar", address: "Shop 4, Main Market, Malviya Nagar" }
  ],
  inventory: {
    // b1: { "item-1": { inStock: false } }
  },
  orders: [],
  categories: [
    {
      id: "special",
      name: "Half Fried \"Special\"",
      description: ""
    },
    {
      id: "pasta",
      name: "Italiano Pazzzzta",
      description: ""
    },
    {
      id: "combos",
      name: "Combos",
      description: "Choose your base and main"
    },
    {
      id: "burgers",
      name: "Desi/Videshi Burgers",
      description: ""
    },
    {
      id: "fries",
      name: "Fries",
      description: "Loaded 'Sausy' and Masala Fries"
    },
    {
      id: "rolls",
      name: "Quesadillas & Rolls",
      description: ""
    },
    {
      id: "chinese",
      name: "Mast Wala \"Desi Chinese\"",
      description: ""
    },
    {
      id: "momos",
      name: "Momos",
      description: "Classic, Shot, and Sauce/Gravy Momos"
    },
    {
      id: "new",
      name: "New Launch",
      description: ""
    }
  ],
  items: [
    // HALF FRIED SPECIAL
    { id: "s1", categoryId: "special", name: "Crunchy Chicken Peri Peri Strips", basePrice: 150, isVeg: false },
    { id: "s2", categoryId: "special", name: "Cheesy Corn Balls", basePrice: 150, isVeg: true },
    { id: "s3", categoryId: "special", name: "Chicken Nuggets", basePrice: 150, isVeg: false },
    { id: "s4", categoryId: "special", name: "Kurkure Chaap", basePrice: 150, isVeg: true },
    { id: "s5", categoryId: "special", name: "Chicken Popcorns", basePrice: 150, isVeg: false },
    { id: "s6", categoryId: "special", name: "Sausy Chicken Popcorn", basePrice: 190, isVeg: false },
    { id: "s7", categoryId: "special", name: "Crunchy Chicken Lolipop", basePrice: 150, isVeg: false },
    { id: "s8", categoryId: "special", name: "KFC Chicken Lolipop", basePrice: 190, isVeg: false },
    { id: "s9", categoryId: "special", name: "Drums of Heaven", basePrice: 190, isVeg: false },

    // ITALIANO PAZZZZTA
    { id: "p1", categoryId: "pasta", name: "Creamy White Sauce Pasta", basePrice: 170, isVeg: true, addons: [{ name: "Add chicken", price: 40 }] },
    { id: "p2", categoryId: "pasta", name: "Makhani Sauce Pasta", basePrice: 170, isVeg: true, addons: [{ name: "Add chicken", price: 40 }] },
    { id: "p3", categoryId: "pasta", name: "Red Sauce Pasta", basePrice: 160, isVeg: true, addons: [{ name: "Add chicken", price: 40 }] },
    { id: "p4", categoryId: "pasta", name: "Veg Pasta In Butter Chicken Gravy", basePrice: 200, isVeg: true, addons: [{ name: "Add chicken", price: 40 }] },
    { id: "p5", categoryId: "pasta", name: "Butter Chicken Pasta", basePrice: 200, isVeg: false },

    // COMBOS
    { id: "c1", categoryId: "combos", name: "Veg Combo", basePrice: 160, isVeg: true, description: "Choose Base (Noodles/Rice) + Main (Mushroom/Chaap/Paneer/Manchurian)" },
    { id: "c2", categoryId: "combos", name: "Non-Veg Combo", basePrice: 160, isVeg: false, description: "Choose Base (Noodles/Rice) + Main (Chilli Chicken/Chicken Manchurian)" },

    // BURGERS
    { id: "b1", categoryId: "burgers", name: "Veg Indian Style Burger", basePrice: 80, isVeg: true },
    { id: "b2", categoryId: "burgers", name: "Tangy Spinach Corn & Cheese Burger", basePrice: 100, isVeg: true },
    { id: "b3", categoryId: "burgers", name: "Cheesy Chicken Burger", basePrice: 120, isVeg: false },
    { id: "b4", categoryId: "burgers", name: "Italian Crunchy Chicken Burger", basePrice: 120, isVeg: false },

    // FRIES
    { id: "f1", categoryId: "fries", name: "Fries in Tandoori Salsa Sauce", basePrice: 100, isVeg: true },
    { id: "f2", categoryId: "fries", name: "Cheesy Peri Peri Chatpata Fries", basePrice: 100, isVeg: true },
    { id: "f3", categoryId: "fries", name: "Half Fried Special 'SAUSY FRIES'", basePrice: 120, isVeg: true },
    { id: "f4", categoryId: "fries", name: "African Peri Peri Herb Fries", basePrice: 80, isVeg: true },
    { id: "f5", categoryId: "fries", name: "Special Indian Masala Fries", basePrice: 80, isVeg: true },

    // QUESADILLAS & ROLLS
    { id: "qr1", categoryId: "rolls", name: "Quesadilla - Veg", basePrice: 130, isVeg: true },
    { id: "qr2", categoryId: "rolls", name: "Quesadilla - Paneer", basePrice: 140, isVeg: true },
    { id: "qr3", categoryId: "rolls", name: "Quesadilla - Chicken", basePrice: 150, isVeg: false },
    { id: "qr4", categoryId: "rolls", name: "Soya Chaap Roll", basePrice: 100, isVeg: true },
    { id: "qr5", categoryId: "rolls", name: "Paneer Roll", basePrice: 120, isVeg: true },
    { id: "qr6", categoryId: "rolls", name: "Chicken Roll", basePrice: 140, isVeg: false },

    // DESI CHINESE (Half/Full handled via variants)
    { id: "dc1", categoryId: "chinese", name: "Dragon's breath Potato", variants: [{name: "Half", price: 100}, {name: "Full", price: 140}], isVeg: true },
    { id: "dc2", categoryId: "chinese", name: "Chilli Honey Potato", variants: [{name: "Half", price: 110}, {name: "Full", price: 150}], isVeg: true },
    { id: "dc3", categoryId: "chinese", name: "Chilli Mushroom", variants: [{name: "Half", price: 120}, {name: "Full", price: 160}], isVeg: true },
    { id: "dc4", categoryId: "chinese", name: "Chilli Chaap", variants: [{name: "Half", price: 100}, {name: "Full", price: 140}], isVeg: true },
    { id: "dc5", categoryId: "chinese", name: "Desi Chilli Chicken", variants: [{name: "Half", price: 120}, {name: "Full", price: 160}], isVeg: false },
    { id: "dc6", categoryId: "chinese", name: "Desi Chilli Paneer", variants: [{name: "Half", price: 120}, {name: "Full", price: 160}], isVeg: true },
    { id: "dc7", categoryId: "chinese", name: "Veg Manchurian", variants: [{name: "Half", price: 100}, {name: "Full", price: 140}], isVeg: true },
    { id: "dc8", categoryId: "chinese", name: "Chicken Manchurian", variants: [{name: "Half", price: 120}, {name: "Full", price: 160}], isVeg: false },
    
    // Fried Rice & Noodles
    { id: "dc9", categoryId: "chinese", name: "Veg Schzewan Fried Rice", basePrice: 160, isVeg: true },
    { id: "dc10", categoryId: "chinese", name: "Egg Schzewan Fried Rice", basePrice: 170, isVeg: false },
    { id: "dc11", categoryId: "chinese", name: "Chicken Schzewan Fried Rice", basePrice: 200, isVeg: false },
    { id: "dc12", categoryId: "chinese", name: "Veg Chilli Garlic Fried Rice", basePrice: 160, isVeg: true },
    { id: "dc13", categoryId: "chinese", name: "Egg Chilli Garlic Fried Rice", basePrice: 170, isVeg: false },
    { id: "dc14", categoryId: "chinese", name: "Chicken Chilli Garlic Fried Rice", basePrice: 200, isVeg: false },
    { id: "dc15", categoryId: "chinese", name: "Veg Fried Rice", basePrice: 140, isVeg: true },
    { id: "dc16", categoryId: "chinese", name: "Egg Fried Rice", basePrice: 150, isVeg: false },
    { id: "dc17", categoryId: "chinese", name: "Chicken Fried Rice", basePrice: 180, isVeg: false },
    { id: "dc18", categoryId: "chinese", name: "Stir Fry Hakka Noodles", variants: [{name: "Half", price: 100}, {name: "Full", price: 140}], addons: [{name: "Add Chicken", price: 40}, {name: "Add Egg", price: 10}], isVeg: true },
    { id: "dc19", categoryId: "chinese", name: "Desi Singapore Noodles", variants: [{name: "Half", price: 100}, {name: "Full", price: 140}], addons: [{name: "Add Chicken", price: 40}, {name: "Add Egg", price: 10}], isVeg: true },
    { id: "dc20", categoryId: "chinese", name: "Schezwan Noodles", variants: [{name: "Half", price: 100}, {name: "Full", price: 140}], addons: [{name: "Add Chicken", price: 40}, {name: "Add Egg", price: 10}], isVeg: true },
    { id: "dc21", categoryId: "chinese", name: "Chilli Garlic Noodles", variants: [{name: "Half", price: 130}, {name: "Full", price: 170}], addons: [{name: "Add Chicken", price: 40}, {name: "Add Egg", price: 10}], isVeg: true },
    
    // Spring Rolls
    { id: "sr1", categoryId: "chinese", name: "Veg Spring Rolls", basePrice: 100, isVeg: true },
    { id: "sr2", categoryId: "chinese", name: "Chicken Spring Rolls", basePrice: 140, isVeg: false },
    { id: "sr3", categoryId: "chinese", name: "Kurkure Veg Spring Rolls", basePrice: 140, isVeg: true },
    { id: "sr4", categoryId: "chinese", name: "Kurkure Chicken Spring Rolls", basePrice: 180, isVeg: false },

    // MOMOS
    { id: "m1", categoryId: "momos", name: "Real Chicken Momos", variants: [{name: "Steam Form", price: 60}, {name: "Fried Form", price: 90}], addons: [{name: "Make it Pan Fried", price: 20}, {name: "Make it KFC Style", price: 40}], isVeg: false },
    { id: "m2", categoryId: "momos", name: "Paneer Momos", variants: [{name: "Steam Form", price: 60}, {name: "Fried Form", price: 90}], addons: [{name: "Make it Pan Fried", price: 20}, {name: "Make it KFC Style", price: 40}], isVeg: true },
    { id: "m3", categoryId: "momos", name: "Veg Loaded Momos", variants: [{name: "Steam Form", price: 50}, {name: "Fried Form", price: 80}], addons: [{name: "Make it Pan Fried", price: 20}, {name: "Make it KFC Style", price: 40}], isVeg: true },
    
    { id: "m4", categoryId: "momos", name: "Veg Shot Momos", basePrice: 120, isVeg: true },
    { id: "m5", categoryId: "momos", name: "Paneer Shot Momos", basePrice: 140, isVeg: true },
    { id: "m6", categoryId: "momos", name: "Real Chicken Shot Momos", basePrice: 140, isVeg: false },
    
    { id: "m7", categoryId: "momos", name: "Butter Veg Momos", basePrice: 120, isVeg: true },
    { id: "m8", categoryId: "momos", name: "Butter Chicken Momos", basePrice: 150, isVeg: false },
    { id: "m9", categoryId: "momos", name: "Butter Paneer Momos", basePrice: 140, isVeg: true },
    { id: "m10", categoryId: "momos", name: "Veg Makhani Sauce Momos", basePrice: 120, isVeg: true },
    { id: "m11", categoryId: "momos", name: "Paneer Makhani Sauce Momos", basePrice: 140, isVeg: true },
    { id: "m12", categoryId: "momos", name: "Chicken Makhani Sauce Momos", basePrice: 150, isVeg: false },
    { id: "m13", categoryId: "momos", name: "Veg Gravy Momos", basePrice: 120, isVeg: true },
    { id: "m14", categoryId: "momos", name: "Paneer Gravy Momos", basePrice: 140, isVeg: true },
    { id: "m15", categoryId: "momos", name: "Chicken Gravy Momos", basePrice: 150, isVeg: false },

    // NEW LAUNCH
    { id: "nl1", categoryId: "new", name: "Honey Chilli Veg Momos", basePrice: 150, isVeg: true },
    { id: "nl2", categoryId: "new", name: "Honey Chilli Paneer Momos", basePrice: 150, isVeg: true },
    { id: "nl3", categoryId: "new", name: "Honey Chilli Chicken Momos", basePrice: 170, isVeg: false },
    { id: "nl4", categoryId: "new", name: "Chilli Veg Momos", basePrice: 140, isVeg: true },
    { id: "nl5", categoryId: "new", name: "Chilli Paneer Momos", basePrice: 140, isVeg: true },
    { id: "nl6", categoryId: "new", name: "Chilli Chicken Momos", basePrice: 160, isVeg: false },
    { id: "nl7", categoryId: "new", name: "Honey Garlic Paneer", basePrice: 160, isVeg: true },
    { id: "nl8", categoryId: "new", name: "Honey Garlic Chicken", basePrice: 180, isVeg: false },
    { id: "nl9", categoryId: "new", name: "Creamy Butter Garlic Paneer", basePrice: 180, isVeg: true },
    { id: "nl10", categoryId: "new", name: "Creamy Butter Garlic Chicken", basePrice: 200, isVeg: false }
  ]
};
