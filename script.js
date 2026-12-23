/* =========================================
   PASSIVE IN.LOOP
   APPLICATION ENGINE — BUILD 01
========================================= */

const STORAGE_KEY = "passive-in-loop-v1";

/* DEMO FINANCIAL DATA */

const defaultData = {
    income: [
        {
            id: "i1",
            name: "Rental Property",
            category: "Property",
            amount: 15000,
            day: 1
        },
        {
            id: "i2",
            name: "Stock Dividends",
            category: "Dividends",
            amount: 7500,
            day: 12
        },
        {
            id: "i3",
            name: "Fixed Deposit",
            category: "Interest",
            amount: 4000,
            day: 5
        },
        {
            id: "i4",
            name: "Digital Products",
            category: "Digital Income",
            amount: 6000,
            day: 20
        }
    ],

    expenses: [
        {
            id: "e1",
            name: "Utilities",
            category: "Essentials",
            amount: 1500
        },
        {
            id: "e2",
            name: "Food & Essentials",
            category: "Essentials",
            amount: 3000
        },
        {
            id: "e3",
            name: "Subscriptions",
            category: "Lifestyle",
            amount: 500
        },
        {
            id: "e4",
            name: "Other Expenses",
            category: "Other",
            amount: 1500
        }
    ],

    investments: [
        { name: "Fixed Deposits", amount: 300000 },
        { name: "Equities", amount: 200000 },
        { name: "Property Allocation", amount: 300000 }
    ],

    monthlyGoal: 50000,
    plannedSavings: 10000
};

const pageNames = {
    overview: "Overview",
    income: "Income Sources",
    investments: "Investments",
    expenses: "Expenses",
    calendar: "Cash Flow Calendar",
    goals: "Goals & Milestones",
    reports: "Reports",
    affordability: "Affordability Planner",
    assistant: "AI Financial Assistant",
    settings: "Settings"
};

const chartColors = [
    "#5142B8",
    "#A8A2D2",
    "#D39A6B",
    "#272342",
    "#7387BC",
    "#B4789F"
];

const incomeCategories = [
    "Property",
    "Dividends",
    "Interest",
    "Digital Income",
    "Royalties",
    "Creator Income",
    "Other"
];

const expenseCategories = [
    "Essentials",
    "Lifestyle",
    "Debt",
    "Tax & Fees",
    "Income-related Costs",
    "Other"
];

let state = loadData();
let currentPage = "overview";
let toastTimer;

/* DATA MANAGEMENT */

function freshData() {
    return JSON.parse(JSON.stringify(defaultData));
}

function loadData() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (
            saved &&
            Array.isArray(saved.income) &&
            Array.isArray(saved.expenses) &&
            Array.isArray(saved.investments) &&
            Number.isFinite(saved.monthlyGoal) &&
            Number.isFinite(saved.plannedSavings)
        ) {
            return saved;
        }
    } catch (error) {
        console.warn("Demo storage unavailable:", error);
    }

    return freshData();
}

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        return true;
    } catch (error) {
        console.warn("Unable to save demo data:", error);
        return false;
    }
}

function money(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(value);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function percent(value, total) {
    return total > 0
        ? Math.max(0, Math.min(100, value / total * 100))
        : 0;
}

function getTotals() {
    const income = state.income.reduce(
        (total, item) => total + Number(item.amount), 0
    );

    const expenses = state.expenses.reduce(
        (total, item) => total + Number(item.amount), 0
    );

    const investments = state.investments.reduce(
        (total, item) => total + Number(item.amount), 0
    );

    return {
        income,
        expenses,
        investments,
        net: income - expenses,
        surplus: income - expenses - state.plannedSavings
    };
}

function newId() {
    return Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8);
}

/* APPLICATION UTILITIES */

function refreshIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function finishUpdate(message) {
    const saved = saveData();

    renderPage(currentPage, false);

    showToast(
        saved
            ? message
            : message + " Browser storage is unavailable."
    );
}

