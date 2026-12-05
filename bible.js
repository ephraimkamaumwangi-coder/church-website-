
const API = "https://bible.helloao.org/api";

const languageSelect = document.getElementById("language");
const versionSelect = document.getElementById("version");
const bookSelect = document.getElementById("book");
const chapterSelect = document.getElementById("chapter");

const bibleText = document.getElementById("bibleText");
const chapterTitle = document.getElementById("chapterTitle");
const readButton = document.getElementById("readBible");

let translations = [];
let availableBooks = [];

// 1. Load all available Bible translations
async function loadTranslations() {
    try {
        const response = await fetch(
            `${API}/available_translations.json`
        );

        if (!response.ok) throw new Error("Could not load translations.");

        const data = await response.json();
        translations = data.translations;

        const languages = [
            ...new Set(
                translations.map(t => t.languageName).filter(Boolean)
            )
        ].sort();

        languageSelect.innerHTML =
            '<option value="">Choose Language</option>';

        languages.forEach(language => {
            const option = document.createElement("option");
            option.value = language;
            option.textContent = language;
            languageSelect.appendChild(option);
        });

    } catch (error) {
        bibleText.textContent = error.message;
    }
}

// 2. Load versions for selected language
languageSelect.addEventListener("change", () => {
    const selectedLanguage = languageSelect.value;

    const versions = translations.filter(
        t => t.languageName === selectedLanguage
    );

    versionSelect.innerHTML =
        '<option value="">Choose Bible Version</option>';

    versions.forEach(version => {
        const option = document.createElement("option");
        option.value = version.id;
        option.textContent = version.name;
        versionSelect.appendChild(option);
    });

    bookSelect.innerHTML = '<option value="">Choose Book</option>';
    chapterSelect.innerHTML = '<option value="">Choose Chapter</option>';
});

// 3. Load books for selected Bible version
versionSelect.addEventListener("change", async () => {
    const version = versionSelect.value;

    bookSelect.innerHTML = '<option value="">Loading books...</option>';
    chapterSelect.innerHTML = '<option value="">Choose Chapter</option>';

    try {
        const response = await fetch(`${API}/${version}/books.json`);

        if (!response.ok) throw new Error("Could not load books.");

        const data = await response.json();
        availableBooks = data.books;

        bookSelect.innerHTML = '<option value="">Choose Book</option>';

        availableBooks.forEach(book => {
            const option = document.createElement("option");
            option.value = book.id;
            option.textContent = book.name;
            bookSelect.appendChild(option);
        });

    } catch (error) {
        bookSelect.innerHTML = '<option value="">Unable to load books</option>';
        bibleText.textContent = error.message;
    }
});

// 4. Load chapters for selected book
bookSelect.addEventListener("change", () => {
    const selectedBook = availableBooks.find(
        book => book.id === bookSelect.value
    );

    chapterSelect.innerHTML = '<option value="">Choose Chapter</option>';

    if (!selectedBook) return;

    for (
        let i = selectedBook.firstChapterNumber;
        i <= selectedBook.lastChapterNumber;
        i++
    ) {
        const option = document.createElement("option");
        option.value = i;
        option.textContent = `Chapter ${i}`;
        chapterSelect.appendChild(option);
    }
});

// 5. Read the selected chapter
async function readChapter() {
    const version = versionSelect.value;
    const book = bookSelect.value;
    const chapter = chapterSelect.value;

    if (!version || !book || !chapter) {
        alert("Please select a language, version, book and chapter.");
        return;
    }

    bibleText.textContent = "Loading Bible chapter...";

    try {
        const url =
            `${API}/${version}/${book}/${chapter}.simple.json`;

        const response = await fetch(url);

        if (!response.ok) throw new Error("Chapter could not be loaded.");

        const data = await response.json();

        const selectedBook = availableBooks.find(
            b => b.id === book
        );

        chapterTitle.textContent =
            `${selectedBook.name} Chapter ${chapter}`;

        bibleText.innerHTML = "";

        data.chapter.content.forEach(item => {
            if (item.type === "verse") {
                const paragraph = document.createElement("p");
                paragraph.className = "verse";

                const number = document.createElement("strong");
                number.className = "verse-number";
                number.textContent = item.number + ". ";

                paragraph.appendChild(number);
                paragraph.appendChild(
                    document.createTextNode(item.text)
                );

                bibleText.appendChild(paragraph);
            }
        });

    } catch (error) {
        bibleText.textContent = error.message;
    }
}

readButton.addEventListener("click", readChapter);

// Start the reader
loadTranslations();

const searchInput = document.getElementById("bibleSearch");
const searchButton = document.getElementById("searchButton");

// Search for a Bible book and chapter
function searchBible() {

    const query = searchInput.value.trim();

    if (!query) {
        alert("Enter a Bible book or reference.");
        return;
    }

    // Example: John 3:16
    const match = query.match(/^(.+?)\s+(\d+)(?::(\d+))?$/);

    if (!match) {
        // Search for a book by name
        const foundBook = availableBooks.find(book =>
            book.name.toLowerCase() === query.toLowerCase()
        );

        if (foundBook) {
            bookSelect.value = foundBook.id;
            bookSelect.dispatchEvent(new Event("change"));
            return;
        }

        alert("Enter a reference like John 3:16 or Genesis 1.");
        return;
    }

    const bookName = match[1].trim();
    const chapterNumber = match[2];

    const foundBook = availableBooks.find(book =>
        book.name.toLowerCase() === bookName.toLowerCase()
    );

    if (!foundBook) {
        alert("Book not found. Check the spelling.");
        return;
    }

    bookSelect.value = foundBook.id;
    bookSelect.dispatchEvent(new Event("change"));

    chapterSelect.value = chapterNumber;

    readChapter();
}

searchButton.addEventListener("click", searchBible);

searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchBible();
    }
});

