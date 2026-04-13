/**
 * Matrix Chain Multiplication Calculator
 * Dynamic Programming Solution
 */

/**
 * Main algorithm: Matrix Chain Multiplication
 * @param {Array<number>} p - Dimension array where matrix i has size p[i-1] x p[i]
 * @returns {Object} - Contains minimum cost, cost matrix, split matrix, and steps
 */
function matrixChainMultiplication(p) {
    const n = p.length - 1; // Number of matrices
    
    // Initialize cost matrix and split matrix
    const m = Array(n + 1).fill(null).map(() => Array(n + 1).fill(0));
    const s = Array(n + 1).fill(null).map(() => Array(n + 1).fill(0));
    
    const steps = [];
    
    // l is the chain length
    for (let l = 2; l <= n; l++) {
        for (let i = 1; i <= n - l + 1; i++) {
            const j = i + l - 1;
            m[i][j] = Infinity;
            
            for (let k = i; k < j; k++) {
                const cost = m[i][k] + m[k + 1][j] + p[i - 1] * p[k] * p[j];
                
                if (cost < m[i][j]) {
                    m[i][j] = cost;
                    s[i][j] = k;
                }
            }
            
            // Record step
            steps.push({
                length: l,
                i: i,
                j: j,
                cost: m[i][j],
                split: s[i][j]
            });
        }
    }
    
    return {
        minCost: m[1][n],
        costMatrix: m,
        splitMatrix: s,
        steps: steps,
        numMatrices: n,
        dimensions: p
    };
}

/**
 * Reconstruct the parenthesization from the split matrix
 * @param {Array<Array<number>>} s - Split matrix
 * @param {number} i - Start index
 * @param {number} j - End index
 * @returns {string} - Parenthesized expression
 */
function getParenthesization(s, i, j) {
    if (i === j) {
        return `A${i}`;
    }
    
    const k = s[i][j];
    const left = getParenthesization(s, i, k);
    const right = getParenthesization(s, k + 1, j);
    
    return `(${left} × ${right})`;
}

/**
 * Format a number with commas
 * @param {number} num - Number to format
 * @returns {string} - Formatted number
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Validate input
 * @param {string} input - Input string
 * @returns {Object} - {valid: boolean, error: string, dimensions: Array}
 */
function validateInput(input) {
    if (!input.trim()) {
        return { valid: false, error: 'Please enter dimensions' };
    }
    
    try {
        const dimensions = input.split(',').map(x => {
            const num = parseInt(x.trim());
            if (isNaN(num) || num <= 0) throw new Error();
            return num;
        });
        
        if (dimensions.length < 2) {
            return { valid: false, error: 'Please enter at least 2 dimensions for 1 matrix' };
        }
        
        if (dimensions.length > 11) {
            return { valid: false, error: 'Maximum 10 matrices supported (11 dimensions)' };
        }
        
        return { valid: true, dimensions };
    } catch {
        return { valid: false, error: 'Please enter valid positive integers separated by commas' };
    }
}

/**
 * Create HTML table for matrix display
 * @param {Array<Array<number>>} matrix - Matrix to display
 * @param {boolean} showDiagonal - Highlight diagonal
 * @returns {string} - HTML table string
 */
function createMatrixTable(matrix, showDiagonal = false) {
    let html = '<table class="matrix-table"><tbody>';
    
    for (let i = 1; i < matrix.length; i++) {
        html += '<tr>';
        for (let j = 1; j < matrix[i].length; j++) {
            const value = matrix[i][j];
            const isDiagonal = i === j ? 'diagonal' : '';
            const displayValue = typeof value === 'number' && isFinite(value) 
                ? formatNumber(Math.floor(value))
                : '∞';
            html += `<td class="${isDiagonal}">${displayValue}</td>`;
        }
        html += '</tr>';
    }
    
    html += '</tbody></table>';
    return html;
}

/**
 * Main calculate function
 */