function openModal(title, content) {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-body").innerHTML = content;

    const modal = document.getElementById("app-modal");

    if (!modal.open) {
        modal.showModal();
    }

    refreshIcons();
}

function closeModal() {
    document.getElementById("app-modal").close();
}

function pageHeading(title, subtitle, button = "") {
    return `
        <div class="page-heading">
            <div>
                <div class="eyebrow">Personal workspace</div>
                <h1>${title}</h1>
                <p>${subtitle}</p>
            </div>
            ${button}
        </div>
    `;
}

function primaryButton(label, action, icon = "plus") {
    return `
        <button class="btn btn-primary" data-action="${action}">
            <i data-lucide="${icon}"></i>
            ${label}
        </button>
    `;
}

function statCard(label, value, icon, caption, featured = false) {
    return `
        <article class="card stat-card ${featured ? "featured" : ""}">
            <div class="stat-icon">
                <i data-lucide="${icon}"></i>
            </div>

            <div class="stat-label">${label}</div>
            <div class="stat-value">${value}</div>
            <small class="stat-caption">${caption}</small>
        </article>
    `;
}

function barRow(label, value, maximum, color = "var(--primary)") {
    return `
        <div>
            <div class="chart-label">
                <span>${escapeHTML(label)}</span>
                <strong>${money(value)}</strong>
            </div>

            <div class="bar-track">
                <div class="bar-fill"
                    style="width:${percent(Math.abs(value), maximum)}%;
                    background:${color}">
                </div>
            </div>
        </div>
    `;
}

/* INCOME DISTRIBUTION CHART */

function incomeDistribution() {
    const total = getTotals().income;

    if (!total) {
        return `<div class="empty-state">Add an income source to view your income distribution.</div>`;
    }

    const categories = {};

    state.income.forEach(item => {
        categories[item.category] =
            (categories[item.category] || 0) + item.amount;
    });

    const entries = Object.entries(categories);

    let start = 0;

    const segments = entries.map(([name, amount], index) => {
        const end = start + amount / total * 100;
        const color = chartColors[index % chartColors.length];

        const segment = `${color} ${start}% ${end}%`;

        start = end;

        return segment;
    });

    return `
        <div class="donut-wrap">
            <div class="donut"
                role="img"
                aria-label="Expected income distribution by category"
                style="background:conic-gradient(${segments.join(",")})">

                <div class="donut-center">
                    <strong>${money(total)}</strong>
                    <small>Monthly income</small>
                </div>
            </div>
        </div>

        <div class="legend">
            ${entries.map(([name, amount], index) => `
                <div class="legend-row">
                    <span class="legend-dot"
                        style="background:${chartColors[index % chartColors.length]}">
                    </span>

                    <span class="legend-name">${escapeHTML(name)}</span>

                    <strong>${Math.round(amount / total * 100)}%</strong>
                </div>
            `).join("")}
        </div>
    `;
}

/* PAYMENTS */

function paymentList(limit = Infinity) {
    const payments = [...state.income]
        .sort((a, b) => a.day - b.day)
        .slice(0, limit);

    if (!payments.length) {
        return `<div class="empty-state">No scheduled income records.</div>`;
    }

    return payments.map(item => `
        <div class="payment-row">

            <div class="payment-date">
                ${String(item.day).padStart(2, "0")}
            </div>

            <div class="payment-details">
                <strong>${escapeHTML(item.name)}</strong>
                <small>Expected monthly payment</small>
            </div>

            <span class="amount">${money(item.amount)}</span>

        </div>
    `).join("");
}

/* GOAL COMPONENT */

function goalProgress() {
    const total = getTotals().income;
    const progress = percent(total, state.monthlyGoal);

    return `
        <div class="goal-progress">

            <small>MONTHLY INCOME TARGET</small>

            <div>
                <strong>${Math.round(progress)}%</strong>
            </div>

            <div class="bar-track">
                <div class="bar-fill" style="width:${progress}%"></div>
            </div>

            <div class="chart-label">
                <span>${money(total)}</span>
                <strong>${money(state.monthlyGoal)}</strong>
            </div>

            <small>
                ${total >= state.monthlyGoal
                    ? "Your income target has been reached."
                    : money(state.monthlyGoal - total) + " remaining to reach your target."}
            </small>

        </div>
    `;
}

