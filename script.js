(function () {
    "use strict";

    const billInput = document.getElementById("bill");
    const peopleInput = document.getElementById("people");
    const customTipInput = document.getElementById("customTip");
    const tipButtons = document.querySelectorAll(".tip-btn");
    const customWrap = document.querySelector(".custom-wrap");
    const tipAmountEl = document.getElementById("tipAmount");
    const totalAmountEl = document.getElementById("totalAmount");
    const perPersonEl = document.getElementById("perPerson");
    const perPersonSubtitle = document.getElementById("perPersonSubtitle");
    const resetBtn = document.getElementById("reset");
    const incBtn = document.getElementById("incPeople");
    const decBtn = document.getElementById("decPeople");

    const currency = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    });

    const state = {
        tipPercent: 20,
        useCustom: false,
    };

    const DEFAULT_PEOPLE = 1;

    function parseBill() {
        const v = parseFloat(billInput.value);
        if (!isFinite(v) || v < 0) return 0;
        return v;
    }

    function parsePeople() {
        const raw = peopleInput.value.trim();
        if (raw === "") return NaN;
        const v = parseInt(raw, 10);
        if (!isFinite(v) || v < 1) return NaN;
        return v;
    }

    function getTipPercent() {
        if (state.useCustom) {
            const v = parseFloat(customTipInput.value);
            if (!isFinite(v) || v < 0) return 0;
            return v;
        }
        return state.tipPercent;
    }

    function format(value) {
        return currency.format(value);
    }

    function setActiveTipButton(activeBtn) {
        tipButtons.forEach((btn) => {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        });
        customWrap.classList.remove("active");

        if (activeBtn === customWrap) {
            customWrap.classList.add("active");
        } else if (activeBtn) {
            activeBtn.classList.add("active");
            activeBtn.setAttribute("aria-pressed", "true");
        }
    }

    function recalculate() {
        const bill = parseBill();
        const people = parsePeople();
        const tipPercent = getTipPercent();

        const tipAmount = bill * (tipPercent / 100);
        const total = bill + tipAmount;

        tipAmountEl.textContent = format(tipAmount);
        totalAmountEl.textContent = format(total);

        if (isNaN(people)) {
            perPersonEl.classList.add("error");
            perPersonEl.textContent = "—";
            perPersonSubtitle.textContent = "enter # of people";
        } else {
            perPersonEl.classList.remove("error");
            const perPerson = total / people;
            perPersonEl.textContent = format(perPerson);
            perPersonSubtitle.textContent =
                people === 1 ? "split 1 way" : `split ${people} ways`;
        }
    }

    // Wire up tip preset buttons
    tipButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const value = btn.dataset.tip;
            state.tipPercent = parseFloat(value);
            state.useCustom = false;
            customTipInput.value = "";
            setActiveTipButton(btn);
            recalculate();
        });
    });

    // Custom tip input
    customTipInput.addEventListener("input", () => {
        state.useCustom = true;
        setActiveTipButton(customWrap);
        recalculate();
    });

    customTipInput.addEventListener("focus", () => {
        state.useCustom = true;
        setActiveTipButton(customWrap);
        recalculate();
    });

    // Bill input
    billInput.addEventListener("input", recalculate);

    // People input — sanitize as integer >= 1
    function sanitizePeople() {
        const v = parsePeople();
        if (isNaN(v)) {
            // leave field empty while typing
            return;
        }
        // ensure display stays clean
        peopleInput.value = String(v);
    }

    peopleInput.addEventListener("input", () => {
        sanitizePeople();
        recalculate();
    });

    peopleInput.addEventListener("blur", () => {
        const v = parsePeople();
        if (isNaN(v)) {
            peopleInput.value = "";
        } else {
            peopleInput.value = String(v);
        }
        recalculate();
    });

    // Stepper buttons
    incBtn.addEventListener("click", () => {
        const v = parsePeople();
        const next = isNaN(v) ? 1 : v + 1;
        peopleInput.value = String(next);
        recalculate();
    });

    decBtn.addEventListener("click", () => {
        const v = parsePeople();
        const next = isNaN(v) ? DEFAULT_PEOPLE : Math.max(1, v - 1);
        peopleInput.value = String(next);
        recalculate();
    });

    // Reset button
    resetBtn.addEventListener("click", () => {
        billInput.value = "";
        peopleInput.value = String(DEFAULT_PEOPLE);
        customTipInput.value = "";
        state.tipPercent = 20;
        state.useCustom = false;
        const defaultBtn = document.querySelector('.tip-btn[data-tip="20"]');
        setActiveTipButton(defaultBtn);
        recalculate();
        billInput.focus();
    });

    // Initial calculation
    recalculate();
})();