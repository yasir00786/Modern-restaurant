const express = require('express');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'database.json');

// Payment & WhatsApp Details
const RESTAURANT_WHATSAPP = '917541057207'; // WhatsApp number
const PAYMENT_PHONE = '7541057207';         // Payment mobile number
const PAYMENT_UPI_ID = '7541057207@ybl';    // Apna exact UPI ID yahan dalein (@ybl, @ibl, @okicici, @paytm etc.)

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return 'localhost';
}

const defaultDB = {
  tables: Array.from({ length: 12 }, (_, i) => ({
    table_no: i + 1,
    seats: i < 6 ? 4 : 6,
    status: 'Available'
  })),
  menu: [
    // ==================== NON-VEG (30 ITEMS) ====================
    { id: 1, category: 'Non-Veg', code: 'BC', name: 'Butter Chicken', description: 'Creamy tomato gravy with tender chicken', price: 320, is_veg: false, available: true },
    { id: 2, category: 'Non-Veg', code: 'CT', name: 'Chicken Tikka Masala', description: 'Grilled chicken in spiced onion-tomato gravy', price: 310, is_veg: false, available: true },
    { id: 3, category: 'Non-Veg', code: 'KC', name: 'Kadhai Chicken', description: 'Wok-tossed chicken with capsicum & whole spices', price: 300, is_veg: false, available: true },
    { id: 4, category: 'Non-Veg', code: 'CC', name: 'Chicken Curry', description: 'Homestyle spiced chicken curry', price: 260, is_veg: false, available: true },
    { id: 5, category: 'Non-Veg', code: 'HC', name: 'Handi Chicken', description: 'Slow-cooked chicken in earthen pot gravy', price: 340, is_veg: false, available: true },
    { id: 6, category: 'Non-Veg', code: 'CR', name: 'Chicken Rara', description: 'Chicken pieces cooked with minced keema', price: 360, is_veg: false, available: true },
    { id: 7, category: 'Non-Veg', code: 'CK', name: 'Chicken Korma', description: 'Mild royal cashew & yogurt gravy', price: 310, is_veg: false, available: true },
    { id: 8, category: 'Non-Veg', code: 'CD', name: 'Chicken Do Pyaza', description: 'Chicken cooked with double onions & spices', price: 290, is_veg: false, available: true },
    { id: 9, category: 'Non-Veg', code: 'CH', name: 'Chicken Hyderabadi', description: 'Spicy green herb & coconut gravy', price: 310, is_veg: false, available: true },
    { id: 10, category: 'Non-Veg', code: 'CL', name: 'Chicken Lababdar', description: 'Rich creamy tomato-cashew chicken curry', price: 330, is_veg: false, available: true },
    { id: 11, category: 'Non-Veg', code: 'CS', name: 'Chicken Saagwala', description: 'Tender chicken in fresh spinach gravy', price: 290, is_veg: false, available: true },
    { id: 12, category: 'Non-Veg', code: 'CK', name: 'Chicken Kolhapuri', description: 'Fiery red Maharashtrian spiced chicken', price: 310, is_veg: false, available: true },
    { id: 13, category: 'Non-Veg', code: 'CB', name: 'Chicken Biryani', description: 'Aromatic basmati rice with spiced chicken', price: 260, is_veg: false, available: true },
    { id: 14, category: 'Non-Veg', code: 'HB', name: 'Hyderabadi Dum Biryani', description: 'Slow-cooked dum chicken biryani with raita', price: 290, is_veg: false, available: true },
    { id: 15, category: 'Non-Veg', code: 'CF', name: 'Chicken Fried Rice', description: 'Wok-tossed rice with chicken & veggies', price: 210, is_veg: false, available: true },
    { id: 16, category: 'Non-Veg', code: 'MR', name: 'Mutton Rogan Josh', description: 'Classic Kashmiri aromatic mutton curry', price: 420, is_veg: false, available: true },
    { id: 17, category: 'Non-Veg', code: 'MK', name: 'Mutton Korma', description: 'Rich royal slow-cooked mutton gravy', price: 440, is_veg: false, available: true },
    { id: 18, category: 'Non-Veg', code: 'MH', name: 'Mutton Handi', description: 'Desi ghee spiced mutton in handi', price: 460, is_veg: false, available: true },
    { id: 19, category: 'Non-Veg', code: 'MC', name: 'Mutton Curry', description: 'Traditional dhaba-style mutton curry', price: 390, is_veg: false, available: true },
    { id: 20, category: 'Non-Veg', code: 'MB', name: 'Mutton Biryani', description: 'Fragrant rice layered with tender mutton', price: 380, is_veg: false, available: true },
    { id: 21, category: 'Non-Veg', code: 'KM', name: 'Keema Matar', description: 'Minced mutton cooked with green peas', price: 370, is_veg: false, available: true },
    { id: 22, category: 'Non-Veg', code: 'EC', name: 'Egg Curry', description: 'Boiled eggs in spiced onion-tomato gravy', price: 160, is_veg: false, available: true },
    { id: 23, category: 'Non-Veg', code: 'EM', name: 'Egg Masala', description: 'Thick tangy masala gravy with eggs', price: 170, is_veg: false, available: true },
    { id: 24, category: 'Non-Veg', code: 'EB', name: 'Egg Bhurji', description: 'Spicy Indian style scrambled eggs', price: 120, is_veg: false, available: true },
    { id: 25, category: 'Non-Veg', code: 'EY', name: 'Egg Biryani', description: 'Spiced basmati rice with masala eggs', price: 190, is_veg: false, available: true },
    { id: 26, category: 'Non-Veg', code: 'FC', name: 'Fish Curry', description: 'Coastal spiced tangy fish curry', price: 320, is_veg: false, available: true },
    { id: 27, category: 'Non-Veg', code: 'FM', name: 'Fish Masala', description: 'Boneless fish cooked in thick masala', price: 340, is_veg: false, available: true },
    { id: 28, category: 'Non-Veg', code: 'PC', name: 'Prawn Curry', description: 'Juicy prawns in spiced coconut-tomato gravy', price: 390, is_veg: false, available: true },
    { id: 29, category: 'Non-Veg', code: 'CG', name: 'Chilli Chicken Gravy', description: 'Indo-Chinese spicy garlic chicken gravy', price: 270, is_veg: false, available: true },
    { id: 30, category: 'Non-Veg', code: 'CN', name: 'Chicken Hakka Noodles', description: 'Stir-fried noodles with tender chicken', price: 220, is_veg: false, available: true },

    // ==================== VEG (20 ITEMS) ====================
    { id: 31, category: 'Veg', code: 'KP', name: 'Kadhai Paneer', description: 'Paneer tossed with bell peppers & fresh masala', price: 230, is_veg: true, available: true },
    { id: 32, category: 'Veg', code: 'PB', name: 'Paneer Butter Masala', description: 'Soft paneer cubes in buttery tomato gravy', price: 240, is_veg: true, available: true },
    { id: 33, category: 'Veg', code: 'SP', name: 'Shahi Paneer', description: 'Royal creamy cashew & saffron paneer gravy', price: 240, is_veg: true, available: true },
    { id: 34, category: 'Veg', code: 'PP', name: 'Palak Paneer', description: 'Fresh spinach puree with soft cottage cheese', price: 220, is_veg: true, available: true },
    { id: 35, category: 'Veg', code: 'MP', name: 'Matar Paneer', description: 'Green peas & paneer in homestyle gravy', price: 200, is_veg: true, available: true },
    { id: 36, category: 'Veg', code: 'PL', name: 'Paneer Lababdar', description: 'Rich grated paneer & tomato creamy gravy', price: 250, is_veg: true, available: true },
    { id: 37, category: 'Veg', code: 'PD', name: 'Paneer Do Pyaza', description: 'Paneer cooked with caramelized & diced onions', price: 230, is_veg: true, available: true },
    { id: 38, category: 'Veg', code: 'PB', name: 'Paneer Bhurji', description: 'Spiced crumbled paneer with herbs', price: 210, is_veg: true, available: true },
    { id: 39, category: 'Veg', code: 'MK', name: 'Malai Kofta', description: 'Soft paneer-potato dumplings in creamy gravy', price: 260, is_veg: true, available: true },
    { id: 40, category: 'Veg', code: 'MV', name: 'Mix Veg Curry', description: 'Seasonal vegetables in spiced masala', price: 180, is_veg: true, available: true },
    { id: 41, category: 'Veg', code: 'AG', name: 'Aloo Gobi', description: 'Cauliflower & potatoes tossed with turmeric', price: 160, is_veg: true, available: true },
    { id: 42, category: 'Veg', code: 'AJ', name: 'Aloo Jeera', description: 'Cumin tempered dry spiced potatoes', price: 140, is_veg: true, available: true },
    { id: 43, category: 'Veg', code: 'CM', name: 'Chana Masala', description: 'Tangy North Indian chickpea curry', price: 170, is_veg: true, available: true },
    { id: 44, category: 'Veg', code: 'RM', name: 'Rajma Masala', description: 'Slow-cooked red kidney beans in thick gravy', price: 170, is_veg: true, available: true },
    { id: 45, category: 'Veg', code: 'BM', name: 'Bhindi Masala', description: 'Okra stir-fried with onions & dry spices', price: 160, is_veg: true, available: true },
    { id: 46, category: 'Veg', code: 'MM', name: 'Mushroom Masala', description: 'Button mushrooms in rich onion-tomato gravy', price: 230, is_veg: true, available: true },
    { id: 47, category: 'Veg', code: 'MT', name: 'Matar Mushroom', description: 'Mushrooms & green peas in spiced curry', price: 220, is_veg: true, available: true },
    { id: 48, category: 'Veg', code: 'VK', name: 'Veg Kolhapuri', description: 'Spicy mixed veggies in red Kolhapuri masala', price: 200, is_veg: true, available: true },
    { id: 49, category: 'Veg', code: 'VB', name: 'Veg Biryani', description: 'Fragrant basmati rice with mixed vegetables', price: 200, is_veg: true, available: true },
    { id: 50, category: 'Veg', code: 'VP', name: 'Veg Pulao', description: 'Mildly spiced rice with peas & veggies', price: 170, is_veg: true, available: true },

    // ==================== STARTERS (20 ITEMS) ====================
    { id: 51, category: 'Starters', code: 'PT', name: 'Paneer Tikka', description: 'Smoky tandoori grilled cottage cheese cubes', price: 220, is_veg: true, available: true },
    { id: 52, category: 'Starters', code: 'PM', name: 'Paneer Malai Tikka', description: 'Creamy cashew marinated grilled paneer', price: 240, is_veg: true, available: true },
    { id: 53, category: 'Starters', code: 'HB', name: 'Hara Bhara Kabab', description: 'Crispy spinach, pea & potato patties', price: 180, is_veg: true, available: true },
    { id: 54, category: 'Starters', code: 'SR', name: 'Veg Spring Roll', description: 'Crispy rolls stuffed with noodles & veggies', price: 150, is_veg: true, available: true },
    { id: 55, category: 'Starters', code: 'VM', name: 'Veg Manchurian Dry', description: 'Fried veg balls tossed in garlic soy sauce', price: 180, is_veg: true, available: true },
    { id: 56, category: 'Starters', code: 'CP', name: 'Chilli Paneer Dry', description: 'Crispy paneer tossed with chillies & peppers', price: 220, is_veg: true, available: true },
    { id: 57, category: 'Starters', code: 'HP', name: 'Honey Chilli Potato', description: 'Crispy fries coated in sweet-spicy glaze', price: 170, is_veg: true, available: true },
    { id: 58, category: 'Starters', code: 'FF', name: 'French Fries', description: 'Classic salted crispy potato fries', price: 110, is_veg: true, available: true },
    { id: 59, category: 'Starters', code: 'CC', name: 'Crispy Corn', description: 'Golden spiced fried sweet corn kernels', price: 160, is_veg: true, available: true },
    { id: 60, category: 'Starters', code: 'VP', name: 'Veg Pakoda', description: 'Assorted crispy gram-flour veg fritters', price: 120, is_veg: true, available: true },
    { id: 61, category: 'Starters', code: 'MT', name: 'Mushroom Tikka', description: 'Char-grilled spiced button mushrooms', price: 210, is_veg: true, available: true },
    { id: 62, category: 'Starters', code: 'GC', name: 'Gobi Manchurian', description: 'Crispy cauliflower florets in tangy sauce', price: 170, is_veg: true, available: true },
    { id: 63, category: 'Starters', code: 'CT', name: 'Chicken Tikka', description: 'Tandoori roasted spiced boneless chicken', price: 280, is_veg: false, available: true },
    { id: 64, category: 'Starters', code: 'TC', name: 'Tandoori Chicken (Half)', description: 'Charcoal-grilled bone-in spiced chicken', price: 320, is_veg: false, available: true },
    { id: 65, category: 'Starters', code: 'MT', name: 'Chicken Malai Tikka', description: 'Melt-in-mouth creamy grilled chicken', price: 300, is_veg: false, available: true },
    { id: 66, category: 'Starters', code: 'SK', name: 'Chicken Seekh Kabab', description: 'Spiced minced chicken skewers from tandoor', price: 290, is_veg: false, available: true },
    { id: 67, category: 'Starters', code: 'CL', name: 'Chicken Lollipop', description: 'Crispy fried spicy chicken drumettes', price: 270, is_veg: false, available: true },
    { id: 68, category: 'Starters', code: 'CC', name: 'Chilli Chicken Dry', description: 'Wok-tossed spicy boneless chicken cubes', price: 260, is_veg: false, available: true },
    { id: 69, category: 'Starters', code: 'FF', name: 'Fish Fry (Amritsari)', description: 'Crispy spiced battered boneless fish strips', price: 310, is_veg: false, available: true },
    { id: 70, category: 'Starters', code: 'PP', name: 'Pepper Prawns', description: 'Pan-tossed black pepper garlic prawns', price: 370, is_veg: false, available: true },

    // ==================== MAIN COURSE (20 ITEMS) ====================
    { id: 71, category: 'Main Course', code: 'DM', name: 'Dal Makhani', description: 'Slow-cooked creamy black lentils with butter', price: 200, is_veg: true, available: true },
    { id: 72, category: 'Main Course', code: 'DT', name: 'Dal Tadka', description: 'Yellow dal tempered with ghee, garlic & cumin', price: 160, is_veg: true, available: true },
    { id: 73, category: 'Main Course', code: 'DF', name: 'Dal Fry', description: 'Spiced yellow lentils sautéed with onions', price: 150, is_veg: true, available: true },
    { id: 74, category: 'Main Course', code: 'TR', name: 'Tandoori Roti', description: 'Whole wheat flatbread baked in clay oven', price: 20, is_veg: true, available: true },
    { id: 75, category: 'Main Course', code: 'BR', name: 'Butter Roti', description: 'Tandoori roti topped with melted butter', price: 25, is_veg: true, available: true },
    { id: 76, category: 'Main Course', code: 'PN', name: 'Plain Naan', description: 'Soft leavened clay-oven flatbread', price: 40, is_veg: true, available: true },
    { id: 77, category: 'Main Course', code: 'BN', name: 'Butter Naan', description: 'Soft tandoori naan brushed with butter', price: 50, is_veg: true, available: true },
    { id: 78, category: 'Main Course', code: 'GN', name: 'Garlic Naan', description: 'Butter naan topped with fresh chopped garlic', price: 65, is_veg: true, available: true },
    { id: 79, category: 'Main Course', code: 'CN', name: 'Cheese Naan', description: 'Stuffed melted cheese tandoori naan', price: 90, is_veg: true, available: true },
    { id: 80, category: 'Main Course', code: 'LP', name: 'Laccha Paratha', description: 'Flaky layered whole wheat tandoori paratha', price: 55, is_veg: true, available: true },
    { id: 81, category: 'Main Course', code: 'MR', name: 'Missi Roti', description: 'Spiced gram-flour flatbread', price: 45, is_veg: true, available: true },
    { id: 82, category: 'Main Course', code: 'AK', name: 'Aloo Kulcha', description: 'Stuffed spiced potato clay-oven kulcha', price: 70, is_veg: true, available: true },
    { id: 83, category: 'Main Course', code: 'PK', name: 'Paneer Kulcha', description: 'Stuffed spiced paneer kulcha with butter', price: 90, is_veg: true, available: true },
    { id: 84, category: 'Main Course', code: 'SR', name: 'Steamed Rice', description: 'Plain fluffy basmati rice', price: 110, is_veg: true, available: true },
    { id: 85, category: 'Main Course', code: 'JR', name: 'Jeera Rice', description: 'Cumin tempered fragrant basmati rice', price: 140, is_veg: true, available: true },
    { id: 86, category: 'Main Course', code: 'PR', name: 'Peas Pulao', description: 'Mildly spiced basmati rice with green peas', price: 150, is_veg: true, available: true },
    { id: 87, category: 'Main Course', code: 'VT', name: 'Special Veg Thali', description: 'Dal, Paneer, Mix Veg, Rice, 2 Roti, Raita & Sweet', price: 260, is_veg: true, available: true },
    { id: 88, category: 'Main Course', code: 'NT', name: 'Special Non-Veg Thali', description: 'Chicken Curry, Dal, Rice, 2 Roti, Raita & Sweet', price: 320, is_veg: false, available: true },
    { id: 89, category: 'Main Course', code: 'VN', name: 'Veg Hakka Noodles', description: 'Stir-fried noodles with crunchy vegetables', price: 170, is_veg: true, available: true },
    { id: 90, category: 'Main Course', code: 'VF', name: 'Veg Fried Rice', description: 'Wok-tossed basmati rice with veggies & soy', price: 160, is_veg: true, available: true },

    // ==================== DRINKS (30 ITEMS) ====================
    { id: 91, category: 'Drinks', code: 'MC', name: 'Masala Chai', description: 'Hot special kulhad spiced tea', price: 30, is_veg: true, available: true },
    { id: 92, category: 'Drinks', code: 'GC', name: 'Ginger Chai', description: 'Strong fresh adrak Indian tea', price: 35, is_veg: true, available: true },
    { id: 93, category: 'Drinks', code: 'GT', name: 'Green Tea', description: 'Light healthy brewed green tea', price: 40, is_veg: true, available: true },
    { id: 94, category: 'Drinks', code: 'LT', name: 'Lemon Tea', description: 'Refreshing hot lemon honey tea', price: 40, is_veg: true, available: true },
    { id: 95, category: 'Drinks', code: 'HC', name: 'Hot Coffee', description: 'Classic frothy milk coffee', price: 50, is_veg: true, available: true },
    { id: 96, category: 'Drinks', code: 'CC', name: 'Cold Coffee', description: 'Chilled creamy blended iced coffee', price: 90, is_veg: true, available: true },
    { id: 97, category: 'Drinks', code: 'CI', name: 'Cold Coffee with Ice Cream', description: 'Rich cold coffee topped with vanilla scoop', price: 120, is_veg: true, available: true },
    { id: 98, category: 'Drinks', code: 'SL', name: 'Sweet Lassi', description: 'Thick Punjabi chilled yogurt lassi', price: 60, is_veg: true, available: true },
    { id: 99, category: 'Drinks', code: 'ML', name: 'Masala Lassi', description: 'Chilled spiced salted buttermilk', price: 55, is_veg: true, available: true },
    { id: 100, category: 'Drinks', code: 'MG', name: 'Mango Lassi', description: 'Creamy yogurt blended with sweet mango', price: 80, is_veg: true, available: true },
    { id: 101, category: 'Drinks', code: 'CB', name: 'Masala Chaas', description: 'Cool roasted-cumin spiced buttermilk', price: 40, is_veg: true, available: true },
    { id: 102, category: 'Drinks', code: 'FL', name: 'Fresh Lime Soda', description: 'Chilled lemon soda (Sweet / Salted)', price: 50, is_veg: true, available: true },
    { id: 103, category: 'Drinks', code: 'LW', name: 'Fresh Lime Water', description: 'Classic nimbu pani', price: 35, is_veg: true, available: true },
    { id: 104, category: 'Drinks', code: 'VM', name: 'Virgin Mojito', description: 'Mint, lime & fizzy sparkling cooler', price: 95, is_veg: true, available: true },
    { id: 105, category: 'Drinks', code: 'BM', name: 'Blue Lagoon Mocktail', description: 'Refreshing citrus blue curacao soda', price: 110, is_veg: true, available: true },
    { id: 106, category: 'Drinks', code: 'WM', name: 'Watermelon Cooler', description: 'Chilled minty watermelon refresher', price: 90, is_veg: true, available: true },
    { id: 107, category: 'Drinks', code: 'IT', name: 'Lemon Ice Tea', description: 'Chilled tangy brewed lemon iced tea', price: 80, is_veg: true, available: true },
    { id: 108, category: 'Drinks', code: 'PT', name: 'Peach Ice Tea', description: 'Sweet & crisp peach iced tea', price: 85, is_veg: true, available: true },
    { id: 109, category: 'Drinks', code: 'MS', name: 'Mango Shake', description: 'Thick creamy fresh mango milkshake', price: 100, is_veg: true, available: true },
    { id: 110, category: 'Drinks', code: 'BS', name: 'Banana Shake', description: 'Smooth sweet banana milkshake', price: 80, is_veg: true, available: true },
    { id: 111, category: 'Drinks', code: 'SS', name: 'Strawberry Shake', description: 'Creamy pink strawberry milkshake', price: 100, is_veg: true, available: true },
    { id: 112, category: 'Drinks', code: 'CS', name: 'Chocolate Shake', description: 'Rich chilled chocolate milkshake', price: 110, is_veg: true, available: true },
    { id: 113, category: 'Drinks', code: 'OS', name: 'Oreo Shake', description: 'Blended Oreo cookie & vanilla shake', price: 120, is_veg: true, available: true },
    { id: 114, category: 'Drinks', code: 'KS', name: 'KitKat Shake', description: 'Crunchy KitKat chocolate milkshake', price: 130, is_veg: true, available: true },
    { id: 115, category: 'Drinks', code: 'VS', name: 'Vanilla Shake', description: 'Classic chilled vanilla ice cream shake', price: 90, is_veg: true, available: true },
    { id: 116, category: 'Drinks', code: 'OJ', name: 'Fresh Orange Juice', description: 'Chilled freshly pressed orange juice', price: 90, is_veg: true, available: true },
    { id: 117, category: 'Drinks', code: 'PJ', name: 'Pineapple Juice', description: 'Sweet & tangy pineapple juice', price: 90, is_veg: true, available: true },
    { id: 118, category: 'Drinks', code: 'SD', name: 'Soft Drink (Coke / Sprite)', description: 'Chilled 250ml carbonated drink', price: 40, is_veg: true, available: true },
    { id: 119, category: 'Drinks', code: 'RB', name: 'Energy Drink (Red Bull)', description: 'Chilled energy drink can', price: 130, is_veg: true, available: true },
    { id: 120, category: 'Drinks', code: 'MW', name: 'Mineral Water (1L)', description: 'Sealed packaged drinking water', price: 25, is_veg: true, available: true }
  ],
  orders: []
};

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultDB, null, 2));
    return defaultDB;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/menu', (req, res) => {
  const db = readDB();
  res.json({
    restaurantName: 'Modern Restaurant',
    whatsapp: RESTAURANT_WHATSAPP,
    paymentPhone: PAYMENT_PHONE,
    paymentUpiId: PAYMENT_UPI_ID,
    menu: db.menu
  });
});

