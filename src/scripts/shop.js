let products = [];
let cart = JSON.parse(localStorage.getItem("shoppingCart")) || [];
// 1. BODY LOAD
async function BodyLoad() {
    UpdateCartCount();
    await LoadCategories();
    await LoadProducts();
}
// 2. LOAD CATEGORIES
async function LoadCategories() {
    try {
        const response = await fetch(
            "https://dummyjson.com/products/category-list"
        );
        const categories = await response.json();
        let lstCategories = document.getElementById("lstCategories");
        lstCategories.innerHTML = `
            <option value="all">All Categories</option>
        `;
        categories.forEach(category => {
            lstCategories.innerHTML += `
                <option value="${category}">
                    ${category}
                </option>
            `;

        });

    }
    catch (error) {
        console.log("Category Error:", error);
    }
}
// 3. LOAD PRODUCTS
async function LoadProducts(url = "https://dummyjson.com/products?limit=100") {
    try {
        let container = document.getElementById("productsContainer");
        container.innerHTML = `
            <div class="text-center p-5">
                <div class="spinner-border text-warning"></div>
                <p>Loading Products...</p>
            </div>
        `;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Failed to fetch products");
        }
        const data = await response.json();
        products = data.products;
        DisplayProducts(products);
    }
    catch (error) {
        console.log(error);
        document.getElementById("productsContainer").innerHTML = `
            <p class="text-danger">Unable to load products. Please try again.</p>
        `;
    }
}
// 4. DISPLAY PRODUCTS
function DisplayProducts(items) {
    let container = document.getElementById("productsContainer");
    container.innerHTML = "";
    if (items.length === 0) {
        container.innerHTML = `
            <h5 class="text-center text-muted">
                No Products Found!
            </h5>
        `;
        return;
    }
    items.forEach(product => {
        container.innerHTML += `
            <div class="col-xl-3 col-lg-4 col-md-6 col-sm-6">
                <div class="product-card">
                    <img
                        src="${product.thumbnail}"
                        class="product-image"
                        alt="${product.title}"
                    >
                    <div class="p-3">

                        <h6 class="product-title">
                            ${product.title}
                        </h6>
                        <p class="product-price">
                            $${product.price}
                        </p>
                        <p class="product-rating">
                            <i class="bi bi-star-fill"></i>
                            ${product.rating}
                        </p>
                        <button
                            type="button"
                            class="btn add-cart-btn w-100"
                            onclick="AddToCart(${product.id})">
                            <i class="bi bi-cart-plus me-2"></i>
                            Add To Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
}
// 5. CATEGORY CHANGE
async function CategoryChange() {
    let category = document.getElementById("lstCategories").value;
    if (category === "all") {
        await LoadProducts();
    }
    else {
        await LoadProducts(
            `https://dummyjson.com/products/category/${encodeURIComponent(category)}`
        );
    }
}
// 6. SEARCH PRODUCTS
async function SearchClick() {
    let searchValue = document.getElementById("txtSearch").value.trim();
    if (searchValue === "") {
        await LoadProducts();
        return;
    }
    await LoadProducts(
        `https://dummyjson.com/products/search?q=${encodeURIComponent(searchValue)}`
    );
}

// 7. ADD TO CART
function AddToCart(productId) {
 let selectedProduct = products.find(
        product => product.id === productId
    );
    if (!selectedProduct) return;
    let existingProduct = cart.find(
        item => item.id === productId
    );
    if (existingProduct) {
        existingProduct.quantity++;
    }
    else {
        cart.push({
            id: selectedProduct.id,
            title: selectedProduct.title,
            price: selectedProduct.price,
            thumbnail: selectedProduct.thumbnail,
            quantity: 1
        });
    }
    SaveCart();
    alert("Product added successfully!");
}
// 8. SAVE CART
function SaveCart() {
    localStorage.setItem(
        "shoppingCart",
        JSON.stringify(cart)
    );
    UpdateCartCount();
}
// 9. UPDATE CART COUNT
function UpdateCartCount() {
    let count = cart.reduce((total, item) => {
        return total + item.quantity;
    }, 0);
    document.getElementById("lblCount").innerText = count;
}


// 10. SHOW CART
function ShowCart() {
    let cartItems = document.getElementById("cartItems");
    let total = 0;
    cartItems.innerHTML = "";
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="text-center p-4">
                <i class="bi bi-cart-x fs-1 text-muted"></i>
                <h5 class="mt-3">Your Cart is Empty!</h5>
                <p class="text-muted">
                    Add some products to your cart.
                </p>
            </div>
        `;
    }
    cart.forEach((item, index) => {
        total += item.price * item.quantity;
        cartItems.innerHTML += `
            <div class="cart-product">
                <div class="d-flex align-items-center gap-3">
                    <img src="${item.thumbnail}" alt="${item.title}">
                    <div class="flex-grow-1">
                        <h6>${item.title}</h6>
                        <p class="text-warning fw-bold mb-1">
                            $${item.price}
                        </p>
                        <div class="d-flex align-items-center gap-2">
                            <button
                                class="quantity-btn"
                                onclick="ChangeQuantity(${index}, -1)">
                                -
                            </button>
                            <span>${item.quantity}</span>
                            <button
                                class="quantity-btn"
                                onclick="ChangeQuantity(${index}, 1)">
                                +
                            </button>
                        </div>
                    </div>
                    <button
                        class="btn btn-sm btn-outline-danger"
                        onclick="RemoveItem(${index})">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    document.getElementById("lblTotal").innerText = total.toFixed(2);
}
// 11. CHANGE QUANTITY
function ChangeQuantity(index, value) {
    cart[index].quantity += value;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    SaveCart();
    ShowCart();
}
// 12. REMOVE ITEM
function RemoveItem(index) {
    cart.splice(index, 1);
    SaveCart();
    ShowCart();
}
// 13. CLEAR CART
function ClearCart() {
    cart = [];
    SaveCart();
    ShowCart();
}
// 14. SORT PRODUCTS
function SortProducts() {
    let sortValue = document.getElementById("lstSort").value;
    let sortedProducts = [...products];
    if (sortValue === "low") {
        sortedProducts.sort((a, b) => a.price - b.price);
    }
    else if (sortValue === "high") {
        sortedProducts.sort((a, b) => b.price - a.price);
    }
    else if (sortValue === "rating") {
        sortedProducts.sort((a, b) => b.rating - a.rating);
    }
    DisplayProducts(sortedProducts);
}