/* DASHBOARD PAGE */

function renderOverview() {
    const totals = getTotals();

    const maximum = Math.max(
        totals.income,
        totals.expenses,
        state.plannedSavings,
        Math.abs(totals.surplus),
        1
    );

    return `
        ${pageHeading(
            "Welcome back, Alex.",
            "Your financial picture, all in one place.",
            primaryButton("Add income source", "add-income")
        )}

        <section class="stats-grid">

            ${statCard(
                "Expected monthly income",
                money(totals.income),
                "wallet",
                state.income.length + " active income sources"
            )}

            ${statCard(
                "Total invested",
                money(totals.investments),
                "chart-no-axes-combined",
                "Illustrative invested capital"
            )}

            ${statCard(
                "Monthly expenses",
                money(totals.expenses),
                "receipt",
                state.expenses.length + " expense records"
            )}

            ${statCard(
                "Net monthly cash flow",
                money(totals.net),
                "coins",
                "Income minus recorded expenses",
                true
            )}

        </section>

        <section class="dashboard-grid">

            <article class="card">

                <div class="card-heading">
                    <div>
                        <h2>Monthly cash flow</h2>
                        <p>Understand how your income is allocated.</p>
                    </div>
                </div>

                <small>Estimated remaining budget</small>

                <div class="cashflow-amount
                    ${totals.surplus < 0 ? "negative" : ""}">
                    ${money(totals.surplus)}
                </div>

                <div class="chart-rows">

                    ${barRow(
                        "Expected income",
                        totals.income,
                        maximum,
                        "var(--primary)"
                    )}

                    ${barRow(
                        "Expenses",
                        totals.expenses,
                        maximum,
                        "var(--lavender)"
                    )}

                    ${barRow(
                        "Planned savings",
                        state.plannedSavings,
                        maximum,
                        "var(--copper)"
                    )}

                    ${barRow(
                        "Remaining budget",
                        totals.surplus,
                        maximum,
                        totals.surplus < 0
                            ? "var(--danger)"
                            : "var(--ink)"
                    )}

                </div>

            </article>

            <article class="card">

                <div class="card-heading">
                    <h2>Income distribution</h2>

                    <button class="text-button" data-page="income">
                        Details
                        <i data-lucide="arrow-up-right"></i>
                    </button>
                </div>

                ${incomeDistribution()}

            </article>

        </section>

        <section class="section-grid">

            <article class="card">

                <div class="card-heading">
                    <div>
                        <h2>Expected payments</h2>
                        <p>Recurring monthly schedule</p>
                    </div>

                    <button class="text-button" data-page="calendar">
                        View all
                        <i data-lucide="arrow-right"></i>
                    </button>
                </div>

                ${paymentList(3)}

            </article>

            <article class="card">

                <div class="card-heading">
                    <div>
                        <h2>Your next milestone</h2>
                        <p>Build towards your income target.</p>
                    </div>

                    <button class="text-button" data-page="goals">
                        View goals
                        <i data-lucide="arrow-right"></i>
                    </button>
                </div>

                ${goalProgress()}

            </article>

        </section>

        <article class="card">

            <div class="card-heading">
                <div>
                    <h2>Quick actions</h2>
                    <p>Keep your financial workspace up to date.</p>
                </div>
            </div>

            <div class="action-group" style="flex-wrap:wrap">

                ${primaryButton("Add income", "add-income")}

                <button class="btn btn-secondary" data-action="add-expense">
                    <i data-lucide="receipt"></i>
                    Add expense
                </button>

                <button class="btn btn-secondary" data-page="affordability">
                    <i data-lucide="lock-keyhole"></i>
                    Explore affordability
                </button>

            </div>

        </article>
    `;
}