app.post('/api/menu', (req, res) => {
  const db = readDB();
  const { category, name, description, price, is_veg } = req.body;
  const newItem = {
    id: Date.now(),
    category: category || 'Main Course',
    code: (name || 'DI').slice(0, 2).toUpperCase(),
    name,
    description: description || '',
    price: Number(price) || 100,
    is_veg: Boolean(is_veg),
    available: true
  };
  db.menu.push(newItem);
  writeDB(db);
  res.json({ success: true, item: newItem });
});

app.get('/api/tables', (req, res) => {
  const db = readDB();
  const result = db.tables.map(t => {
    const tableOrders = db.orders.filter(o => o.table_no === t.table_no);
    const total_sales = tableOrders.reduce((sum, o) => sum + o.total, 0);
    return { ...t, total_orders: tableOrders.length, total_sales };
  });
  res.json(result);
});

app.post('/api/tables', (req, res) => {
  const db = readDB();
  const table_no = Number(req.body.table_no);
  const seats = Number(req.body.seats) || 4;
  if (!table_no || db.tables.some(t => t.table_no === table_no)) {
    return res.status(400).json({ error: 'Table number invalid hai ya pehle se exist karta hai.' });
  }
  db.tables.push({ table_no, seats, status: 'Available' });
  db.tables.sort((a, b) => a.table_no - b.table_no);
  writeDB(db);
  res.json({ success: true });
});

