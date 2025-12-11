
        // Calculator state
        const calculator = {
            currentValue: '0',
            previousValue: null,
            operation: null,
            waitingForNewValue: false,
            memory: 0,
            history: [],
            mode: 'basic'
        };

        // DOM elements
        const resultDisplay = document.getElementById('result-display');
        const calculationDisplay = document.getElementById('calculation-display');
        const memoryDisplay = document.getElementById('memory-display');
        const historyPanel = document.getElementById('history-panel');
        const historyList = document.getElementById('history-list');
        const keypad = document.getElementById('keypad');
        const modeButtons = document.querySelectorAll('.mode-btn');
        const historyToggle = document.getElementById('history-toggle');
        const clearHistoryBtn = document.getElementById('clear-history');
        const closeHistoryBtn = document.getElementById('close-history');
        const scientificButtons = document.querySelectorAll('.scientific-btn');

        // Initialize calculator
        function initCalculator() {
            updateDisplay();
            updateMemoryDisplay();
            
            // Add event listeners to mode buttons
            modeButtons.forEach(button => {
                button.addEventListener('click', function() {
                    const mode = this.dataset.mode;
                    
                    if (mode) {
                        // Switch between basic and scientific mode
                        switchMode(mode);
                    } else {
                        // Toggle history panel
                        toggleHistoryPanel();
                    }
                });
            });
            
            // Add event listeners to calculator buttons
            document.querySelectorAll('.calculator-btn').forEach(button => {
                button.addEventListener('click', function(e) {
                    // Add press animation
                    this.classList.add('button-pressed');
                    setTimeout(() => {
                        this.classList.remove('button-pressed');
                    }, 200);
                    
                    handleButtonClick(e);
                });
            });
            
            // Add event listeners to history buttons
            clearHistoryBtn.addEventListener('click', clearHistory);
            closeHistoryBtn.addEventListener('click', () => {
                historyPanel.classList.remove('show-history');
                historyToggle.classList.remove('active');
            });
            
            // Add keyboard support
            document.addEventListener('keydown', handleKeyboardInput);
            
            // Handle window resize for scientific mode adjustments
            window.addEventListener('resize', handleResize);
        }

        // Handle window resize
        function handleResize() {
            if (calculator.mode === 'scientific' && window.innerWidth < 480) {
                // Adjust scientific mode for very small screens
                document.querySelector('.calculator-wrapper').classList.add('scientific-mode');
            }
        }

        // Switch between basic and scientific mode
        function switchMode(mode) {
            calculator.mode = mode;
            
            // Update active mode button
            modeButtons.forEach(button => {
                if (button.dataset.mode === mode) {
                    button.classList.add('active');
                } else if (button.dataset.mode) {
                    button.classList.remove('active');
                }
            });
            
            // Update history toggle state
            if (mode === 'scientific') {
                historyToggle.classList.remove('active');
            }
            
            // Switch UI mode
            if (mode === 'scientific') {
                document.querySelector('.calculator-wrapper').classList.add('scientific-mode');
                historyPanel.classList.remove('show-history');
            } else {
                document.querySelector('.calculator-wrapper').classList.remove('scientific-mode');
            }
        }

        // Toggle history panel visibility
        function toggleHistoryPanel() {
            historyPanel.classList.toggle('show-history');
            historyToggle.classList.toggle('active');
            
            // Switch to basic mode if showing history
            if (historyPanel.classList.contains('show-history')) {
                switchMode('basic');
            }
        }

        // Handle button clicks
        function handleButtonClick(e) {
            const button = e.currentTarget;
            const action = button.dataset.action;
            const number = button.dataset.number;
            
            if (number !== undefined) {
                inputNumber(number);
            } else if (action) {
                handleAction(action);
            }
            
            updateDisplay();
        }

        // Handle keyboard input
        function handleKeyboardInput(e) {
            const key = e.key;
            
            // Prevent default behavior for calculator keys
            if ('0123456789.+-*/=EnterEscapeBackspace%'.includes(key)) {
                e.preventDefault();
            }
            
            // Find and animate the corresponding button
            let buttonToPress = null;
            
            // Number keys
            if ('0123456789'.includes(key)) {
                buttonToPress = document.querySelector(`.calculator-btn[data-number="${key}"]`);
                inputNumber(key);
            }
            
            // Decimal point
            else if (key === '.') {
                buttonToPress = document.querySelector('.calculator-btn[data-action="."]');
                inputDecimal();
            }
            
            // Operations
            else if (key === '+') {
                buttonToPress = document.querySelector('.calculator-btn[data-action="+"]');
                handleOperation('+');
            } else if (key === '-') {
                buttonToPress = document.querySelector('.calculator-btn[data-action="-"]');
                handleOperation('-');
            } else if (key === '*') {
                buttonToPress = document.querySelector('.calculator-btn[data-action="*"]');
                handleOperation('*');
            } else if (key === '/') {
                buttonToPress = document.querySelector('.calculator-btn[data-action="/"]');
                handleOperation('/');
            }
            
            // Equals or Enter
            else if (key === '=' || key === 'Enter') {
                buttonToPress = document.querySelector('.calculator-btn[data-action="="]');
                calculateResult();
            }
            
            // Clear (Escape)
            else if (key === 'Escape') {
                buttonToPress = document.querySelector('.calculator-btn[data-action="clear"]');
                clearCalculator();
            }
            
            // Backspace
            else if (key === 'Backspace') {
                buttonToPress = document.querySelector('.calculator-btn[data-action="backspace"]');
                backspace();
            }
            
            // Percentage
            else if (key === '%') {
                buttonToPress = document.querySelector('.calculator-btn[data-action="percent"]');
                calculatePercent();
            }
            
            // Animate button if found
            if (buttonToPress) {
                buttonToPress.classList.add('button-pressed');
                setTimeout(() => {
                    buttonToPress.classList.remove('button-pressed');
                }, 200);
            }
            
            updateDisplay();
        }

        // Input a number
        function inputNumber(num) {
            if (calculator.waitingForNewValue) {
                calculator.currentValue = num;
                calculator.waitingForNewValue = false;
            } else {
                calculator.currentValue = calculator.currentValue === '0' ? num : calculator.currentValue + num;
            }
        }

        // Input a decimal point
        function inputDecimal() {
            if (calculator.waitingForNewValue) {
                calculator.currentValue = '0.';
                calculator.waitingForNewValue = false;
                return;
            }
            
            if (!calculator.currentValue.includes('.')) {
                calculator.currentValue += '.';
            }
        }

        // Handle calculator actions
        function handleAction(action) {
            switch(action) {
                case 'clear':
                    clearCalculator();
                    break;
                case 'clear-entry':
                    clearEntry();
                    break;
                case 'backspace':
                    backspace();
                    break;
                case '+':
                case '-':
                case '*':
                case '/':
                    handleOperation(action);
                    break;
                case '=':
                    calculateResult();
                    break;
                case '.':
                    inputDecimal();
                    break;
                case 'memory-clear':
                    memoryClear();
                    break;
                case 'memory-recall':
                    memoryRecall();
                    break;
                case 'memory-add':
                    memoryAdd();
                    break;
                case 'memory-subtract':
                    memorySubtract();
                    break;
                case 'sin':
                    scientificFunction('sin');
                    break;
                case 'cos':
                    scientificFunction('cos');
                    break;
                case 'tan':
                    scientificFunction('tan');
                    break;
                case 'log':
                    scientificFunction('log');
                    break;
                case 'ln':
                    scientificFunction('ln');
                    break;
                case 'sqrt':
                    scientificFunction('sqrt');
                    break;
                case 'power':
                    handleOperation('^');
                    break;
                case 'factorial':
                    scientificFunction('factorial');
                    break;
                case 'pi':
                    inputConstant(Math.PI);
                    break;
                case 'e':
                    inputConstant(Math.E);
                    break;
                case 'percent':
                    calculatePercent();
                    break;
                case 'inverse':
                    calculateInverse();
                    break;
            }
            
            updateMemoryDisplay();
        }

        // Handle mathematical operations
        function handleOperation(op) {
            const inputValue = parseFloat(calculator.currentValue);
            
            if (calculator.previousValue === null) {
                calculator.previousValue = inputValue;
            } else if (calculator.operation) {
                const result = performCalculation();
                calculator.previousValue = result;
                calculator.currentValue = String(result);
            }
            
            calculator.waitingForNewValue = true;
            calculator.operation = op;
        }

        // Perform calculation
        function performCalculation() {
            const prev = parseFloat(calculator.previousValue);
            const current = parseFloat(calculator.currentValue);
            
            if (isNaN(prev) || isNaN(current)) return 0;
            
            switch(calculator.operation) {
                case '+':
                    return prev + current;
                case '-':
                    return prev - current;
                case '*':
                    return prev * current;
                case '/':
                    return current !== 0 ? prev / current : 'Error';
                case '^':
                    return Math.pow(prev, current);
                default:
                    return current;
            }
        }

        // Calculate and display result
        function calculateResult() {
            if (calculator.operation === null || calculator.waitingForNewValue) return;
            
            const result = performCalculation();
            
            // Check for error
            if (result === 'Error') {
                calculator.currentValue = 'Error';
                calculator.previousValue = null;
                calculator.operation = null;
                calculator.waitingForNewValue = true;
                return;
            }
            
            // Add to history
            addToHistory(
                `${calculator.previousValue} ${getOperationSymbol(calculator.operation)} ${calculator.currentValue}`,
                result
            );
            
            calculator.currentValue = String(result);
            calculator.previousValue = null;
            calculator.operation = null;
            calculator.waitingForNewValue = true;
        }

        // Get symbol for operation
        function getOperationSymbol(op) {
            switch(op) {
                case '+': return '+';
                case '-': return '−';
                case '*': return '×';
                case '/': return '÷';
                case '^': return '^';
                default: return op;
            }
        }

        // Scientific functions
        function scientificFunction(func) {
            const value = parseFloat(calculator.currentValue);
            let result;
            
            switch(func) {
                case 'sin':
                    result = Math.sin(value * Math.PI / 180);
                    break;
                case 'cos':
                    result = Math.cos(value * Math.PI / 180);
                    break;
                case 'tan':
                    result = Math.tan(value * Math.PI / 180);
                    break;
                case 'log':
                    result = value > 0 ? Math.log10(value) : 'Error';
                    break;
                case 'ln':
                    result = value > 0 ? Math.log(value) : 'Error';
                    break;
                case 'sqrt':
                    result = value >= 0 ? Math.sqrt(value) : 'Error';
                    break;
                case 'factorial':
                    result = factorial(value);
                    break;
            }
            
            // Check for error
            if (result === 'Error') {
                calculator.currentValue = 'Error';
                calculator.waitingForNewValue = true;
                return;
            }
            
            // Add to history
            if (result !== undefined) {
                addToHistory(`${func}(${value})`, result);
                calculator.currentValue = String(result);
                calculator.waitingForNewValue = true;
            }
        }

        // Calculate factorial
        function factorial(n) {
            if (n < 0 || !Number.isInteger(n)) return 'Error';
            if (n === 0 || n === 1) return 1;
            
            let result = 1;
            for (let i = 2; i <= n; i++) {
                result *= i;
            }
            return result;
        }

        // Input a constant
        function inputConstant(constant) {
            calculator.currentValue = String(constant);
            calculator.waitingForNewValue = true;
        }

        // Calculate percentage
        function calculatePercent() {
            const value = parseFloat(calculator.currentValue);
            const result = value / 100;
            
            addToHistory(`${value}%`, result);
            calculator.currentValue = String(result);
            calculator.waitingForNewValue = true;
        }

        // Calculate inverse
        function calculateInverse() {
            const value = parseFloat(calculator.currentValue);
            if (value === 0) {
                calculator.currentValue = 'Error';
                calculator.waitingForNewValue = true;
                return;
            }
            
            const result = 1 / value;
            addToHistory(`1/(${value})`, result);
            calculator.currentValue = String(result);
            calculator.waitingForNewValue = true;
        }

        // Memory functions
        function memoryClear() {
            calculator.memory = 0;
        }

        function memoryRecall() {
            calculator.currentValue = String(calculator.memory);
            calculator.waitingForNewValue = true;
        }

        function memoryAdd() {
            const current = parseFloat(calculator.currentValue);
            calculator.memory += current;
        }

        function memorySubtract() {
            const current = parseFloat(calculator.currentValue);
            calculator.memory -= current;
        }

        // Update memory display
        function updateMemoryDisplay() {
            memoryDisplay.textContent = calculator.memory;
        }

        // Clear calculator
        function clearCalculator() {
            calculator.currentValue = '0';
            calculator.previousValue = null;
            calculator.operation = null;
            calculator.waitingForNewValue = false;
        }

        // Clear current entry
        function clearEntry() {
            calculator.currentValue = '0';
        }

        // Backspace function
        function backspace() {
            if (calculator.currentValue.length > 1 && calculator.currentValue !== 'Error') {
                calculator.currentValue = calculator.currentValue.slice(0, -1);
            } else {
                calculator.currentValue = '0';
            }
        }

        // Add calculation to history
        function addToHistory(calculation, result) {
            calculator.history.unshift({
                calculation,
                result
            });
            
            // Keep only last 10 items
            if (calculator.history.length > 10) {
                calculator.history.pop();
            }
            
            updateHistoryDisplay();
        }

        // Update history display
        function updateHistoryDisplay() {
            historyList.innerHTML = '';
            
            if (calculator.history.length === 0) {
                historyList.innerHTML = '<div class="history-empty">No calculations yet</div>';
                return;
            }
            
            calculator.history.forEach(item => {
                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                historyItem.innerHTML = `
                    <div class="history-calculation">${item.calculation}</div>
                    <div class="history-result">${item.result}</div>
                `;
                historyList.appendChild(historyItem);
            });
        }

        // Clear history
        function clearHistory() {
            calculator.history = [];
            updateHistoryDisplay();
        }

        // Update display
        function updateDisplay() {
            resultDisplay.textContent = calculator.currentValue;
            
            // Update calculation display
            if (calculator.operation && calculator.previousValue !== null) {
                calculationDisplay.textContent = 
                    `${calculator.previousValue} ${getOperationSymbol(calculator.operation)}`;
            } else {
                calculationDisplay.textContent = '';
            }
        }

        // Initialize calculator when page loads
        window.addEventListener('DOMContentLoaded', initCalculator);
 