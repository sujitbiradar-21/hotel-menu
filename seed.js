export const BRAND = { name: 'The Grand Meridian', tagline: 'Hotel & Restaurant · Fine dining, all day', open: 7, close: 23 }
export const CATEGORIES = ['Breakfast', 'Starters', 'Main Course', "Chef's Specials", 'Desserts', 'Beverages']
const d = (id, category, name, price, emoji, description, tags) => ({ id, category, name, price, emoji, description, tags, image: '', available: true })
export const SEED = [
  d('d1', 'Breakfast', 'Masala Omelette Toast', 220, '🍳', 'Three-egg omelette with onion, chilli and coriander on buttered sourdough.', ['non-veg']),
  d('d2', 'Breakfast', 'Aloo Paratha & Curd', 260, '🫓', 'Stuffed whole-wheat flatbread, white butter, house curd and pickle.', ['veg']),
  d('d3', 'Breakfast', 'Idli Sambar Platter', 210, '🍚', 'Steamed rice cakes, lentil sambar, coconut and tomato chutneys.', ['veg', 'vegan', 'gluten-free']),
  d('d4', 'Starters', 'Paneer Tikka', 380, '🍢', 'Charcoal-grilled cottage cheese marinated in saffron yoghurt and spices.', ['veg', 'spicy', 'gluten-free']),
  d('d5', 'Starters', 'Chicken 65', 420, '🍗', 'Crisp curry-leaf fried chicken tossed with guntur chilli.', ['non-veg', 'spicy']),
  d('d6', 'Main Course', 'Butter Chicken', 560, '🍛', 'Tandoori chicken in a silky tomato-butter gravy. Served with naan.', ['non-veg']),
  d('d7', 'Main Course', 'Dal Makhani', 420, '🥘', 'Black lentils slow-cooked overnight with cream and smoked butter.', ['veg', 'gluten-free']),
  d('d8', 'Main Course', 'Vegetable Dum Biryani', 380, '🍲', 'Fragrant basmati layered with seasonal vegetables, sealed and slow-cooked.', ['veg', 'spicy']),
  d('d9', "Chef's Specials", 'Kashmiri Rogan Josh', 680, '🍖', 'Tender lamb braised with Kashmiri chilli, fennel and ginger.', ['non-veg', 'spicy', 'gluten-free']),
  d('d10', "Chef's Specials", 'Malabar Prawn Curry', 720, '🦐', 'Tiger prawns in a coconut-tamarind curry from the Kerala coast.', ['non-veg', 'spicy', 'gluten-free']),
  d('d11', "Chef's Specials", 'Wild Mushroom Risotto', 520, '🍄', 'Arborio rice, porcini, parmesan and truffle oil.', ['veg', 'gluten-free']),
  d('d12', 'Desserts', 'Gulab Jamun with Rabri', 240, '🍮', 'Warm milk dumplings in cardamom syrup with chilled rabri.', ['veg']),
  d('d13', 'Desserts', 'Chocolate Lava Cake', 320, '🍫', 'Molten dark-chocolate centre with vanilla bean ice cream.', ['veg']),
  d('d14', 'Beverages', 'Masala Chai', 120, '🍵', 'Assam tea simmered with ginger, cardamom and milk.', ['veg']),
  d('d15', 'Beverages', 'Fresh Lime Soda', 140, '🍋', 'Sweet, salted or mixed. Sparkling and served over ice.', ['veg', 'vegan', 'gluten-free']),
]