app.get('/api/qr/:tableNo', async (req, res) => {
  const tableNo = req.params.tableNo;
  const localIP = getLocalIP();
  const baseUrl = req.headers.host && !req.headers.host.includes('localhost')
    ? `${req.protocol}://${req.headers.host}`
    : `http://${localIP}:${PORT}`;
  const menuUrl = `${baseUrl}/?table=${tableNo}`;

  try {
    const qrDataUrl = await QRCode.toDataURL(menuUrl, { width: 320, margin: 2 });
    res.json({ tableNo, menuUrl, qrDataUrl });
  } catch (err) {
    res.status(500).json({ error: 'QR generation failed' });
  }
});

// Place Order (With 2 Order Modes + Payment Option)
app.post('/api/order', (req, res) => {
  const db = readDB();
  const { table_no, customer_name, items, order_type, payment_method } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart khali hai!' });
  }

  let subtotal = 0;
  const orderItems = [];
  for (const { id, qty } of items) {
    const product = db.menu.find(m => m.id === Number(id));
    if (product && qty > 0) {
      subtotal += product.price * qty;
      orderItems.push({ name: product.name, price: product.price, qty });
    }
  }

  if (orderItems.length === 0) {
    return res.status(400).json({ error: 'Valid items select karein.' });
  }

  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + gst;
  const tNo = Number(table_no) || 1;
  const order = {
    id: Date.now(),
    order_code: 'ORD-' + Date.now().toString().slice(-5),
    table_no: tNo,
    customer_name: customer_name || 'Guest',
    order_type: order_type || 'Direct',         // 'Direct' or 'WhatsApp'
    payment_method: payment_method || 'UPI',    // 'UPI' or 'Cash'
    items: orderItems,
    subtotal,
    gst,
    total,
    status: 'Pending',
    created_at: new Date().toLocaleString('en-IN')
  };

  db.orders.unshift(order);
  const tbl = db.tables.find(t => t.table_no === tNo);
  if (tbl) tbl.status = 'Occupied';
  writeDB(db);

  const lines = [
    `*Modern Restaurant - Order #${order.order_code}*`,
    `*Table:* ${tNo} | *Name:* ${order.customer_name}`,
    `*Payment:* ${order.payment_method === 'UPI' ? `UPI (${PAYMENT_PHONE})` : 'Cash at Counter'}`,
    `-----------------------`,
    ...orderItems.map(i => `${i.qty} x ${i.name} - ₹${i.price * i.qty}`),
    `-----------------------`,
    `Subtotal: ₹${subtotal}`,
    `GST (5%): ₹${gst}`,
    `*Total: ₹${total}*`
  ];
  const whatsappUrl = `https://wa.me/${RESTAURANT_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
  const upiUrl = `upi://pay?pa=${encodeURIComponent(PAYMENT_UPI_ID)}&pn=${encodeURIComponent('Modern Restaurant')}&am=${total}&cu=INR&tn=${encodeURIComponent(order.order_code)}`;

  res.json({ success: true, order, whatsappUrl, upiUrl, paymentPhone: PAYMENT_PHONE });
});

