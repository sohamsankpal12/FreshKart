require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')
const Category = require('./models/Category')
const Product  = require('./models/Product')
const User     = require('./models/User')
const Order    = require('./models/Order')

const categories = [
  { name: 'Dairy',           slug: 'dairy' },
  { name: 'Bakery',          slug: 'bakery' },
  { name: 'Fruits & Veg',    slug: 'fruits-veg' },
  { name: 'Meat & Fish',     slug: 'meat-fish' },
  { name: 'Grains & Pulses', slug: 'grains-pulses' },
  { name: 'Pantry',          slug: 'pantry' },
  { name: 'Beverages',       slug: 'beverages' },
  { name: 'Snacks',          slug: 'snacks' },
]

const productData = [
  { name: 'Organic Whole Milk',          cat: 'Dairy',           price: 89,  originalPrice: 120,  stock: 50,  rating: 4.7, reviews: 3812, image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&h=400&fit=crop', description: 'Full-cream organic whole milk from free-range grass-fed cows. No artificial hormones or antibiotics. Rich in calcium and Vitamin D.', badge: 'Organic',      unit: '1 L' },
  { name: 'Fresh Sourdough Bread',        cat: 'Bakery',          price: 150, originalPrice: null, stock: 30,  rating: 4.9, reviews: 2140, image: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400&h=400&fit=crop', description: 'Stone-baked artisan sourdough with a 48-hour fermented starter. Crispy crust, chewy crumb and mild tangy flavour.', badge: 'Fresh Today',  unit: '800 g' },
  { name: 'Avocados (Pack of 4)',          cat: 'Fruits & Veg',    price: 180, originalPrice: 240,  stock: 80,  rating: 4.5, reviews: 5670, image: 'https://images.unsplash.com/photo-1519162808019-7de1683fa2ad?w=400&h=400&fit=crop', description: 'Hand-picked Hass avocados at perfect ripeness. Rich in heart-healthy fats, potassium, and folate.', badge: 'Sale',         unit: 'Pack of 4' },
  { name: 'Free-Range Eggs',              cat: 'Dairy',           price: 120, originalPrice: null, stock: 100, rating: 4.8, reviews: 4320, image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&h=400&fit=crop', description: 'Large free-range eggs from hens with outdoor access year-round. Rich golden yolks and firm whites.', badge: null,          unit: 'Pack of 12' },
  { name: 'Basmati Rice',                 cat: 'Grains & Pulses', price: 350, originalPrice: 450,  stock: 60,  rating: 4.6, reviews: 2987, image: 'https://images.unsplash.com/photo-1594221708779-94832f4320d1?w=400&h=400&fit=crop', description: 'Aged premium basmati rice from the Himalayas. Naturally fragrant, gluten-free, and low-GI.', badge: 'Sale',         unit: '5 kg' },
  { name: 'Chicken Breast Fillets',       cat: 'Meat & Fish',     price: 280, originalPrice: 350,  stock: 40,  rating: 4.4, reviews: 3100, image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=400&h=400&fit=crop', description: 'Skinless boneless chicken breast fillets from outdoor-reared birds. High in protein and low in fat.', badge: 'Sale',         unit: '500 g' },
  { name: 'Greek Yoghurt',                cat: 'Dairy',           price: 99,  originalPrice: null, stock: 70,  rating: 4.7, reviews: 1890, image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=400&fit=crop', description: 'Thick and creamy strained Greek-style yoghurt with 10% fat. Live and active cultures for gut health.', badge: 'Organic',      unit: '500 g' },
  { name: 'Extra Virgin Olive Oil',       cat: 'Pantry',          price: 650, originalPrice: 850,  stock: 35,  rating: 4.8, reviews: 2240, image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop', description: 'Cold-pressed extra virgin olive oil from single-estate olives in Crete. Rich fruity flavour with a peppery finish.', badge: 'Best Seller',  unit: '750 ml' },
  { name: 'Seasonal Mixed Berries',       cat: 'Fruits & Veg',    price: 220, originalPrice: 280,  stock: 55,  rating: 4.5, reviews: 1650, image: 'https://images.unsplash.com/photo-1563746924237-f81d2a8bc476?w=400&h=400&fit=crop', description: 'Vibrant mix of strawberries, blueberries, raspberries, and blackberries picked at peak ripeness.', badge: 'Fresh Today',  unit: '400 g' },
  { name: 'Atlantic Salmon Fillets',      cat: 'Meat & Fish',     price: 750, originalPrice: 950,  stock: 25,  rating: 4.6, reviews: 1420, image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&h=400&fit=crop', description: 'Skin-on Atlantic salmon fillets. Rich in Omega-3 fatty acids, Vitamin D, and B12.', badge: null,          unit: '400 g' },
  { name: 'Amul Butter',                  cat: 'Dairy',           price: 58,  originalPrice: null, stock: 120, rating: 4.8, reviews: 6210, image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&h=400&fit=crop', description: 'Creamy pasteurised butter made from fresh cream. Rich in Vitamins A and D.', badge: 'Best Seller',  unit: '100 g' },
  { name: 'Paneer (Cottage Cheese)',      cat: 'Dairy',           price: 110, originalPrice: 140,  stock: 65,  rating: 4.6, reviews: 3340, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=400&fit=crop', description: 'Fresh soft paneer made from full-fat cow milk. High in protein and calcium.', badge: 'Fresh Today',  unit: '200 g' },
  { name: 'Whole Wheat Atta',             cat: 'Grains & Pulses', price: 280, originalPrice: 320,  stock: 90,  rating: 4.5, reviews: 4120, image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&h=400&fit=crop', description: 'Stone-ground whole wheat flour packed with natural fibre, vitamins, and minerals.', badge: 'Organic',      unit: '5 kg' },
  { name: 'Fresh Spinach',                cat: 'Fruits & Veg',    price: 35,  originalPrice: null, stock: 150, rating: 4.4, reviews: 2870, image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop', description: 'Farm-fresh baby spinach leaves, hand-picked and triple-washed. Loaded with iron and Vitamins C and K.', badge: 'Fresh Today',  unit: '250 g' },
  { name: 'Toor Dal (Split Pigeon Peas)', cat: 'Grains & Pulses', price: 175, originalPrice: 220,  stock: 75,  rating: 4.7, reviews: 5480, image: 'https://images.unsplash.com/photo-1645865891568-f71dd5d5fd28?w=400&h=400&fit=crop', description: 'Premium quality toor dal, naturally sun-dried and polished. High in plant-based protein and dietary fibre.', badge: 'Best Seller',  unit: '1 kg' },
  { name: 'Cold Pressed Coconut Oil',     cat: 'Pantry',          price: 380, originalPrice: 480,  stock: 45,  rating: 4.6, reviews: 1980, image: 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?w=400&h=400&fit=crop', description: '100% pure cold-pressed virgin coconut oil. Retains natural aroma, antioxidants, and MCFAs.', badge: 'Organic',      unit: '500 ml' },
  { name: 'Green Tea (25 Bags)',          cat: 'Beverages',       price: 145, originalPrice: 180,  stock: 200, rating: 4.5, reviews: 7230, image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=400&fit=crop', description: 'Premium Darjeeling green tea bags. Rich in antioxidants and L-theanine for calm focus.', badge: 'Best Seller',  unit: '25 bags' },
  { name: 'Fresh Orange Juice',           cat: 'Beverages',       price: 120, originalPrice: null, stock: 60,  rating: 4.7, reviews: 3150, image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&h=400&fit=crop', description: 'Freshly squeezed 100% pure orange juice with no added sugar or preservatives.', badge: 'Fresh Today',  unit: '1 L' },
  { name: 'Multigrain Digestive Biscuits',cat: 'Snacks',          price: 60,  originalPrice: 75,   stock: 180, rating: 4.3, reviews: 4890, image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=400&fit=crop', description: 'Crunchy multigrain biscuits made with oats, wheat, ragi, and flaxseeds. High in fibre.', badge: 'Sale',         unit: '250 g' },
  { name: 'Roasted Almonds',              cat: 'Snacks',          price: 420, originalPrice: 520,  stock: 85,  rating: 4.8, reviews: 2640, image: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=400&h=400&fit=crop', description: 'Lightly salted dry-roasted California almonds. Rich in Vitamin E and healthy fats.', badge: 'Best Seller',  unit: '250 g' },
  { name: 'Banana (Dozen)',               cat: 'Fruits & Veg',    price: 65,  originalPrice: null, stock: 200, rating: 4.5, reviews: 8910, image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop', description: 'Fresh ripe Robusta bananas. A great source of potassium, Vitamin B6, and quick energy.', badge: null,          unit: 'Dozen' },
  { name: 'Masoor Dal (Red Lentils)',     cat: 'Grains & Pulses', price: 140, originalPrice: 170,  stock: 95,  rating: 4.6, reviews: 3760, image: 'https://images.unsplash.com/photo-1585996568213-a89b03bf1f9f?w=400&h=400&fit=crop', description: 'Premium red split lentils. Cooks quickly, high in protein, iron, and folate.', badge: 'Sale',         unit: '1 kg' },
  { name: 'Tomatoes',                     cat: 'Fruits & Veg',    price: 45,  originalPrice: null, stock: 300, rating: 4.3, reviews: 5520, image: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400&h=400&fit=crop', description: 'Plump vine-ripened hybrid tomatoes. Rich in lycopene and Vitamin C.', badge: 'Fresh Today',  unit: '500 g' },
  { name: 'Honey (Raw & Unfiltered)',     cat: 'Pantry',          price: 299, originalPrice: 380,  stock: 55,  rating: 4.9, reviews: 4120, image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&h=400&fit=crop', description: '100% pure raw honey from Himalayan beekeepers. No added sugar, colour, or preservatives.', badge: 'Organic',      unit: '500 g' },
  { name: 'Multigrain Brown Bread',       cat: 'Bakery',          price: 85,  originalPrice: null, stock: 70,  rating: 4.4, reviews: 3280, image: 'https://images.unsplash.com/photo-1549931319-a545dcf3bc7b?w=400&h=400&fit=crop', description: 'Soft multigrain brown bread with oats, flaxseeds, and sunflower seeds. Zero maida, high in fibre.', badge: null,          unit: '400 g' },
]

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log('✅ Connected to MongoDB Atlas')

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
    ])
    console.log('🗑️  Cleared existing data')

    // Seed categories
    const createdCats = await Category.insertMany(categories)
    const catMap = Object.fromEntries(createdCats.map((c) => [c.name, c._id]))
    console.log(`📦 ${createdCats.length} categories seeded`)

    // Seed products
    const products = productData.map((p) => ({ ...p, categoryId: catMap[p.cat], cat: undefined }))
    await Product.insertMany(products)
    console.log(`🛍️  ${products.length} products seeded`)

    // Seed admin user
    const adminHash = await bcrypt.hash('Soham@123', 10)
    const custHash  = await bcrypt.hash('Test@1234', 10)

    const [admin, customer] = await User.insertMany([
      { fullName: 'Soham',    email: 'sohamsankpal12@gmail.com', password: adminHash, role: 'admin' },
      { fullName: 'John Doe', email: 'john@example.com',         password: custHash,  role: 'customer' },
    ])
    console.log('👥 2 users seeded')

    // Seed one sample order
    await Order.create({
      userId: customer._id,
      items:  [{ productId: null, name: 'Organic Whole Milk', price: 89, qty: 2 }],
      total:  178,
      status: 'pending',
    })
    console.log('🧾 1 sample order seeded')

    console.log('\n✅ Seed complete!')
    console.log('─────────────────────────────')
    console.log('Admin   → sohamsankpal12@gmail.com / Soham@123')
    console.log('Customer→ john@example.com / Test@1234')
    console.log('─────────────────────────────')
    process.exit(0)
  } catch (err) {
    console.error('❌ Seed failed:', err.message)
    process.exit(1)
  }
}

seed()
