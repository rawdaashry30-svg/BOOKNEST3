# BOOKNEST3
My Personal Digital Library

const form = document.getElementById("api-search-form");
const searchInput = document.getElementById("api-search");
const searchButton = document.getElementById("api-search-button");
const resultsContainer = document.getElementById("search-results");
const loading = document.getElementById("api-loading");

let books = JSON.parse(localStorage.getItem("booknest-books")) || [];

// البحث في Open Library
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const query = searchInput.value.trim();

    if (!query) return;

    resultsContainer.innerHTML = "";
    loading.textContent = "جاري البحث عن الكتب...";
    searchButton.disabled = true;

    try {

        const url =
            "https://openlibrary.org/search.json?q=" +
            encodeURIComponent(query) +
            "&limit=12";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("تعذر الاتصال بمكتبة الكتب");
        }

        const data = await response.json();

        loading.textContent = "";

        if (!data.docs || data.docs.length === 0) {

            loading.textContent = "لم يتم العثور على كتب.";

            return;
        }

        data.docs.forEach(book => {

            const card = document.createElement("article");
            card.className = "book-card";

            const title = book.title || "عنوان غير معروف";

            const author = book.author_name
                ? book.author_name.join("، ")
                : "مؤلف غير معروف";

            const cover = book.cover_i
                ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
                : "";

            const image = document.createElement("img");

            if (cover) {
                image.src = cover;
                image.alt = "غلاف " + title;
            } else {
                image.alt = "لا توجد صورة للغلاف";
                image.style.display = "none";
            }

            const info = document.createElement("section");
            info.className = "book-info";

            const heading = document.createElement("h3");
            heading.textContent = title;

            const authorText = document.createElement("p");
            authorText.textContent = "المؤلف: " + author;

            const year = document.createElement("p");
            year.textContent = book.first_publish_year
                ? "سنة النشر الأولى: " + book.first_publish_year
                : "سنة النشر غير متاحة";

            const addButton = document.createElement("button");
            addButton.textContent = "إضافة إلى مكتبتي";
            addButton.type = "button";

            addButton.addEventListener("click", function() {

                const exists = books.some(
                    item => item.openLibraryKey === book.key
                );

                if (exists) {
                    alert("هذا الكتاب موجود بالفعل في مكتبتك.");
                    return;
                }

                books.push({

                    id: Date.now() + Math.random(),

                    openLibraryKey: book.key,

                    title: title,

                    author: author,

                    category: "أخرى",

                    status: "لم أبدأ",

                    image: cover

                });

                saveBooks();
                displayBooks();

                addButton.textContent = "تمت الإضافة ✓";
                addButton.disabled = true;

            });

            info.append(heading, authorText, year, addButton);

            card.append(image, info);

            resultsContainer.appendChild(card);

        });

    } catch (error) {

        loading.textContent =
            "حدث خطأ أثناء البحث. تحققي من اتصال الإنترنت وحاولي مجددًا.";

        console.error(error);

    } finally {

        searchButton.disabled = false;

    }

});


// حفظ المكتبة
function saveBooks() {

    localStorage.setItem(
        "booknest-books",
        JSON.stringify(books)
    );

}


// عرض المكتبة الشخصية
function displayBooks() {

    const container =
        document.getElementById("books-container");

    container.innerHTML = "";

    const search = document
        .getElementById("search-input")
        .value.toLowerCase();

    const category =
        document.getElementById("category-filter").value;

    const status =
        document.getElementById("status-filter").value;

    const filtered = books.filter(book => {

        return (
            (book.title.toLowerCase().includes(search) ||
            book.author.toLowerCase().includes(search)) &&

            (category === "all" || book.category === category) &&

            (status === "all" || book.status === status)
        );

    });

    if (filtered.length === 0) {

        container.textContent = "مكتبتك فارغة أو لا توجد نتائج.";

    }

    filtered.forEach(book => {

        const card = document.createElement("article");
        card.className = "book-card";

        const info = document.createElement("section");
        info.className = "book-info";

        const heading = document.createElement("h3");
        heading.textContent = book.title;

        const author = document.createElement("p");
        author.textContent = "المؤلف: " + book.author;

        const categoryText = document.createElement("p");
        categoryText.textContent = "التصنيف: " + book.category;

        const image = document.createElement("img");

        if (book.image) {
            image.src = book.image;
            image.alt = "غلاف " + book.title;
        } else {
            image.style.display = "none";
        }

        const statusSelect = document.createElement("select");

        ["لم أبدأ", "أقرأ الآن", "انتهيت"].forEach(value => {

            const option = document.createElement("option");

            option.value = value;
            option.textContent = value;
            option.selected = book.status === value;

            statusSelect.appendChild(option);

        });

        statusSelect.addEventListener("change", function() {

            book.status = this.value;

            saveBooks();
            displayBooks();

        });

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "حذف الكتاب";

        deleteButton.addEventListener("click", function() {

            books = books.filter(item => item.id !== book.id);

            saveBooks();
            displayBooks();

        });

        info.append(
            heading,
            author,
            categoryText,
            statusSelect,
            deleteButton
        );

        card.append(image, info);

        container.appendChild(card);

    });

    updateStatistics();

}


// إضافة كتاب يدويًا
document.getElementById("book-form")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const newBook = {

        id: Date.now() + Math.random(),

        title: document.getElementById("book-title").value.trim(),

        author: document.getElementById("book-author").value.trim(),

        category: document.getElementById("book-category").value,

        status: document.getElementById("book-status").value,

        image: document.getElementById("book-image").value.trim()

    };

    books.push(newBook);

    saveBooks();

    this.reset();

    displayBooks();

});


// البحث داخل المكتبة الشخصية
document.getElementById("search-input")
.addEventListener("input", displayBooks);

document.getElementById("category-filter")
.addEventListener("change", displayBooks);

document.getElementById("status-filter")
.addEventListener("change", displayBooks);


// تحديث الإحصائيات
function updateStatistics() {

    document.getElementById("total-books").textContent =
        books.length;

    document.getElementById("reading-books").textContent =
        books.filter(book => book.status === "أقرأ الآن").length;

    document.getElementById("finished-books").textContent =
        books.filter(book => book.status === "انتهيت").length;

}


// تشغيل الموقع
displayBooks();
