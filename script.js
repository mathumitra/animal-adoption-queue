
"use strict";

// =====================================
// ANIMAL DATA
// =====================================

const groups = {

    Dog: [
        ["Golden Retriever", "golden-retriever"],
        ["German Shepherd", "german-shepherd"],
        ["Labrador", "labrador"],
        ["Beagle", "beagle"],
        ["Husky", "husky"],
        ["Indian Indie", "indian-indie"]
    ],

    Cat: [
        ["Persian", "persian"],
        ["Siamese", "siamese"],
        ["British Shorthair", "british-shorthair"],
        ["Maine Coon", "maine-coon"],
        ["Ragdoll", "ragdoll"],
        ["Domestic Shorthair", "domestic-shorthair"]
    ],

    Rabbit: [
        ["Holland Lop", "holland-lop"],
        ["Lionhead", "lionhead"],
        ["Mini Rex", "mini-rex"],
        ["Netherland Dwarf", "netherland-dwarf"],
        ["Angora", "angora"],
        ["Dutch Rabbit", "dutch-rabbit"]
    ],

    Hamster: [
        ["Golden Syrian", "golden-syrian"],
        ["Teddy Bear", "teddy-bear"],
        ["Roborovski", "roborovski"],
        ["Winter White", "winter-white"],
        ["Campbell's Dwarf", "campbells-dwarf"],
        ["Chinese Hamster", "chinese-hamster"]
    ]

};

const prefixes = {
    Dog: "DOG",
    Cat: "CAT",
    Rabbit: "RAB",
    Hamster: "HAM"
};

const animals = Object.entries(groups)
    .flatMap(([category, list]) =>

        list.map(([breed, photo], i) => ({

            id: prefixes[category] + "-" +
                String(i + 1).padStart(3, "0"),

            category,
            breed,
            photo

        }))
    );

// =====================================
// APPLICATION STATE
// =====================================

const state = {
    requests: [],
    nextId: 1,
    category: "All",
    loading: false
};

const get = id => document.getElementById(id);

const form = get("form");
const applicant = get("applicant");
const category = get("category");
const breed = get("breed");
const experience = get("experience");

const fields = [
    applicant,
    category,
    breed,
    experience
];

const experiences = [
    "First-time adopter",
    "Experienced adopter"
];

// =====================================
// SAFE DOM CREATION
// =====================================

function element(tag, className, text) {

    const node = document.createElement(tag);

    if (className) {
        node.className = className;
    }

    if (text !== undefined) {
        node.textContent = String(text);
    }

    return node;
}

// =====================================
// AUTOMATIC PHOTO LOADING
// =====================================

function photoFor(img, animal, decorative = false) {

    img.alt = decorative
        ? ""
        : animal.breed + " (illustrative animal portrait)";

    img.onerror = () => {

        img.onerror = null;

        img.src = "assets/images/placeholder.svg";
    };

    img.src = "assets/images/" + animal.photo + ".jpg";
}

function makePhoto(animal, decorative = false) {

    const img = element("img");

    img.width = 400;
    img.height = 300;
    img.loading = "lazy";

    photoFor(img, animal, decorative);

    return img;
}

// =====================================
// BUTTON CREATION
// =====================================

function makeButton(label, className, handler, accessibleLabel) {

    const btn = element("button", className, label);

    btn.type = "button";

    if (accessibleLabel) {

        btn.setAttribute(
            "aria-label",
            accessibleLabel
        );
    }

    btn.addEventListener("click", handler);

    return btn;
}

// =====================================
// TELEMETRY
// =====================================

function trackInteraction() {

    console.log(
        "[Analytics] User interacted with Adoption Interest Queue"
    );
}

// =====================================
// CATEGORY FILTERING
// =====================================