/* INCOME AND EXPENSE RECORD PAGES */

function recordTable(type) {
    const records = state[type];
    const isIncome = type === "income";

    if (!records.length) {
        return `<div class="empty-state">No records yet. Add your first record to get started.</div>`;
    }

    return `
        <div class="table-wrap">

            <table>
                <thead>
                    <tr>
                        <th>${isIncome ? "Income source" : "Expense"}</th>
                        <th>Category</th>
                        <th>Monthly amount</th>
                        ${isIncome ? "<th>Payment day</th>" : ""}
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    ${records.map(item => `
                        <tr>

                            <td>
                                <div class="record-name">

                                    <div class="record-icon">
                                        <i data-lucide="${isIncome ? "wallet" : "receipt"}"></i>
                                    </div>

                                    <strong>${escapeHTML(item.name)}</strong>

                                </div>
                            </td>

                            <td>${escapeHTML(item.category)}</td>

                            <td class="amount">${money(item.amount)}</td>

                            ${isIncome
                                ? `<td>Day ${item.day}</td>`
                                : ""}

                            <td>

                                <div class="action-group">

                                    <button class="icon-button"
                                        data-action="edit-record"
                                        data-type="${type}"
                                        data-id="${escapeHTML(item.id)}"
                                        aria-label="Edit ${escapeHTML(item.name)}">
                                        <i data-lucide="pencil"></i>
                                    </button>

                                    <button class="icon-button"
                                        data-action="delete-record"
                                        data-type="${type}"
                                        data-id="${escapeHTML(item.id)}"
                                        aria-label="Delete ${escapeHTML(item.name)}">
                                        <i data-lucide="trash-2"></i>
                                    </button>

                                </div>

                            </td>

                        </tr>
                    `).join("")}

                </tbody>
            </table>

        </div>
    `;
}

function renderIncome() {
    const totals = getTotals();

    return `
        ${pageHeading(
            "Income sources",
            "Monitor and manage your recurring income streams.",
            primaryButton("Add income source", "add-income")
        )}

        <section class="stats-grid">

            ${statCard(
                "Monthly income",
                money(totals.income),
                "wallet",
                "Expected recurring income",
                true
            )}

            ${statCard(
                "Active sources",
                state.income.length,
                "layers",
                "Tracked income streams"
            )}

            ${statCard(
                "Annualised income",
                money(totals.income * 12),
                "calendar",
                "Assuming unchanged monthly income"
            )}

        </section>

        <article class="card">

            <div class="card-heading">
                <h2>All income sources</h2>
            </div>

            ${recordTable("income")}

        </article>
    `;
}

function renderExpenses() {
    const totals = getTotals();

    return `
        ${pageHeading(
            "Expenses",
            "Keep track of your monthly financial obligations.",
            primaryButton("Add expense", "add-expense")
        )}

        <section class="stats-grid">

            ${statCard(
                "Monthly expenses",
                money(totals.expenses),
                "receipt",
                "Total recorded expenses",
                true
            )}

            ${statCard(
                "Income after expenses",
                money(totals.net),
                "wallet",
                "Before planned savings"
            )}

            ${statCard(
                "Remaining budget",
                money(totals.surplus),
                "coins",
                "After planned savings"
            )}

        </section>

        <article class="card">

            <div class="card-heading">
                <h2>All expenses</h2>
            </div>

            ${recordTable("expenses")}

        </article>
    `;
}

/* INVESTMENTS PAGE */

function renderInvestments() {
    const totals = getTotals();

    return `
        ${pageHeading(
            "Investments",
            "An overview of your income-generating assets."
        )}

        <section class="stats-grid">

            ${statCard(
                "Total invested capital",
                money(totals.investments),
                "chart-no-axes-combined",
                "Illustrative portfolio",
                true
            )}

            ${statCard(
                "Asset categories",
                state.investments.length,
                "layers",
                "Tracked asset allocations"
            )}

        </section>

        <article class="card">

            <div class="card-heading">
                <div>
                    <h2>Asset allocation</h2>
                    <p>Sample invested capital by category.</p>
                </div>
            </div>

            <div class="chart-rows">

                ${state.investments.map((item, index) =>
                    barRow(
                        item.name,
                        item.amount,
                        totals.investments,
                        chartColors[index]
                    )
                ).join("")}

            </div>

        </article>
    `;
}

