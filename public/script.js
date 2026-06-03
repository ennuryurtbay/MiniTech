let allProducts = [];
let selectedCategory = "all";
let selectedImageBase64 = "";
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function previewImage(event) {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function () {
        selectedImageBase64 = reader.result;

        const preview = document.getElementById("imagePreview");
        if (preview) {
            preview.src = selectedImageBase64;
            preview.style.display = "block";
        }
    };

    reader.readAsDataURL(file);
}

function getSavedImage(product) {
    const savedImages = JSON.parse(localStorage.getItem("productImages")) || {};
    return savedImages[product.name] || "";
}

function getProductImage(product) {
    const savedImage = getSavedImage(product);

    if (savedImage) return savedImage;

    const text = (product.name + " " + product.brand).toLowerCase();

    if (text.includes("iphone 15")) return "/iphone15.jfif";
    if (text.includes("iphone 14")) return "/iphone14.jfif";
    if (text.includes("macbook pro")) return "/macbookair.jfif";
    if (text.includes("macbook air")) return "/macbookair.jfif";
    if (text.includes("playstation")) return "/ps5.jfif";
    if (text.includes("xbox")) return "/xbox.jfif";
    if (text.includes("rtx 4070")) return "/rtx4080.jfif";
    if (text.includes("rtx 3080")) return "/rtx3080.jfif";
    if (text.includes("galaxy")) return "/galaxy.jfif";
    if (text.includes("ipad")) return "/ipadair.jfif";

    return "/iphone15.jfif";
}

async function registerUser() {
    const username = document.getElementById("username")?.value;
    const email = document.getElementById("email")?.value;
    const password = document.getElementById("password")?.value;

    const response = await fetch("/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password })
    });

    const data = await response.json();
    alert(data.message);

    if (data.success) window.location.href = "login.html";
}

async function loginUser() {
    const email = document.getElementById("loginEmail")?.value;
    const password = document.getElementById("loginPassword")?.value;

    const response = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    alert(data.message);

    if (data.success) {
        localStorage.setItem("user", JSON.stringify(data.user));
        window.location.href = "products.html";
    }
}

function logout() {
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

function getCategory(product) {
    const text = (product.name + " " + product.brand + " " + product.description).toLowerCase();

    if (text.includes("iphone") || text.includes("galaxy")) return "phone";
    if (text.includes("macbook")) return "computer";
    if (text.includes("playstation") || text.includes("xbox")) return "console";
    if (text.includes("rtx")) return "gpu";
    if (text.includes("ipad")) return "tablet";

    return "other";
}

async function loadProducts() {
    const productList = document.getElementById("productList");
    const welcomeText = document.getElementById("welcomeText");
    const user = JSON.parse(localStorage.getItem("user"));

    if (welcomeText && user) {
        welcomeText.innerText = "Hoş geldin, " + user.username;
    }

    if (!productList) return;

    const response = await fetch("/products");
    allProducts = await response.json();

    displayProducts(allProducts);
    updateCartCount();
}

function displayProducts(products) {
    const productList = document.getElementById("productList");
    const user = JSON.parse(localStorage.getItem("user"));

    if (!productList) return;

    productList.innerHTML = "";

    if (products.length === 0) {
        productList.innerHTML = "<p>Ürün bulunamadı.</p>";
        return;
    }

    products.forEach(product => {
        const discount = Math.round(
            ((product.original_price - product.second_hand_price) / product.original_price) * 100
        );

        const isOwner = user && Number(product.seller_id) === Number(user.id);
        const imagePath = getProductImage(product);

        productList.innerHTML += `
            <div class="product-card">
                <div class="product-image-box">
                    <img src="${imagePath}" class="product-img" alt="${product.name}">
                </div>

                <h3>${product.name}</h3>

                <p><strong>Marka:</strong> ${product.brand}</p>
                <p><strong>Durum:</strong> ${product.condition}</p>

                <p class="old-price">Sıfır Fiyat: ${product.original_price} TL</p>
                <p class="price">${product.second_hand_price} TL</p>

                <span class="discount">%${discount} daha uygun</span>

                <button class="cart-btn" onclick="addToCart(${product.id})">
                    🛒 Sepete Ekle
                </button>

                <p class="product-desc">${product.description || ""}</p>

                ${
                    isOwner
                    ? `
                        <button class="edit-btn" onclick="goToEdit(${product.id})">Düzenle</button>
                        <button onclick="deleteProduct(${product.id})">Sil</button>
                    `
                    : `
                        <p class="system-product">Satıcı ürünü</p>
                    `
                }
            </div>
        `;
    });
}

function filterProducts() {
    const searchInput = document.getElementById("searchInput");
    const searchText = searchInput ? searchInput.value.toLowerCase() : "";

    let filtered = allProducts.filter(product => {
        const text = (
            product.name + " " +
            product.brand + " " +
            product.condition + " " +
            product.description
        ).toLowerCase();

        const matchesSearch = text.includes(searchText);
        const matchesCategory =
            selectedCategory === "all" || getCategory(product) === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayProducts(filtered);
}

function filterCategory(category) {
    selectedCategory = category;
    filterProducts();
}

async function addProduct() {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
        alert("Ürün eklemek için giriş yapmalısınız.");
        window.location.href = "login.html";
        return;
    }

    const productName = document.getElementById("name").value;

    if (selectedImageBase64) {
        const savedImages = JSON.parse(localStorage.getItem("productImages")) || {};
        savedImages[productName] = selectedImageBase64;
        localStorage.setItem("productImages", JSON.stringify(savedImages));
    }

    const response = await fetch("/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: productName,
            brand: document.getElementById("brand").value,
            condition: document.getElementById("condition").value,
            original_price: document.getElementById("originalPrice").value,
            second_hand_price: document.getElementById("secondHandPrice").value,
            description: document.getElementById("description").value,
            seller_id: user.id
        })
    });

    const data = await response.json();
    alert(data.message);

    if (data.success) window.location.href = "products.html";
}