function setCategory(value) {

    state.category = value;

    get("animal-search").value = "";

    get("all").setAttribute(
        "aria-pressed",
        String(value === "All")
    );

    get("categories")
        .querySelectorAll("button")
        .forEach(btn => {

            btn.setAttribute(
                "aria-pressed",
                String(btn.dataset.category === value)
            );
        });

    renderAnimals();
}

// =====================================
// RENDER ANIMAL CATEGORIES
// =====================================

function renderCategories() {

    Object.keys(groups).forEach(name => {

        const sample = animals.find(
            a => a.category === name
        );

        const btn = makeButton(
            "",
            "category",
            () => setCategory(name)
        );

        btn.dataset.category = name;

        btn.setAttribute("aria-pressed", "false");

        btn.append(

            makePhoto(sample, true),

            element("strong", "", name),

            element("small", "", "6 varieties")

        );

        get("categories").append(btn);
    });
}

// =====================================
// RENDER ANIMAL CARDS
// =====================================

function renderAnimals() {

    const term = get("animal-search")
        .value.trim().toLowerCase();

    const visible = animals.filter(a =>

        (
            state.category === "All" ||
            state.category === a.category
        ) &&

        [a.id, a.breed, a.category]
            .join(" ")
            .toLowerCase()
            .includes(term)
    );

    get("cards").replaceChildren();

    visible.forEach(animal => {

        const card = element(
            "article",
            "card"
        );

        const content = element(
            "div",
            "card-content"
        );

        const btn = makeButton(

            "Register Interest",

            "btn",

            () => selectAnimal(animal.id),

            "Register interest for " +
                animal.breed + ", " + animal.id
        );

        btn.disabled = state.loading;

        content.append(

            element(
                "small",
                "",
                animal.category + " A " + animal.id
            ),

            element("h3", "", animal.breed),

            btn

        );

        card.append(
            makePhoto(animal),
            content
        );

        get("cards").append(card);
    });

    get("catalog-title").textContent =
        state.category === "All"
            ? "All Animals"
            : state.category + " Varieties";

    get("catalog-count").textContent =
        "Showing " + visible.length + " of 24 profiles";

    get("catalog-empty").hidden =
        visible.length !== 0;
}

// =====================================
// DYNAMIC BREED DROPDOWN
// =====================================

function populateBreeds(value) {

    breed.replaceChildren();

    const option = element(

        "option",

        "",

        value
            ? "Choose variety"
            : "Choose category first"
    );

    option.value = "";

    breed.append(option);

    animals
        .filter(a => a.category === value)
        .forEach(a => {

            const item = element(
                "option",
                "",
                a.breed + " (" + a.id + ")"
            );

            item.value = a.id;

            breed.append(item);
        });

    breed.disabled =
        !Object.hasOwn(groups, value) ||
        state.loading;

    updatePreview();
}

// =====================================
// SELECTED ANIMAL PREVIEW
// =====================================

function updatePreview() {

    const animal = animals.find(
        a => a.id === breed.value
    );

    get("preview").hidden = !animal;

    if (animal) {

        photoFor(
            get("preview-image"),
            animal,
            true
        );

        get("preview-text").textContent =
            animal.breed + " A· " + animal.id;
    }
}

// =====================================
// SELECT ANIMAL FROM CARD
// =====================================

function selectAnimal(id) {

    if (state.loading) {
        return;
    }

    const animal = animals.find(
        a => a.id === id
    );

    if (!animal) {
        return;
    }

    category.value = animal.category;

    populateBreeds(animal.category);

    breed.value = id;

    updatePreview();

    clearError(category);
    clearError(breed);

    get("message").textContent =
        animal.breed + " selected.";

    get("adoption").scrollIntoView();

    applicant.focus({
        preventScroll: true
    });
}

// =====================================
// FORM VALIDATION
// =====================================

function clearError(input) {

    input.removeAttribute("aria-invalid");

    get(input.id + "-error").textContent = "";
}

function showError(input, message) {

    input.setAttribute("aria-invalid", "true");

    get(input.id + "-error").textContent = message;
}