/* CASH FLOW CALENDAR PAGE */

function renderCalendar() {
    const totals = getTotals();

    return `
        ${pageHeading(
            "Cash flow calendar",
            "Understand when your recurring income is expected."
        )}

        <section class="stats-grid">

            ${statCard(
                "Expected monthly payments",
                money(totals.income),
                "calendar-days",
                "Illustrative recurring schedule",
                true
            )}

            ${statCard(
                "Scheduled payments",
                state.income.length,
                "clock",
                "Monthly payment records"
            )}

        </section>

        <article class="card">

            <div class="card-heading">
                <div>
                    <h2>Monthly payment schedule</h2>
                    <p>Expected payments, ordered by day of month.</p>
                </div>
            </div>

            ${paymentList()}

        </article>
    `;
}

/* GOALS PAGE */

function renderGoals() {
    return `
        ${pageHeading(
            "Goals & milestones",
            "Build towards your next financial milestone.",
            primaryButton("Edit targets", "edit-goals", "pencil")
        )}

        <section class="section-grid">

            <article class="card">
                <div class="card-heading">
                    <h2>Monthly income goal</h2>
                </div>

                ${goalProgress()}
            </article>

            <article class="card">

                <div class="card-heading">
                    <h2>Planned monthly savings</h2>
                </div>

                <div class="cashflow-amount">
                    ${money(state.plannedSavings)}
                </div>

                <p class="muted" style="margin-top:12px">
                    This amount is reserved in your monthly cash-flow calculations.
                </p>

                <button class="btn btn-secondary"
                    style="margin-top:20px"
                    data-action="edit-goals">
                    Edit savings allocation
                </button>

            </article>

        </section>
    `;
}

/* REPORTS PAGE */

function renderReports() {
    const totals = getTotals();

    return `
        ${pageHeading(
            "Reports & analytics",
            "A consolidated summary of your financial workspace."
        )}

        <section class="stats-grid">

            ${statCard(
                "Annualised income",
                money(totals.income * 12),
                "trending-up",
                "Projected from current monthly records",
                true
            )}

            ${statCard(
                "Annualised expenses",
                money(totals.expenses * 12),
                "receipt",
                "Projected from current monthly records"
            )}

            ${statCard(
                "Annualised net cash flow",
                money(totals.net * 12),
                "wallet",
                "Before planned savings"
            )}

        </section>

        <article class="card">

            <div class="card-heading">
                <div>
                    <h2>Financial summary</h2>
                    <p>Current monthly records.</p>
                </div>
            </div>

            <div class="table-wrap">
                <table>

                    <thead>
                        <tr>
                            <th>Metric</th>
                            <th>Monthly</th>
                            <th>Annualised</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${[
                            ["Expected income", totals.income],
                            ["Expenses", totals.expenses],
                            ["Net cash flow", totals.net],
                            ["Planned savings", state.plannedSavings],
                            ["Remaining budget", totals.surplus]
                        ].map(([label, amount]) => `
                            <tr>
                                <td>${label}</td>
                                <td class="amount">${money(amount)}</td>
                                <td class="amount">${money(amount * 12)}</td>
                            </tr>
                        `).join("")}
                    </tbody>

                </table>
            </div>

        </article>
    `;
}

/* PREMIUM FEATURES */

