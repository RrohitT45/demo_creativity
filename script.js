const OPERATORS = new Set(["+", "-", "*", "/"]);

let justCalculated = false;

/**
 * Evaluate a basic arithmetic expression (+, -, *, /) safely without eval.
 * @param {string} expression
 * @returns {number}
 */
function evaluateExpression(expression) {
    const cleaned = expression.replace(/\s+/g, "");
    if (!cleaned) {
        throw new Error("Empty expression");
    }

    const tokens = [];
    let i = 0;
    while (i < cleaned.length) {
        const ch = cleaned[i];
        const prevToken = tokens[tokens.length - 1];
        const isUnaryMinus =
            ch === "-" &&
            (tokens.length === 0 || OPERATORS.has(prevToken));

        if ((ch >= "0" && ch <= "9") || ch === "." || isUnaryMinus) {
            let numStr = ch;
            i += 1;
            while (
                i < cleaned.length &&
                ((cleaned[i] >= "0" && cleaned[i] <= "9") || cleaned[i] === ".")
            ) {
                numStr += cleaned[i];
                i += 1;
            }
            if (numStr === "-" || numStr === "." || numStr === "-.") {
                throw new Error("Invalid number");
            }
            const parsed = Number(numStr);
            if (!Number.isFinite(parsed)) {
                throw new Error("Invalid number");
            }
            tokens.push(parsed);
        } else if (OPERATORS.has(ch)) {
            tokens.push(ch);
            i += 1;
        } else {
            throw new Error(`Unexpected character: ${ch}`);
        }
    }

    if (tokens.length === 0 || typeof tokens[tokens.length - 1] !== "number") {
        throw new Error("Incomplete expression");
    }

    // First pass: * and /
    const highPrecedence = [tokens[0]];
    for (let idx = 1; idx < tokens.length; idx += 2) {
        const op = tokens[idx];
        const right = tokens[idx + 1];
        if (op === "*" || op === "/") {
            const left = highPrecedence.pop();
            if (op === "/" && right === 0) {
                throw new Error("Division by zero");
            }
            highPrecedence.push(op === "*" ? left * right : left / right);
        } else {
            highPrecedence.push(op, right);
        }
    }

    // Second pass: + and -
    let result = highPrecedence[0];
    for (let idx = 1; idx < highPrecedence.length; idx += 2) {
        const op = highPrecedence[idx];
        const right = highPrecedence[idx + 1];
        result = op === "+" ? result + right : result - right;
    }

    if (!Number.isFinite(result)) {
        throw new Error("Math error");
    }

    return Number(result.toPrecision(12));
}

function getDisplay() {
    return typeof document !== "undefined"
        ? document.getElementById("display")
        : null;
}

function appendValue(value) {
    const display = getDisplay();
    if (!display) return;

    if (display.value === "Error") {
        display.value = "";
        justCalculated = false;
    }

    const isOperator = OPERATORS.has(value);

    if (justCalculated) {
        if (!isOperator) {
            display.value = "";
        }
        justCalculated = false;
    }

    const current = display.value;
    const lastChar = current.slice(-1);

    if (isOperator) {
        if (current === "") {
            if (value === "-") {
                display.value = "-";
            }
            return;
        }
        if (OPERATORS.has(lastChar)) {
            if (current.length === 1 && lastChar === "-") {
                return;
            }
            display.value = current.slice(0, -1) + value;
            return;
        }
    }

    if (value === ".") {
        const parts = current.split(/[+\-*/]/);
        const currentNumber = parts[parts.length - 1];
        if (currentNumber.includes(".")) {
            return;
        }
        if (currentNumber === "") {
            display.value += "0.";
            return;
        }
    }

    display.value += value;
}

function clearDisplay() {
    const display = getDisplay();
    if (!display) return;
    display.value = "";
    justCalculated = false;
}

function deleteLast() {
    const display = getDisplay();
    if (!display) return;
    if (display.value === "Error") {
        display.value = "";
        justCalculated = false;
        return;
    }
    display.value = display.value.slice(0, -1);
    justCalculated = false;
}

function calculate() {
    const display = getDisplay();
    if (!display || display.value.trim() === "") return;

    try {
        const result = evaluateExpression(display.value);
        display.value = String(result);
        justCalculated = true;
    } catch {
        display.value = "Error";
        justCalculated = false;
    }
}

if (typeof document !== "undefined") {
    const buttonsContainer = document.querySelector(".buttons");
    if (buttonsContainer) {
        buttonsContainer.addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;

            const action = button.dataset.action;
            const value = button.dataset.value;

            if (action === "clear") {
                clearDisplay();
            } else if (action === "delete") {
                deleteLast();
            } else if (action === "calculate") {
                calculate();
            } else if (value !== undefined) {
                appendValue(value);
            }
        });
    }

    document.addEventListener("keydown", (event) => {
        const { key } = event;

        if ((key >= "0" && key <= "9") || key === "." || OPERATORS.has(key)) {
            event.preventDefault();
            appendValue(key);
        } else if (key === "Enter" || key === "=") {
            event.preventDefault();
            calculate();
        } else if (key === "Backspace") {
            event.preventDefault();
            deleteLast();
        } else if (key === "Escape" || key.toLowerCase() === "c") {
            event.preventDefault();
            clearDisplay();
        }
    });
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { evaluateExpression };
}