function validate() {

    fields.forEach(clearError);

    const invalid = [];

    function fail(input, message) {

        showError(input, message);

        invalid.push(input);
    }

    const referencePattern =
        /^APP-[A-Za-z0-9]{1,20}$/;

    if (!referencePattern.test(applicant.value.trim())) {

        fail(
            applicant,
            "Use an anonymous reference such as APP-001."
        );
    }

    if (!Object.hasOwn(groups, category.value)) {

        fail(
            category,
            "Choose an animal category."
        );

    } else if (!animals.some(a =>

        a.id === breed.value &&
        a.category === category.value

    )) {

        fail(
            breed,
            "Choose an animal variety."
        );
    }

    if (!experiences.includes(experience.value)) {

        fail(
            experience,
            "Choose adoption experience."
        );
    }

    if (invalid.length) {

        invalid[0].focus();
    }

    return invalid.length === 0;
}

// =====================================
// LOADING STATE
// =====================================

function setLoading(value) {

    state.loading = value;

    get("loading").hidden = !value;

    form.setAttribute(
        "aria-busy",
        String(value)
    );

    [
        applicant,
        category,
        experience,
        get("submit"),
        get("reset")
    ].forEach(el => {

        el.disabled = value;
    });

    breed.disabled = value || !category.value;

    get("cards")
        .querySelectorAll("button")
        .forEach(btn => {

            btn.disabled = value;
        });

    get("submit").textContent = value
        ? "Processing..."
        : "Add to Adoption Queue";
}

// =====================================
// RENDER ADOPTION QUEUE
// =====================================

function renderQueue() {

    const term = get("queue-search")
        .value.trim().toLowerCase();

    const status = get("status-filter").value;

    const cat = get("category-filter").value;

    const visible = state.requests.filter(r =>

        (status === "All" || r.status === status) &&

        (cat === "All" || r.category === cat) &&

        [
            r.id,
            r.applicant,
            r.animalId,
            r.category,
            r.breed,
            r.experience
        ].join(" ")
            .toLowerCase()
            .includes(term)
    );

    get("queue-body").replaceChildren();

    visible.forEach(r => {

        const tr = element("tr");

        [
            r.id,
            r.applicant,
            r.animalId,
            r.category,
            r.breed,
            r.experience,
            r.date
        ].forEach(v => {

            tr.append(
                element("td", "", v)
            );
        });

        const statusCell = element("td");

        statusCell.append(

            element(
                "span",
                "badge" +
                (r.status === "Approved" ? " approved" : ""),
                r.status
            )
        );

        const actionCell = element("td");

        const actions = element(
            "div",
            "actions"
        );

        const label = r.status === "Pending"
            ? "Approve"
            : "Reopen";

        actions.append(

            makeButton(
                label,
                "",
                () => updateStatus(r.id),
                label + " request " + r.id
            ),

            makeButton(
                "Remove",
                "",
                () => removeRequest(r.id),
                "Remove request " + r.id
            )
        );

        actionCell.append(actions);

        tr.append(
            statusCell,
            actionCell
        );

        get("queue-body").append(tr);
    });

    get("queue-empty").hidden =
        visible.length !== 0;

    get("result-count").textContent =
        "Showing " + visible.length +
        " of " + state.requests.length +
        " requests";

    // Update Dashboard Statistics

    get("animal-count").textContent =
        String(animals.length);

    get("total").textContent =
        String(state.requests.length);

    get("pending").textContent =
        String(
            state.requests.filter(
                r => r.status === "Pending"
            ).length
        );

    get("approved").textContent =
        String(
            state.requests.filter(
                r => r.status === "Approved"
            ).length
        );
}

// =====================================
// APPROVE OR REOPEN REQUEST
// =====================================