function renderPremium(type) {
    const planner = type === "affordability";

    const title = planner
        ? "Know what you can afford."
        : "Your finances. Understood better.";

    const description = planner
        ? "Transform your recurring income into meaningful purchase plans. Explore what you can afford and how long it may take to reach your next financial goal."
        : "Meet your personal financial intelligence assistant. Understand your income, discover financial patterns and explore questions about your money.";

    const benefits = planner
        ? [
            "Personalised purchase planning",
            "Savings timeline estimates",
            "What-if financial simulations"
        ]
        : [
            "Personalised financial explanations",
            "Income and expense insights",
            "Scenario-based assistance"
        ];

    return `
        ${pageHeading(
            pageNames[type],
            "Unlock a more intelligent financial experience."
        )}

        <section class="premium-page">

            <span class="premium-label">
                <i data-lucide="sparkles"></i>
                EXCLUSIVE TO LOOP PRO
            </span>

            <div class="premium-art">
                <i data-lucide="${planner ? "calculator" : "brain-circuit"}"></i>

                <div class="lock-bubble">
                    <i data-lucide="lock-keyhole"></i>
                </div>
            </div>

            <h1>${title}</h1>

            <p class="premium-description">${description}</p>

            <ul class="benefits">

                ${benefits.map(benefit => `
                    <li>
                        <i data-lucide="check-circle"></i>
                        ${benefit}
                    </li>
                `).join("")}

            </ul>

            <button class="btn btn-primary" data-action="upgrade">
                Unlock with Pro
                <i data-lucide="arrow-right"></i>
            </button>

            <p class="muted" style="font-size:11px;margin-top:16px">
                Your existing free features remain available.
            </p>

        </section>
    `;
}

/* SETTINGS PAGE */

function renderSettings() {
    return `
        ${pageHeading(
            "Settings",
            "Manage your demonstration workspace."
        )}

        <section class="section-grid">

            <article class="card">

                <div class="card-heading">
                    <h2>Account</h2>
                </div>

                <p><strong>Alex Sharma</strong></p>
                <p class="muted">Demonstration account</p>

                <p style="margin-top:18px">Current plan: <strong>Free</strong></p>

                <button class="btn btn-primary"
                    data-action="upgrade"
                    style="margin-top:20px">
                    Explore Loop Pro
                </button>

            </article>

            <article class="card">

                <div class="card-heading">
                    <h2>Demo data</h2>
                </div>

                <p class="muted">
                    Changes are stored in this browser where supported.
                    Resetting the demo restores the original sample records.
                    Do not enter real financial or confidential information.
                </p>

                <button class="btn btn-danger"
                    data-action="reset"
                    style="margin-top:20px">
                    <i data-lucide="rotate-ccw"></i>
                    Reset demo data
                </button>

            </article>

        </section>
    `;
}

/* PAGE ROUTING */

function renderPage(page, scroll = true) {
    if (!Object.hasOwn(pageNames, page)) {
        page = "overview";
    }

    currentPage = page;

    const renderers = {
        overview: renderOverview,
        income: renderIncome,
        expenses: renderExpenses,
        investments: renderInvestments,
        calendar: renderCalendar,
        goals: renderGoals,
        reports: renderReports,
        affordability: () => renderPremium("affordability"),
        assistant: () => renderPremium("assistant"),
        settings: renderSettings
    };

    document.getElementById("page-content").innerHTML =
        renderers[page]();

    document.getElementById("page-name").textContent =
        pageNames[page];

    document.title = `${pageNames[page]} | Passive In.loop`;

    document.querySelectorAll(".nav-item").forEach(button => {
        const active = button.dataset.page === page;

        button.classList.toggle("active", active);

        if (active) {
            button.setAttribute("aria-current", "page");
        } else {
            button.removeAttribute("aria-current");
        }
    });

    refreshIcons();

    if (scroll) {
        window.scrollTo(0, 0);
    }
}

function navigate(page) {
    if (!Object.hasOwn(pageNames, page)) {
        page = "overview";
    }

    if (window.location.hash === "#" + page) {
        renderPage(page);
    } else {
        window.location.hash = page;
    }
}

/* ADD AND EDIT RECORDS */