app.get('/api/orders', (req, res) => {
  const db = readDB();
  const tableFilter = req.query.table;
  const orders = tableFilter
    ? db.orders.filter(o => o.table_no === Number(tableFilter))
    : db.orders;
  res.json(orders);
});

app.patch('/api/orders/:id/status', (req, res) => {
  const db = readDB();
  const { status, table_no } = req.body;
  const order = db.orders.find(o => o.id === Number(req.params.id));
  if (order) order.status = status;
  if (status === 'Paid' && table_no) {
    const tbl = db.tables.find(t => t.table_no === Number(table_no));
    if (tbl) tbl.status = 'Available';
  }
  writeDB(db);
  res.json({ success: true });
});
app.use(express.static(path.join(__dirname, 'Public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'Public', 'index.html'));
});
app.listen(PORT, '0.0.0.0', () => {
  const ip = getLocalIP();
  console.log('\n==========================================');
  console.log('   Modern Restaurant Server is Running!   ');
  console.log('==========================================');
  console.log(`PC Browser Menu:   http://localhost:${PORT}/?table=1`);
  console.log(`Admin & QR Panel:  http://localhost:${PORT}/admin.html`);
  console.log(`Mobile Wi-Fi Menu: http://${ip}:${PORT}/?table=1`);
  console.log('==========================================\n');
});