function updateStatus(id) {

    const request = state.requests.find(
        r => r.id === id
    );

    if (!request) {
        return;
    }

    const alreadyApproved = state.requests.some(r =>

        r.id !== id &&
        r.animalId === request.animalId &&
        r.status === "Approved"
    );

    if (
        request.status === "Pending" &&
        alreadyApproved
    ) {

        get("queue-message").textContent =
            "Another request for this animal is already approved.";

        return;
    }

    request.status = request.status === "Pending"
        ? "Approved"
        : "Pending";

    renderQueue();

    get("queue-message").textContent =
        id + " updated to " + request.status + ".";

    trackInteraction();

    const label = request.status === "Approved"
        ? "Reopen"
        : "Approve";

    const next = Array.from(

        get("queue-body").querySelectorAll("button")

    ).find(btn =>

        btn.getAttribute("aria-label") ===
        label + " request " + id
    );

    (next || get("status-filter")).focus();
}

// =====================================
// REMOVE REQUEST
// =====================================

function removeRequest(id) {

    const confirmed = window.confirm(
        "Remove adoption request " + id + "?"
    );

    if (!confirmed) {
        return;
    }

    state.requests = state.requests.filter(
        r => r.id !== id
    );

    renderQueue();

    get("queue-message").textContent =
        id + " removed.";

    trackInteraction();

    get("queue-search").focus();
}

// =====================================
// FORM SUBMISSION
// =====================================

form.addEventListener("submit", async event => {

    event.preventDefault();

    if (state.loading) {
        return;
    }

    get("message").textContent = "";

    if (!validate()) {

        get("message").textContent =
            "Please correct the highlighted fields.";

        return;
    }

    // Input sanitization

    const reference = applicant.value
        .trim()
        .replace(/[<>]/g, "");

    const animal = animals.find(
        a => a.id === breed.value
    );

    // Duplicate request prevention

    const duplicate = state.requests.some(r =>

        r.applicant.toLowerCase() ===
            reference.toLowerCase() &&

        r.animalId === animal.id
    );

    if (duplicate) {

        showError(
            applicant,
            "Interest already registered for this animal."
        );

        applicant.focus();

        return;
    }

    const request = {

        id: "REQ-" +
            String(state.nextId).padStart(3, "0"),

        applicant: reference,

        animalId: animal.id,

        category: animal.category,

        breed: animal.breed,

        experience: experience.value,

        date: new Date().toLocaleDateString("en-IN"),

        status: "Pending"

    };

    setLoading(true);

    try {

        // Simulated asynchronous operation

        await new Promise(
            resolve => setTimeout(resolve, 650)
        );

        state.requests.push(request);

        state.nextId++;

        form.reset();

        populateBreeds("");

        get("queue-search").value = "";

        get("status-filter").value = "All";

        get("category-filter").value = "All";

        renderQueue();

        trackInteraction();

        get("message").textContent =
            request.id + " added successfully.";

    } catch {

        get("message").textContent =
            "Unable to complete request. Please try again.";

    } finally {

        setLoading(false);

        applicant.focus();
    }
});

// =====================================
// EVENT LISTENERS
// =====================================

form.addEventListener("reset", () => {

    fields.forEach(clearError);

    populateBreeds("");

    get("message").textContent = "";
});

category.addEventListener("change", () => {

    populateBreeds(category.value);

    clearError(category);

    clearError(breed);
});

breed.addEventListener("change", () => {

    updatePreview();

    clearError(breed);
});

applicant.addEventListener("input", () => {

    clearError(applicant);
});

experience.addEventListener("change", () => {

    clearError(experience);
});

get("animal-search").addEventListener(
    "input",
    renderAnimals
);

get("all").addEventListener("click", () => {

    setCategory("All");
});

get("queue-search").addEventListener(
    "input",
    renderQueue
);

get("status-filter").addEventListener(
    "change",
    renderQueue
);

get("category-filter").addEventListener(
    "change",
    renderQueue
);

// =====================================
// INITIAL APPLICATION RENDER
// =====================================

renderCategories();

renderAnimals();

renderQueue();