function openRecordForm(type, id = null) {
    const isIncome = type === "income";

    const record = id
        ? state[type].find(item => item.id === id)
        : null;

    const categories = isIncome
        ? incomeCategories
        : expenseCategories;

    const label = isIncome ? "Income Source" : "Expense";

    openModal(record ? `Edit ${label}` : `Add ${label}`, `
        <form id="record-form">

            <div class="form-group">
                <label for="record-name">Name</label>

                <input
                    id="record-name"
                    name="name"
                    type="text"
                    maxlength="80"
                    placeholder="${isIncome ? "e.g. Rental Property" : "e.g. Electricity Bill"}"
                    value="${escapeHTML(record?.name || "")}"
                    required
                >
            </div>

            <div class="form-group">

                <label for="record-category">Category</label>

                <select id="record-category" name="category">

                    ${categories.map(category => `
                        <option value="${category}"
                            ${record?.category === category ? "selected" : ""}>
                            ${category}
                        </option>
                    `).join("")}

                </select>

            </div>

            <div class="form-group">

                <label for="record-amount">Monthly amount (₹)</label>

                <input
                    id="record-amount"
                    name="amount"
                    type="number"
                    min="0.01"
                    max="1000000000"
                    step="0.01"
                    placeholder="0"
                    value="${record?.amount ?? ""}"
                    required
                >

            </div>

            ${isIncome ? `
                <div class="form-group">

                    <label for="payment-day">Expected payment day</label>

                    <input
                        id="payment-day"
                        name="day"
                        type="number"
                        min="1"
                        max="28"
                        step="1"
                        value="${record?.day || 1}"
                        required
                    >

                    <small>Build 01 supports recurring days 1–28.</small>

                </div>
            ` : ""}

            <div class="form-actions">

                <button type="button"
                    class="btn btn-secondary"
                    data-action="close-modal">
                    Cancel
                </button>

                <button type="submit" class="btn btn-primary">
                    ${record ? "Save changes" : "Add record"}
                </button>

            </div>

        </form>
    `);

    document.getElementById("record-form")
        .addEventListener("submit", event => {

            event.preventDefault();

            const formData = new FormData(event.target);

            const name = String(formData.get("name")).trim();
            const amount = Number(formData.get("amount"));

            if (!name || !Number.isFinite(amount) || amount <= 0) {
                showToast("Enter a valid name and amount.");
                return;
            }

            const updatedRecord = {
                id: record?.id || newId(),
                name,
                category: formData.get("category"),
                amount
            };

            if (isIncome) {
                updatedRecord.day = Number(formData.get("day"));
            }

            if (record) {
                state[type] = state[type].map(item =>
                    item.id === record.id ? updatedRecord : item
                );
            } else {
                state[type].push(updatedRecord);
            }

            closeModal();

            finishUpdate(record ? "Record updated." : "Record added.");
        });
}

/* DELETE RECORDS */

function deleteRecord(type, id) {
    const record = state[type].find(item => item.id === id);

    if (!record) return;

    if (!window.confirm(`Delete "${record.name}"?`)) {
        return;
    }

    state[type] = state[type].filter(item => item.id !== id);

    finishUpdate("Record deleted.");
}

/* EDIT FINANCIAL GOALS */

function editGoals() {
    openModal("Edit financial targets", `

        <form id="goals-form">

            <div class="form-group">
                <label for="income-goal">Monthly income goal (₹)</label>

                <input
                    id="income-goal"
                    name="goal"
                    type="number"
                    min="1"
                    max="1000000000"
                    value="${state.monthlyGoal}"
                    required
                >
            </div>

            <div class="form-group">
                <label for="savings-goal">Planned monthly savings (₹)</label>

                <input
                    id="savings-goal"
                    name="savings"
                    type="number"
                    min="0"
                    max="1000000000"
                    value="${state.plannedSavings}"
                    required
                >
            </div>

            <button class="btn btn-primary full-width" type="submit">
                Save targets
            </button>

        </form>

    `);

    document.getElementById("goals-form")
        .addEventListener("submit", event => {

            event.preventDefault();

            const formData = new FormData(event.target);

            state.monthlyGoal = Number(formData.get("goal"));
            state.plannedSavings = Number(formData.get("savings"));

            closeModal();

            finishUpdate("Financial targets updated.");
        });
}