function updateCartCount() {
    const cartCount = document.getElementById("cartCount");

    if (cartCount) {
        cartCount.textContent = cart.length;
    }
}

function addToCart(productId) {
    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
        alert("Sepete ürün eklemek için giriş yapmalısınız.");
        window.location.href = "login.html";
        return;
    }

    const product = allProducts.find(p => Number(p.id) === Number(productId));

    if (!product) {
        alert("Ürün bulunamadı.");
        return;
    }

    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));

    updateCartCount();

    alert(product.name + " sepete eklendi!");
}

function loadCartPage() {
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");

    if (!cartItems) return;

    cart = JSON.parse(localStorage.getItem("cart")) || [];
    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Sepetiniz boş.</p>";
        if (cartTotal) cartTotal.innerText = "";
        updateCartCount();
        return;
    }

    let total = 0;

    cart.forEach((product, index) => {
        total += Number(product.second_hand_price);

        cartItems.innerHTML += `
            <div class="cart-item">
                <h3>${product.name}</h3>
                <p>Marka: ${product.brand}</p>
                <p>Fiyat: ${product.second_hand_price} TL</p>
                <button onclick="removeFromCart(${index})">Sepetten Çıkar</button>
            </div>
        `;
    });

    if (cartTotal) {
        cartTotal.innerText = "Toplam: " + total + " TL";
    }

    updateCartCount();
}

function removeFromCart(index) {
    cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    loadCartPage();
}

function goToEdit(id) {
    window.location.href = "edit-product.html?id=" + id;
}

async function loadProductForEdit() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) return;

    const response = await fetch("/products/" + id);
    const product = await response.json();

    document.getElementById("editName").value = product.name;
    document.getElementById("editBrand").value = product.brand;
    document.getElementById("editCondition").value = product.condition;
    document.getElementById("editOriginalPrice").value = product.original_price;
    document.getElementById("editSecondHandPrice").value = product.second_hand_price;
    document.getElementById("editDescription").value = product.description || "";
}

async function updateProduct() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const response = await fetch("/products/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: document.getElementById("editName").value,
            brand: document.getElementById("editBrand").value,
            condition: document.getElementById("editCondition").value,
            original_price: document.getElementById("editOriginalPrice").value,
            second_hand_price: document.getElementById("editSecondHandPrice").value,
            description: document.getElementById("editDescription").value
        })
    });

    const data = await response.json();
    alert(data.message);

    if (data.success) {
        window.location.href = "products.html";
    }
}

async function deleteProduct(id) {
    await fetch("/products/" + id, {
        method: "DELETE"
    });

    loadProducts();
}

loadProducts();
loadProductForEdit();
loadCartPage();
updateCartCount();
function forgotPassword() {
    alert("Şifre yenileme bağlantısı kayıtlı e-posta adresinize gönderilecektir.");
}
function buyProducts() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        alert("Sepetiniz boş.");
        return;
    }

    alert("Siparişiniz başarıyla oluşturuldu!");

    localStorage.removeItem("cart");
    updateCartCount();
    loadCartPage();
}