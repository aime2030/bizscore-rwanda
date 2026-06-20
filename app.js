const form = document.getElementById("scoreForm");

if (form) {
  const demoBtn = document.getElementById("demoBtn");
  const printBtn = document.getElementById("printBtn");
  const clearHistoryBtn = document.getElementById("clearHistoryBtn");
  const historyList = document.getElementById("historyList");
  const languageBtn = document.getElementById("languageBtn");
  const savedCount = document.getElementById("savedCount");

  const money = new Intl.NumberFormat("en-RW", {
    style: "currency",
    currency: "RWF",
    maximumFractionDigits: 0
  });

  let language = "en";

  const translations = {
    en: {
      button: "Kinyarwanda",
      welcomeTitle: "Assess a business responsibly",
      welcomeText: "Enter key monthly figures to receive an illustrative readiness score and borrowing guidance.",
      formTitle: "Enter business information",
      resultTitle: "Credit-readiness result",
      businessNameLabel: "Business name",
      sectorLabel: "Business sector",
      salesLabel: "Average monthly sales (RWF)",
      expensesLabel: "Average monthly expenses (RWF)",
      savingsLabel: "Monthly business savings (RWF)",
      existingDebtLabel: "Existing monthly debt payment (RWF)",
      loanLabel: "Requested loan amount (RWF)",
      monthsLabel: "Preferred repayment period (months)",
      calculate: "Calculate my BizScore"
    },
    rw: {
      button: "English",
      welcomeTitle: "Suzuma ubushobozi bw'ubucuruzi mu buryo buboneye",
      welcomeText: "Andika imibare y'ingenzi y'ukwezi kugira ngo ubone amanota n'inama ku nguzanyo.",
      formTitle: "Andika amakuru y'ubucuruzi",
      resultTitle: "Igisubizo cy'ubushobozi bwo gusaba inguzanyo",
      businessNameLabel: "Izina ry'ubucuruzi",
      sectorLabel: "Icyiciro cy'ubucuruzi",
      salesLabel: "Amafaranga yinjira buri kwezi (RWF)",
      expensesLabel: "Amafaranga asohoka buri kwezi (RWF)",
      savingsLabel: "Amafaranga ubucuruzi buzigama buri kwezi (RWF)",
      existingDebtLabel: "Inguzanyo isanzwe yishyurwa buri kwezi (RWF)",
      loanLabel: "Inguzanyo isabwa (RWF)",
      monthsLabel: "Igihe cyo kwishyura mu mezi",
      calculate: "Bara BizScore yanjye"
    }
  };

  function applyLanguage() {
    const t = translations[language];
    languageBtn.textContent = t.button;
    document.getElementById("welcomeTitle").textContent = t.welcomeTitle;
    document.getElementById("welcomeText").textContent = t.welcomeText;
    document.getElementById("formTitle").textContent = t.formTitle;
    document.getElementById("resultTitle").textContent = t.resultTitle;
    document.getElementById("businessNameLabel").textContent = t.businessNameLabel;
    document.getElementById("sectorLabel").textContent = t.sectorLabel;
    document.getElementById("salesLabel").textContent = t.salesLabel;
    document.getElementById("expensesLabel").textContent = t.expensesLabel;
    document.getElementById("savingsLabel").textContent = t.savingsLabel;
    document.getElementById("existingDebtLabel").textContent = t.existingDebtLabel;
    document.getElementById("loanLabel").textContent = t.loanLabel;
    document.getElementById("monthsLabel").textContent = t.monthsLabel;
    document.getElementById("calculateBtn").textContent = t.calculate;
  }

  languageBtn.addEventListener("click", () => {
    language = language === "en" ? "rw" : "en";
    applyLanguage();
  });

  function numberValue(id) {
    return Number(document.getElementById(id).value || 0);
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function calculatePayment(principal, months, annualRate = 0.18) {
    if (principal <= 0 || months <= 0) return 0;
    const monthlyRate = annualRate / 12;
    return principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) /
      (Math.pow(1 + monthlyRate, months) - 1);
  }

  function calculateScore(data) {
    const cashSurplus = data.sales - data.expenses;
    const profitMargin = data.sales > 0 ? cashSurplus / data.sales : 0;
    const savingsRatio = data.sales > 0 ? data.savings / data.sales : 0;
    const newPayment = calculatePayment(data.loanAmount, data.months);
    const totalDebtPayment = data.existingDebt + newPayment;
    const debtBurden = data.sales > 0 ? totalDebtPayment / data.sales : 1;
    const debtToSurplus = cashSurplus > 0 ? totalDebtPayment / cashSurplus : 2;

    const marginScore = clamp((profitMargin / 0.30) * 30, 0, 30);
    const savingsScore = clamp((savingsRatio / 0.12) * 20, 0, 20);
    const debtSalesScore = clamp((0.40 - debtBurden) / 0.40 * 25, 0, 25);
    const debtSurplusScore = clamp((1 - debtToSurplus) * 20, 0, 20);
    const recordBonus = data.businessName && data.sector ? 5 : 0;

    let score = Math.round(marginScore + savingsScore + debtSalesScore + debtSurplusScore + recordBonus);
    if (cashSurplus <= 0) score = Math.min(score, 35);
    if (debtBurden > 0.5) score = Math.min(score, 45);

    let category;
    let summary;
    if (score >= 75) {
      category = "Strong readiness";
      summary = "The business shows a healthy cash position and appears better prepared for responsible credit assessment.";
    } else if (score >= 55) {
      category = "Moderate readiness";
      summary = "The business has potential, but some financial areas should be improved before taking on more debt.";
    } else {
      category = "Needs improvement";
      summary = "The proposed borrowing may put pressure on the business. Strengthen records, savings or cash flow first.";
    }

    const recommendations = [];
    if (cashSurplus <= 0) {
      recommendations.push("Reduce monthly expenses or improve sales before taking a new loan.");
    } else if (profitMargin < 0.15) {
      recommendations.push("Improve the monthly cash surplus; a stronger margin provides more repayment protection.");
    } else {
      recommendations.push("Continue maintaining a positive monthly cash surplus.");
    }

    if (savingsRatio < 0.05) {
      recommendations.push("Build business savings equal to at least 5% of monthly sales.");
    } else {
      recommendations.push("Maintain regular business savings as a financial safety buffer.");
    }

    if (debtBurden > 0.35) {
      recommendations.push("Consider requesting a smaller loan or a longer repayment period to reduce monthly pressure.");
    } else {
      recommendations.push("The estimated total debt burden is within the prototype's safer range.");
    }

    recommendations.push("Keep digital records of sales, expenses, savings, stock and repayments every day.");

    return {
      score,
      category,
      summary,
      cashSurplus,
      newPayment,
      debtBurden,
      savingsRatio,
      recommendations
    };
  }

  function showResult(result) {
    document.getElementById("emptyState").classList.add("hidden");
    document.getElementById("resultContent").classList.remove("hidden");
    document.getElementById("scoreValue").textContent = result.score;
    document.getElementById("scoreCircle").style.background =
      `conic-gradient(var(--primary) ${result.score * 3.6}deg, #e1ebe5 0deg)`;
    document.getElementById("category").textContent = result.category;
    document.getElementById("summaryText").textContent = result.summary;
    document.getElementById("cashSurplus").textContent = money.format(result.cashSurplus);
    document.getElementById("newPayment").textContent = money.format(result.newPayment);
    document.getElementById("debtBurden").textContent = `${(result.debtBurden * 100).toFixed(1)}%`;
    document.getElementById("savingsRatio").textContent = `${(result.savingsRatio * 100).toFixed(1)}%`;

    const list = document.getElementById("recommendations");
    list.innerHTML = "";
    result.recommendations.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      list.appendChild(li);
    });

    printBtn.disabled = false;
  }

  function storageKey() {
    const user = window.BizScoreAuth?.currentUser();
    return `bizscoreHistory:${user?.email || "guest"}`;
  }

  function getHistory() {
    return JSON.parse(localStorage.getItem(storageKey()) || "[]");
  }

  function saveHistory(data, result) {
    const history = getHistory();
    history.unshift({
      businessName: data.businessName,
      sector: data.sector,
      score: result.score,
      category: result.category,
      date: new Date().toLocaleString()
    });
    localStorage.setItem(storageKey(), JSON.stringify(history.slice(0, 8)));
    renderHistory();
  }

  function renderHistory() {
    const history = getHistory();
    savedCount.textContent = history.length;

    if (!history.length) {
      historyList.innerHTML = '<p class="muted">No saved checks yet.</p>';
      return;
    }

    historyList.innerHTML = history.map(item => `
      <div class="history-item">
        <div>
          <strong>${escapeHtml(item.businessName)}</strong>
          <small>${escapeHtml(item.sector)} • ${escapeHtml(item.date)}</small>
        </div>
        <div class="history-score">${item.score}/100</div>
      </div>
    `).join("");
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    const data = {
      businessName: document.getElementById("businessName").value.trim(),
      sector: document.getElementById("sector").value,
      sales: numberValue("sales"),
      expenses: numberValue("expenses"),
      savings: numberValue("savings"),
      existingDebt: numberValue("existingDebt"),
      loanAmount: numberValue("loanAmount"),
      months: numberValue("months")
    };

    if (data.sales <= 0) {
      alert("Monthly sales must be greater than zero.");
      return;
    }

    const result = calculateScore(data);
    showResult(result);
    saveHistory(data, result);
  });

  demoBtn.addEventListener("click", () => {
    document.getElementById("businessName").value = "Aline Fashion Shop";
    document.getElementById("sector").value = "Retail and trade";
    document.getElementById("sales").value = 1500000;
    document.getElementById("expenses").value = 950000;
    document.getElementById("savings").value = 150000;
    document.getElementById("existingDebt").value = 100000;
    document.getElementById("loanAmount").value = 3000000;
    document.getElementById("months").value = 18;
  });

  printBtn.addEventListener("click", () => window.print());

  clearHistoryBtn.addEventListener("click", () => {
    localStorage.removeItem(storageKey());
    renderHistory();
  });

  renderHistory();
  applyLanguage();
}