/* SUBSCRIPTION PREVIEW */

function showUpgrade() {
    openModal("Introducing Loop Pro", `

        <span class="premium-label">
            PREMIUM EXPERIENCE
        </span>

        <h2 style="margin:18px 0 10px">
            Go beyond tracking.
        </h2>

        <p class="muted">
            Unlock the complete Passive In.loop financial planning experience.
        </p>

        <ul class="benefits" style="margin:24px 0">

            <li>
                <i data-lucide="check-circle"></i>
                Affordability Planner
            </li>

            <li>
                <i data-lucide="check-circle"></i>
                AI Financial Assistant
            </li>

            <li>
                <i data-lucide="check-circle"></i>
                All existing free features
            </li>

        </ul>

        <p class="muted" style="font-size:12px;margin-bottom:20px">
            Subscription pricing and payment functionality are not yet
            configured. This is a demonstration of the proposed premium experience.
        </p>

        <button class="btn btn-primary full-width"
            data-action="close-modal">
            Continue exploring
        </button>

    `);
}

/* BASIC FRONTEND PROTECTION */

function setupProtection() {
    document.addEventListener("contextmenu", event => {
        event.preventDefault();
        showToast("Protected demo: right-click is disabled.");
    });

    document.addEventListener("dragstart", event => {
        const target = event.target;
        if (
            !(target instanceof HTMLInputElement) &&
            !(target instanceof HTMLTextAreaElement)
        ) {
            event.preventDefault();
        }
    });

    document.addEventListener("selectstart", event => {
        const target = event.target;
        if (
            !(target instanceof HTMLInputElement) &&
            !(target instanceof HTMLTextAreaElement)
        ) {
            event.preventDefault();
        }
    });

    document.addEventListener("copy", event => {
        const target = event.target;
        if (
            !(target instanceof HTMLInputElement) &&
            !(target instanceof HTMLTextAreaElement)
        ) {
            event.preventDefault();
            showToast("Protected demo: copying is disabled.");
        }
    });

    document.addEventListener("keydown", event => {
        const key = event.key.toLowerCase();

        const blocked =
            key === "f12" ||
            (event.ctrlKey && event.shiftKey && ["i", "j", "c"].includes(key)) ||
            (event.metaKey && event.altKey && ["i", "j", "c"].includes(key)) ||
            (event.ctrlKey && ["u"].includes(key)) ||
            (event.metaKey && ["u"].includes(key));

        if (blocked) {
            event.preventDefault();
            showToast("Protected demo view is enabled.");
        }
    });
}

/* APPLICATION EVENTS */

document.addEventListener("click", event => {

    const pageButton = event.target.closest("[data-page]");

    if (pageButton) {
        event.preventDefault();
        navigate(pageButton.dataset.page);
        return;
    }

    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) return;

    const { action, type, id } = actionButton.dataset;

    switch (action) {

        case "add-income":
            openRecordForm("income");
            break;

        case "add-expense":
            openRecordForm("expenses");
            break;

        case "edit-record":
            openRecordForm(type, id);
            break;

        case "delete-record":
            deleteRecord(type, id);
            break;

        case "edit-goals":
            editGoals();
            break;

        case "close-modal":
            closeModal();
            break;

        case "upgrade":
            showUpgrade();
            break;

        case "notifications":
            openModal("Notifications", `
                <div class="empty-state">
                    You're all caught up.
                    <br>
                    <small>No new demo notifications.</small>
                </div>
            `);
            break;

        case "reset":

            if (window.confirm("Restore all original demo records?")) {
                state = freshData();
                finishUpdate("Demo data restored.");
            }

            break;

    }
});

window.addEventListener("hashchange", () => {
    renderPage(window.location.hash.slice(1));
});

/* INITIALISE APPLICATION */

renderPage(window.location.hash.slice(1) || "overview");
setupProtection();