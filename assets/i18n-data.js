/* Extra EN/RU translation layer.
   The page scripts hold the catalogue and some labels in Georgian.
   This file translates that text in the page for "en" and "ru".
   The logo (brand) is not touched. */
(() => {
  const lang = (() => {
    try {
      return localStorage.getItem("madloba.lang") || "ka";
    } catch (error) {
      return "ka";
    }
  })();
  if (lang !== "en" && lang !== "ru") return;

  const IDX = lang === "en" ? 0 : 1;

  /* Georgian source text: "english text|русский текст" */
  const D = {
    /* ---- categories ---- */
    "ელექტრონიკა": "Electronics|Электроника",
    "ტელეფონები და აქსესუარები": "Phones and accessories|Телефоны и аксессуары",
    "კომპიუტერები": "Computers|Компьютеры",
    "ტელევიზორები და აუდიო": "TVs and audio|Телевизоры и аудио",
    "სახლი და ავეჯი": "Home and furniture|Дом и мебель",
    "ავეჯი": "Furniture|Мебель",
    "სამზარეულოს ნივთები": "Kitchenware|Кухонные товары",
    "დეკორი და ტექსტილი": "Decor and textiles|Декор и текстиль",
    "მოდა": "Fashion|Мода",
    "ტანსაცმელი": "Clothing|Одежда",
    "ფეხსაცმელი": "Shoes|Обувь",
    "ჩანთები და აქსესუარები": "Bags and accessories|Сумки и аксессуары",
    "სილამაზე და ჯანმრთელობა": "Beauty and health|Красота и здоровье",
    "მოვლა და პირადი ჰიგიენა": "Care and personal hygiene|Уход и личная гигиена",
    "სურსათი და სასმელი": "Food and drinks|Продукты и напитки",
    "გურმანული პროდუქტები": "Gourmet products|Гурманские продукты",
    "ღვინო და სასმელები": "Wine and drinks|Вино и напитки",
    "სპორტი": "Sports|Спорт",
    "სათამაშოები და ბავშვების პროდუქტები": "Toys and kids goods|Игрушки и детские товары",
    "ავტომობილები": "Cars|Автомобили",
    "მშენებლობა და რემონტი": "Construction and repair|Строительство и ремонт",
    "სახლი და ბაღი": "Home and garden|Дом и сад",
    "ხელნაკეთი პროდუქტები": "Handmade goods|Изделия ручной работы",
    "სხვა პროდუქტები": "Other products|Другие товары",
    "სხვა": "Other|Другое",

    /* ---- cities, regions ---- */
    "თბილისი": "Tbilisi|Тбилиси",
    "ბათუმი": "Batumi|Батуми",
    "ქუთაისი": "Kutaisi|Кутаиси",
    "რუსთავი": "Rustavi|Рустави",
    "ზუგდიდი": "Zugdidi|Зугдиди",
    "გორი": "Gori|Гори",
    "თელავი": "Telavi|Телави",
    "ფოთი": "Poti|Поти",
    "სამტრედია": "Samtredia|Самтредиа",
    "ოზურგეთი": "Ozurgeti|Озургети",
    "სამეგრელო": "Samegrelo|Самегрело",

    /* ---- shops ---- */
    "ქართული გემო": "Georgian Taste|Грузинский вкус",
    "თიხის სახლი": "Clay House|Глиняный дом",
    "მარანი 1834": "Marani 1834|Марани 1834",
    "ვერცხლის სახელოსნო": "Silver Workshop|Серебряная мастерская",
    "ტექ ნუკი": "Tech Nook|Тех Нук",
    "პურის სახლი": "Bread House|Хлебный дом",
    "ხის სახელოსნო": "Wood Workshop|Столярная мастерская",
    "ველის ყვავილები": "Wildflowers|Полевые цветы",
    "მართვის გუნდი": "Management team|Команда управления",
    "ნინო ბერიძე": "Nino Beridze|Нино Беридзе",

    /* ---- products ---- */
    "USB-C დამტენი 65W": "USB-C charger 65W|Зарядное устройство USB-C 65W",
    "საფერავი, ქვევრის ღვინო 750 მლ": "Saperavi, qvevri wine 750 ml|Саперави, вино в квеври 750 мл",
    "მთის თაფლი, 500 გრ": "Mountain honey, 500 g|Горный мёд, 500 г",
    "ვერცხლის ბეჭედი, ხელნაკეთი": "Silver ring, handmade|Серебряное кольцо, ручная работа",
    "თიხის ჩაიდანი, 1 ლ": "Clay teapot, 1 l|Глиняный чайник, 1 л",
    "შოთის პური, 5 ცალი": "Shoti bread, 5 pcs|Хлеб шоти, 5 шт.",
    "ტელეფონის ქეისი, ტყავისებრი": "Phone case, leather-like|Чехол для телефона, под кожу",
    "უკაბელო ყურსასმენები, ANC": "Wireless earbuds, ANC|Беспроводные наушники, ANC",
    "რქაწითელი, ქვევრის ღვინო 750 მლ": "Rkatsiteli, qvevri wine 750 ml|Ркацители, вино в квеври 750 мл",
    "ჩურჩხელა, კლასიკური": "Churchkhela, classic|Чурчхела, классическая",
    "Bluetooth სპიკერი, 20W": "Bluetooth speaker, 20W|Bluetooth-колонка, 20 Вт",
    "ველური ყვავილების თაიგული": "Wild flower bouquet|Букет полевых цветов",
    "ჭაჭა, 500 მლ": "Chacha, 500 ml|Чача, 500 мл",
    "ხელით ნაძერწი თასი": "Hand-thrown bowl|Чаша ручной лепки",
    "USB-C კაბელი, 2 მ": "USB-C cable, 2 m|Кабель USB-C, 2 м",
    "ყველის ნაკრები, 3 სახე": "Cheese set, 3 kinds|Набор сыров, 3 вида",
    "სურნელოვანი სანთელი, ლავანდა": "Scented candle, lavender|Ароматическая свеча, лаванда",
    "უკაბელო კლავიატურა": "Wireless keyboard|Беспроводная клавиатура",
    "ვერცხლის საყურეები, მინანქრით": "Silver earrings, enamel|Серебряные серьги с эмалью",
    "ბამბის პირსახოცების ნაკრები": "Cotton towel set|Набор хлопковых полотенец",
    "მონიტორის სამაგრი, 17–32\"": "Monitor arm, 17–32\"|Кронштейн для монитора, 17–32\"",
    "ჩაის ნაკრები, 5 სახე": "Tea set, 5 kinds|Чайный набор, 5 видов",
    "თაიგული „ნარინჯისფერი დილა“": "Bouquet “Orange Morning”|Букет «Оранжевое утро»",
    "შალის პლედი, ტრადიციული": "Wool blanket, traditional|Шерстяной плед, традиционный",
    "კერამიკული ვაზა, ხელით მოხატული": "Ceramic vase, hand painted|Керамическая ваза, ручная роспись",
    "ხის სამუშაო მაგიდა, 120 სმ": "Wooden desk, 120 cm|Деревянный стол, 120 см",
    "ხის ჭრის დაფების ნაკრები": "Wooden cutting board set|Набор деревянных досок",

    /* ---- product details ---- */
    "მასალა": "Material|Материал",
    "მოცულობა": "Volume|Объём",
    "რაოდენობა": "Quantity|Количество",
    "შემადგენლობა": "Composition|Состав",
    "სიმძლავრე": "Power|Мощность",
    "ზომა": "Size|Размер",
    "წონა": "Weight|Вес",
    "ტიპი": "Type|Тип",
    "კავშირი": "Connection|Подключение",
    "რეგიონი": "Region|Регион",
    "შენახვის ვადა": "Shelf life|Срок хранения",
    "მოვლა": "Care|Уход",
    "დიამეტრი": "Diameter|Диаметр",
    "სიმაღლე": "Height|Высота",
    "სიგრძე": "Length|Длина",
    "გარანტია": "Warranty|Гарантия",
    "მუშაობის დრო": "Battery life|Время работы",
    "ხმაურის ჩახშობა": "Noise cancelling|Шумоподавление",
    "დაცვა": "Protection|Защита",
    "მოდელი": "Model|Модель",
    "დატენვა": "Charging|Зарядка",
    "განათება": "Backlight|Подсветка",
    "წარმოება": "Made by|Производство",
    "მოსავალი": "Vintage|Урожай",
    "წვის ხანგრძლივობა": "Burn time|Время горения",
    "ხელით": "Handmade|Вручную",
    "ლოკალური": "Local|Местный",
    "ცხობა": "Bakery|Выпечка",
    "ყოველდღიური": "Daily|Ежедневно",
    "ხელით რეცხვა": "Hand wash|Ручная стирка",
    "შამოტის თიხა": "Chamotte clay|Шамотная глина",
    "თიხა, მინანქარი": "Clay, enamel|Глина, эмаль",
    "კერამიკა": "Ceramics|Керамика",
    "100% ბამბა": "100% cotton|100% хлопок",
    "100% შალი": "100% wool|100% шерсть",
    "PU ტყავი": "PU leather|PU-кожа",
    "აკაცია": "Acacia|Акация",
    "მუხა": "Oak|Дуб",
    "თეთრი": "White|Белый",
    "საშუალო": "Medium|Средний",
    "სეზონური ყვავილები": "Seasonal flowers|Сезонные цветы",
    "ვარდი, ალსტრომერია, მწვანე": "Rose, alstroemeria, greens|Роза, альстромерия, зелень",
    "იმერული, სულგუნი, ჩედარი": "Imeruli, sulguni, cheddar|Имеретинский, сулугуни, чеддер",
    "წითელი მშრალი": "Dry red|Сухое красное",
    "თეთრი მშრალი": "Dry white|Сухое белое",
    "925 ვერცხლი": "925 silver|Серебро 925",
    "925 ვერცხლი, მინანქარი": "925 silver, enamel|Серебро 925, эмаль",
    "16–18 (რეგულირებადი)": "16–18 (adjustable)|16–18 (регулируется)",
    "32 საათი კეისით": "32 hours with case|32 часа с кейсом",
    "35 საათი": "35 hours|35 часов",
    "24 თვე": "24 months|24 месяца",
    "12 თვე": "12 months|12 месяцев",
    "500 გრ": "500 g|500 г",
    "900 გრ": "900 g|900 г",
    "220 გრ": "220 g|220 г",
    "500 მლ": "500 ml|500 мл",
    "750 მლ": "750 ml|750 мл",
    "1 ლ": "1 l|1 л",
    "2 მ": "2 m|2 м",
    "2 ცალი, 250 გრ": "2 pcs, 250 g|2 шт., 250 г",
    "3 ცალი": "3 pcs|3 шт.",
    "5 ცალი": "5 pcs|5 шт.",
    "5 × 40 გრ": "5 × 40 g|5 × 40 г",
    "16 სმ": "16 cm|16 см",
    "26 სმ": "26 cm|26 см",
    "120 × 60 × 75 სმ": "120 × 60 × 75 cm|120 × 60 × 75 см",
    "180 × 130 სმ": "180 × 130 cm|180 × 130 см",
    "9 კგ-მდე": "up to 9 kg|до 9 кг",
    "პროდუქტი დამატებულია გამყიდველის მიერ. დეტალური აღწერა, მასალა და ზომები მითითებულია მახასიათებლებში.": "This product is added by the seller. Details, material and sizes are listed in the specifications.|Товар добавлен продавцом. Подробное описание, материал и размеры указаны в характеристиках.",

    /* ---- order, seller and payment statuses ---- */
    "ახალი": "New|Новый",
    "დადასტურებული": "Confirmed|Подтверждён",
    "მზადდება": "Processing|Готовится",
    "გზაშია": "Shipped|В пути",
    "მიწოდებული": "Delivered|Доставлено",
    "გაუქმებული": "Cancelled|Отменён",
    "დაბრუნებული": "Refunded|Возвращён",
    "აქტიური": "Active|Активен",
    "მოდერაციაზე": "Under review|На модерации",
    "უარყოფილი": "Rejected|Отклонён",
    "ბარათი (ტესტი)": "Card (test)|Карта (тест)",
    "მიწოდებისას": "On delivery|При доставке",
    "ნაღდი გადახდა მიწოდებისას": "Cash on delivery|Оплата наличными при доставке",
    "ბარათი — ტესტ რეჟიმი": "Card — test mode|Карта — тестовый режим",
    "გადასახდელი": "To pay|К оплате",
    "გადახდილი (ტესტი)": "Paid (test)|Оплачено (тест)",
    "დაბრუნებული (ტესტი)": "Refunded (test)|Возвращено (тест)",
    "თვითგატანა": "Pickup|Самовывоз",
    "უფასო": "Free|Бесплатно",
    "მარაგშია": "In stock|В наличии",
    "არ არის მარაგში": "Out of stock|Нет в наличии",
    "ამჟამად არ არის მარაგში": "Currently out of stock|Сейчас нет в наличии",
    "ფასი გადასამოწმებელია": "Check the price|Цену уточняйте",
    "მარაგი გადასამოწმებელია": "Check the stock|Наличие уточняйте",
    "ფასდაკლება": "Discount|Скидка",

    /* ---- header, footer, shared labels ---- */
    "კონტენტზე გადასვლა": "Skip to content|Перейти к содержимому",
    "დახურვა": "Close|Закрыть",
    "მთავარი": "Home|Главная",
    "კატალოგი": "Catalog|Каталог",
    "შეკვეთები": "Orders|Заказы",
    "ჩემი შეკვეთები": "My orders|Мои заказы",
    "ანგარიში": "Account|Аккаунт",
    "ჩემი ანგარიში": "My account|Мой аккаунт",
    "კალათა": "Cart|Корзина",
    "პროდუქტი": "Product|Товар",
    "პროდუქტები": "Products|Товары",
    "გამყიდველი": "Seller|Продавец",
    "გამყიდველის პანელი": "Seller panel|Панель продавца",
    "გამყიდველის პროფილი": "Seller profile|Профиль продавца",
    "გახდი გამყიდველი": "Become a seller|Стать продавцом",
    "ადმინის პანელი": "Admin panel|Админ-панель",
    "რეგისტრაცია": "Create account|Регистрация",
    "ქართული": "Georgian|Грузинский",
    "სახელი": "Name|Имя",
    "ელფოსტა": "Email|Электронная почта",
    "ტელეფონი": "Phone|Телефон",
    "ქალაქი": "City|Город",
    "მისამართი": "Address|Адрес",
    "დასახელება": "Name|Название",
    "სტატუსი": "Status|Статус",
    "მოქმედება": "Action|Действие",
    "როლი": "Role|Роль",
    "მარაგი": "Stock|Наличие",
    "ფასი": "Price|Цена",
    "მაღაზია": "Store|Магазин",
    "შენახვა": "Save|Сохранить",
    "გაუქმება": "Cancel|Отмена",
    "წაშლა": "Delete|Удалить",
    "რედაქტირება": "Edit|Изменить",
    "შეჩერება": "Suspend|Приостановить",
    "აქტივაცია": "Activate|Активировать",
    "ბრენდი": "Brand|Бренд",
    "ფოტო": "Photo|Фото",
    "აღწერა": "Description|Описание",
    "მახასიათებლები": "Specifications|Характеристики",
    "პროდუქტის აღწერა": "Product description|Описание товара",
    "მიმოხილვა": "Overview|Обзор",
    "გამყიდველები": "Sellers|Продавцы",
    "მომხმარებლები": "Users|Пользователи",
    "ბრუნვა": "Revenue|Оборот",
    "ბოლო შეკვეთები": "Latest orders|Последние заказы",
    "შემოსავალი": "Revenue|Доход",
    "პარამეტრები": "Settings|Настройки",
    "აქტიური პროდუქტები": "Active products|Активные товары",
    "ახალი შეკვეთები": "New orders|Новые заказы",
    "მაღაზიის სახელი": "Store name|Название магазина",
    "განაცხადის გაგზავნა": "Send application|Отправить заявку",
    "დასადასტურებელი გამყიდველი": "Seller to approve|Продавец на подтверждение",
    "პროდუქტების მოდერაცია": "Product moderation|Модерация товаров",
    "განხილვის პროცესშია": "Under review|На рассмотрении",
    "შეტყობინებები": "Notifications|Уведомления",
    "შეტყობინებები ჯერ არ არის.": "No notifications yet.|Уведомлений пока нет.",
    "დახმარება": "Help|Помощь",
    "პირადი ინფორმაცია": "Personal information|Личная информация",
    "სახელი და გვარი": "Full name|Имя и фамилия",
    "ცვლილებები შენახულია.": "Changes saved.|Изменения сохранены.",
    "მიწოდების მისამართები": "Delivery addresses|Адреса доставки",
    "მისამართები ჯერ არ არის დამატებული.": "No addresses yet.|Адреса пока не добавлены.",
    "მისამართის დამატება": "Add address|Добавить адрес",
    "მისამართის წაშლა": "Delete address|Удалить адрес",
    "პაროლის შეცვლა": "Change password|Сменить пароль",
    "მიმდინარე პაროლი": "Current password|Текущий пароль",
    "ახალი პაროლი": "New password|Новый пароль",
    "გაიმეორე ახალი პაროლი": "Repeat new password|Повторите новый пароль",
    "პაროლის შეცვლილია.": "Password changed.|Пароль изменён.",
    "პაროლის განახლება": "Update password|Обновить пароль",
    "პაროლის ჩვენება": "Show password|Показать пароль",
    "მყიდველი": "Buyer|Покупатель",
    "მყიდველის ანგარიში": "Buyer account|Аккаунт покупателя",
    "ანგარიშის შექმნა": "Create account|Создать аккаунт",
    "რჩეული პროდუქტები": "Favorite products|Избранные товары",
    "რჩეულები ცარიელია": "No favorites yet|В избранном пусто",
    "რჩეულებშია": "In favorites|В избранном",
    "რჩეულებში შენახვა": "Save to favorites|Сохранить в избранное",
    "დაამატე პროდუქტები კატალოგიდან და დაბრუნდი აქ.": "Add products from the catalog and come back here.|Добавьте товары из каталога и вернитесь сюда.",
    "კატალოგში გადასვლა": "Go to catalog|Перейти в каталог",
    "კატალოგში დაბრუნება": "Back to catalog|Вернуться в каталог",
    "კალათა ცარიელია": "The cart is empty|Корзина пуста",
    "შეკვეთის გასაფორმებლად დაამატე პროდუქტები კატალოგიდან.": "Add products from the catalog to place an order.|Добавьте товары из каталога, чтобы оформить заказ.",
    "შეკვეთის შეჯამება": "Order summary|Состав заказа",
    "მიწოდება (კურიერი)": "Delivery (courier)|Доставка (курьер)",
    "სულ": "Total|Итого",
    "გადახდაზე გადასვლა": "Continue to payment|Перейти к оплате",
    "ყიდვის გაგრძელება": "Continue shopping|Продолжить покупки",
    "კალათაში დამატება": "Add to cart|В корзину",
    "ახლავე ყიდვა": "Buy now|Купить сейчас",
    "კალათიდან წაშლა": "Remove from cart|Удалить из корзины",
    "რაოდენობის შემცირება": "Decrease quantity|Уменьшить количество",
    "რაოდენობის გაზრდა": "Increase quantity|Увеличить количество",
    "მსგავსი პროდუქტები": "Similar products|Похожие товары",
    "ნავიგაცია": "Navigation|Навигация",
    "პროდუქტი ვერ მოიძებნა": "Product not found|Товар не найден",
    "შესაძლოა პროდუქტი წაშლილია ან ჯერ არ არის გამოქვეყნებული.": "The product may be deleted or not published yet.|Возможно, товар удалён или ещё не опубликован.",
    "შეკვეთები ჯერ არ არის": "No orders yet|Заказов пока нет",
    "როცა პირველ შეკვეთას გააფორმებ, ის აქ გამოჩნდება.": "Your first order will appear here.|Здесь появится ваш первый заказ.",
    "თვალი ადევნე შეკვეთის სტატუსს, ნახე შეძენილი პროდუქტები და გააუქმე შეკვეთა, თუ წესები ამის საშუალებას იძლევა.": "Track the order status, see the items you bought and cancel the order if the rules allow it.|Следите за статусом заказа, смотрите купленные товары и отменяйте заказ, если правила это позволяют.",
    "მართე პირადი ინფორმაცია, მისამართები და გამყიდველის სტატუსი.": "Manage your personal information, addresses and seller status.|Управляйте личной информацией, адресами и статусом продавца.",
    "შექმენი მაღაზიის პროფილი. განაცხადს ადმინისტრატორი განიხილავს და დაადასტურებს.": "Create a store profile. An administrator will review and confirm the application.|Создайте профиль магазина. Администратор рассмотрит и подтвердит заявку.",
    "შექმენი გამყიდველის პროფილი — განაცხადს ადმინისტრატორი განიხილავს.": "Create a seller profile — an administrator will review the application.|Создайте профиль продавца — администратор рассмотрит заявку.",
    "მართე გამყიდველები, პროდუქტები, შეკვეთები და მომხმარებლები.": "Manage sellers, products, orders and users.|Управляйте продавцами, товарами, заказами и пользователями.",
    "მართე პროდუქტები, შეკვეთები და გაყიდვების სტატისტიკა პანელიდან.": "Manage products, orders and sales statistics from the panel.|Управляйте товарами, заказами и статистикой продаж из панели.",
    "შენი განაცხადი მოდერაციაზეა. დადასტურების შემდეგ შეძლებ პროდუქტების გამოქვეყნებას.": "Your application is under review. After approval you can publish products.|Ваша заявка на модерации. После подтверждения вы сможете публиковать товары.",
    "განაცხადი უარყოფილია. დაუკავშირდი მხარდაჭერას დეტალებისთვის.": "The application was rejected. Contact support for details.|Заявка отклонена. Свяжитесь с поддержкой для деталей.",
    "წვდომა შეზღუდულია": "Access denied|Доступ закрыт",
    "ეს გვერდი მხოლოდ ადმინისტრატორს ევალება.": "This page is for administrators only.|Эта страница доступна только администратору.",
    "მთავარზე დაბრუნება": "Back to home|На главную",
    "მაგ: სახლი, სამსახური": "e.g. Home, Work|напр. Дом, Работа",
    "ქუჩა, კორპუსი, ბინა": "Street, building, apartment|Улица, корпус, квартира",
    "მაგ: ტექ ნუკი": "e.g. Tech Nook|напр. Тех Нук",
    "შეავსე მონაცემები — ანგარიში მზად იქნება ერთ წუთში.": "Fill in the details — your account will be ready in a minute.|Заполните данные — аккаунт будет готов через минуту.",
    "შეკვეთების ჩამონათვალი": "Order list|Список заказов",
    "მიწოდება და დაბრუნება": "Delivery and returns|Доставка и возврат",
    "შეკვეთებთან დაკავშირებული კითხვები გადაწყვეტილია შეკვეთის გვერდიდან.": "Questions about orders are answered on the order page.|Вопросы по заказам решаются со страницы заказа.",
    "დააჭირე გულს პროდუქტის ბარათზე, რომ აქ შემოინახო.": "Tap the heart on a product card to save it here.|Нажмите на сердце на карточке товара, чтобы сохранить его здесь.",
    "პაროლი შეცვლილია.": "Password changed.|Пароль изменён.",
    "მართვის": "Management|Управление",
    "მონიტორის სამაგრი": "Monitor arm|Кронштейн для монитора",
    "ცალი": "pcs|шт.",
    "მაქს.": "Max.|Макс.",
    "მარაგშია —": "In stock —|В наличии —",
    "მინიმუმ": "minimum|минимум",
    "სახლი": "Home|Дом",
    "ვაჟა-ფშაველას 33, ბინა 12": "33 Vazha-Pshavela St, apt. 12|ул. Важа-Пшавела 33, кв. 12",

    /* ---- checkout, cart and orders ---- */
    "მიწოდება ხდება გამყიდველის მიერ მითითებულ ქალაქში. კურიერის ღირებულება — 5 ₾, უფასოა 150 ₾-ზე მეტი შეკვეთისას. დაბრუნების პირობები განისაზღვრება გამყიდველის წესებით და შეკვეთის დეტალებშია მითითებული.": "Delivery is made by the seller in the listed city. Courier costs 5 ₾ and is free for orders over 150 ₾. Return terms follow the seller's rules and are shown in the order details.|Доставку выполняет продавец в указанном городе. Курьер стоит 5 ₾ и бесплатен при заказе от 150 ₾. Условия возврата определяются правилами продавца и указаны в деталях заказа.",
    "შეკვეთა და გადახდა ხდება მადლობა მარკეტ.ge-ზე. პროდუქტის ხარისხსა და მარაგზე პასუხისმგებელია გამყიდველი.": "Ordering and payment happen on მადლობა მარკეტ.ge. The seller is responsible for product quality and stock.|Заказ и оплата происходят на მადლობა მარკეტ.ge. За качество товара и наличие отвечает продавец.",
    "ერთ კალათაში შეგიძლია რამდენიმე გამყიდველის პროდუქტი — შეკვეთა ავტომატურად დაიყოფა გამყიდველების მიხედვით.": "You can put products from several sellers in one cart — the order is split by seller automatically.|В одной корзине могут быть товары разных продавцов — заказ автоматически делится по продавцам.",
    "მიწოდება უფასოა 150 ₾-ზე მეტი შეკვეთისას თითოეულ გამყიდველთან.": "Delivery is free for orders over 150 ₾ with each seller.|Доставка бесплатна при заказе от 150 ₾ у каждого продавца.",
    "როცა პირველ შეკვეთას გააფორმებ, ის აქ გამოჩნდება.": "Your first order will appear here.|Здесь появится ваш первый заказ.",

    /* ---- terms dialog ---- */
    "მადლობა მარკეტ.ge — წესები და პირობები": "მადლობა მარკეტ.ge — Terms and conditions|მადლობა მარკეტ.ge — Правила и условия",
    "მოკლე ინფორმაცია პლატფორმის როლის შესახებ.": "Short information about the platform's role.|Краткая информация о роли платформы.",
    "შუამავალი პლატფორმა.": "Intermediary platform.|Платформа-посредник.",
    "მადლობა მარკეტ.ge არ აწარმოებს და არ ფლობს გამოქვეყნებულ პროდუქტებს.": "მადლობა მარკეტ.ge does not produce or own the listed products.|მადლობა მარკეტ.ge не производит и не владеет опубликованными товарами.",
    "გამყიდველის პასუხისმგებლობა.": "Seller responsibility.|Ответственность продавца.",
    "პროდუქტის აღწერა, მარაგი, შეფუთვა, მიწოდება და გარანტია გამყიდველის პასუხისმგებლობაა.": "The product description, stock, packaging, delivery and warranty are the seller's responsibility.|Описание товара, наличие, упаковка, доставка и гарантия — ответственность продавца.",
    "შეკვეთები.": "Orders.|Заказы.",
    "შეკვეთა იქმნება პლატფორმაზე, ერთ კალათაში შესაძლებელია რამდენიმე გამყიდველის პროდუქტი.": "The order is created on the platform, and one cart can hold products from several sellers.|Заказ создаётся на платформе, в одной корзине могут быть товары разных продавцов.",
    "გადახდა.": "Payment.|Оплата.",
    "ბარათით გადახდა ამ ვერსიაში ტესტ რეჟიმშია და რეალური ტრანზაქცია არ სრულდება.": "In this version card payment runs in test mode and no real transaction is made.|В этой версии оплата картой работает в тестовом режиме, реальная транзакция не проводится.",
    "მონაცემები.": "Data.|Данные.",
    "სადემონსტრაციო ანგარიშები და შეკვეთები ინახება მხოლოდ ამ ბრაუზერში.": "Demo accounts and orders are stored only in this browser.|Демонстрационные аккаунты и заказы хранятся только в этом браузере.",
    "გასაგებია": "Got it|Понятно",

    /* ---- assistant widget ---- */
    "AI ასისტენტი": "AI assistant|ИИ-ассистент",
    "ონლაინ ასისტენტი": "Online assistant|Онлайн-ассистент",
    "დაწერე კითხვა...": "Type your question...|Напишите вопрос...",
    "პასუხები ეფუძნება კატალოგის მონაცემებს.": "Answers are based on the catalog data.|Ответы основаны на данных каталога.",
    "გამარჯობა! მე ამ მაღაზიის AI ასისტენტი ვარ. რით შემიძლია დაგეხმარო?": "Hi! I am the AI assistant of this store. How can I help?|Здравствуйте! Я ИИ-ассистент этого магазина. Чем помочь?",
    "გამარჯობა! მე მადლობა მარკეტ.ge-ს AI ასისტენტი ვარ. მომწერე, რა პროდუქტს ეძებ ან რა ბიუჯეტი გაქვს.": "Hi! I am the AI assistant of მადლობა მარკეტ.ge. Tell me what product you need or your budget.|Здравствуйте! Я ИИ-ассистент მადლობა მარკეტ.ge. Напишите, какой товар ищете или какой у вас бюджет.",
    "ასისტენტი ფიქრობს...": "The assistant is thinking...|Ассистент думает...",
    "ამ მოთხოვნაზე შესაბამისი პროდუქტი ვერ მოვძებნე. სცადე პროდუქტის სახელი, კატეგორია ან ბრენდი.": "I could not find a matching product. Try a product name, category or brand.|Не нашёл подходящий товар. Попробуйте название товара, категорию или бренд.",
    "დაფიქსირდა შეცდომა. გთხოვ, სცადე მოგვიანებით.": "Something went wrong. Please try again later.|Произошла ошибка. Попробуйте позже.",
    "ჩატის გახსნა": "Open chat|Открыть чат",
    "ჩატის დახურვა": "Close chat|Закрыть чат",
    "გაგზავნა": "Send|Отправить",
    "მოვძებნე შესაბამისი პროდუქტი. დეტალები ქვემოთ ნახე.": "I found a matching product. See the details below.|Нашёл подходящий товар. Детали ниже.",

    /* ---- page titles ---- */
    "ქართული მარკეტპლეისი": "Georgian marketplace|грузинский маркетплейс",
    "ჩვენ შესახებ": "About us|О нас",
    "შეკვეთის გაფორმება": "Checkout|Оформление заказа",
    "კონტაქტი": "Contact|Контакты",
    "ქუქიების პოლიტიკა": "Cookie policy|Политика куки",
    "მიწოდება": "Delivery|Доставка",
    "კითხვები და დახმარება": "FAQ and help|Вопросы и помощь",
    "როგორ მუშაობს": "How it works|Как это работает",
    "შესვლა": "Log in|Вход",
    "კონფიდენციალურობის პოლიტიკა": "Privacy policy|Политика конфиденциальности",
    "დაბრუნების წესები": "Return rules|Правила возврата",
    "წესები და პირობები": "Terms and conditions|Правила и условия"
  };

  const map = new Map();
  for (const key in D) map.set(key, D[key].split("|")[IDX]);

  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const keys = [...map.keys()].sort((a, b) => b.length - a.length).filter((k) => k.length >= 4);
  const GEO_CHAR = "\\u10A0-\\u10FF";
  const pattern = keys.length
    ? new RegExp("(?<![" + GEO_CHAR + "])(?:" + keys.map((k) => esc(k).replace(/\s+/g, "\\s+")).join("|") + ")(?![" + GEO_CHAR + "])", "g")
    : null;
  const GEO = /[\u10A0-\u10FF]/;
  const SKIP = ".brand, .brand-word, .lang-name, script, style";
  const flat = new Map();
  for (const [key, value] of map) flat.set(key.replace(/\s+/g, " ").trim(), value);

  function translate(text) {
    if (!text || !GEO.test(text)) return text;
    const whole = flat.get(text.replace(/\s+/g, " ").trim());
    if (whole !== undefined) {
      const lead = text.match(/^\s*/)[0];
      const tail = text.match(/\s*$/)[0];
      return lead + whole + tail;
    }
    if (!pattern) return text;
    return text.replace(pattern, (hit) => flat.get(hit.replace(/\s+/g, " ").trim()) ?? hit);
  }

  function runText(node) {
    const parent = node.parentElement;
    if (parent && parent.closest(SKIP)) return;
    const next = translate(node.nodeValue);
    if (next !== node.nodeValue) node.nodeValue = next;
  }

  function runAttrs(el) {
    if (el.closest(SKIP)) return;
    for (const name of ["placeholder", "aria-label", "title", "alt"]) {
      const value = el.getAttribute(name);
      if (!value) continue;
      const next = translate(value);
      if (next !== value) el.setAttribute(name, next);
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      runText(root);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) runAttrs(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let node = walker.nextNode();
    while (node) {
      if (node.nodeType === 3) runText(node);
      else runAttrs(node);
      node = walker.nextNode();
    }
  }

  function pageTitle() {
    let title = document.title;
    if (!GEO.test(title)) return;
    const brand = " — მადლობა მარკეტ.ge";
    if (title.endsWith(brand)) {
      const head = title.slice(0, -brand.length);
      document.title = translate(head) + brand;
      return;
    }
    document.title = translate(title);
  }

  function runAll() {
    walk(document.body);
    pageTitle();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", runAll);
  else runAll();

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "characterData") runText(record.target);
      else for (const node of record.addedNodes) walk(node);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