function calculateMCM() {
    const input = document.getElementById('dimensions').value;
    const validation = validateInput(input);
    const errorEl = document.getElementById('error');
    
    if (!validation.valid) {
        errorEl.textContent = validation.error;
        errorEl.classList.add('show');
        document.getElementById('results').classList.add('hidden');
        return;
    }
    
    errorEl.classList.remove('show');
    const dimensions = validation.dimensions;
    
    try {
        // Calculate MCM
        const result = matrixChainMultiplication(dimensions);
        
        // Display results
        displayResults(result);
        document.getElementById('results').classList.remove('hidden');
        
        // Scroll to results
        setTimeout(() => {
            document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
        }, 100);
    } catch (error) {
        errorEl.textContent = 'An error occurred during calculation. Please check your input.';
        errorEl.classList.add('show');
        document.getElementById('results').classList.add('hidden');
    }
}

/**
 * Display results on page
 * @param {Object} result - Result object from matrixChainMultiplication
 */
function displayResults(result) {
    // Display minimum cost
    document.getElementById('minCost').textContent = formatNumber(result.minCost);
    document.getElementById('numMatrices').textContent = result.numMatrices;
    
    // Display parenthesization
    const parenthesization = getParenthesization(result.splitMatrix, 1, result.numMatrices);
    document.getElementById('parenthesization').textContent = parenthesization;
    
    // Display cost matrix
    document.getElementById('costMatrix').innerHTML = createMatrixTable(result.costMatrix, true);
    
    // Display split matrix
    document.getElementById('splitMatrix').innerHTML = createMatrixTable(result.splitMatrix);
    
    // Display step-by-step computation
    displayStepByStep(result.steps, result.numMatrices);
}

/**
 * Display step-by-step computation
 * @param {Array<Object>} steps - Steps array
 * @param {number} numMatrices - Number of matrices
 */
function displayStepByStep(steps, numMatrices) {
    const container = document.getElementById('stepByStep');
    container.innerHTML = '';
    
    // Group by length
    const grouped = {};
    steps.forEach(step => {
        if (!grouped[step.length]) grouped[step.length] = [];
        grouped[step.length].push(step);
    });
    
    // Create step elements
    for (let length = 2; length <= numMatrices; length++) {
        if (grouped[length]) {
            const lengthGroup = grouped[length];
            
            const lengthTitle = document.createElement('div');
            lengthTitle.style.marginTop = '20px';
            lengthTitle.style.marginBottom = '10px';
            lengthTitle.style.fontWeight = '600';
            lengthTitle.style.color = 'var(--primary-color)';
            lengthTitle.textContent = `Chain Length: ${length} matrices`;
            container.appendChild(lengthTitle);
            
            lengthGroup.forEach(step => {
                const stepEl = document.createElement('div');
                stepEl.className = 'step-item';
                
                const range = `A${step.i} to A${step.j}`;
                const info = `Split at k=${step.split}: m[${step.i}][${step.j}] = ${formatNumber(step.cost)}`;
                
                stepEl.innerHTML = `
                    <div class="step-item-title">${range}</div>
                    <div>${info}</div>
                `;
                container.appendChild(stepEl);
            });
        }
    }
}

/**
 * Use example dimensions
 * @param {string} dims - Dimension string
 */
function useExample(dims) {
    document.getElementById('dimensions').value = dims;
    calculateMCM();
}

/**
 * Handle Enter key in input
 */
document.addEventListener('DOMContentLoaded', function() {
    const dimensionsInput = document.getElementById('dimensions');
    
    dimensionsInput.addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            calculateMCM();
        }
    });
    
    // Clear error on input
    dimensionsInput.addEventListener('input', function() {
        const errorEl = document.getElementById('error');
        errorEl.classList.remove('show');
    });
});

/**
 * Export results as JSON (future feature)
 */
function exportResults() {
    const input = document.getElementById('dimensions').value;
    const validation = validateInput(input);
    
    if (validation.valid) {
        const result = matrixChainMultiplication(validation.dimensions);
        const data = {
            dimensions: validation.dimensions,
            minCost: result.minCost,
            numMatrices: result.numMatrices,
            parenthesization: getParenthesization(result.splitMatrix, 1, result.numMatrices),
            timestamp: new Date().toISOString()
        };
        
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'mcm-result.json';
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Console API for advanced users
window.MCM = {
    calculate: matrixChainMultiplication,
    validate: validateInput,
    getParenthesization: getParenthesization,
    formatNumber: formatNumber,
    version: '1.0.0'
};

console.log('Matrix Chain Multiplication Calculator loaded. Use window.MCM for API access.');
