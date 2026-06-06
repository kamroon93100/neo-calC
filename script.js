/*
 * Neobrutalist Calculator - Application Logic
 * Features: Math Engine, Unit Converter, Currency Swapper, Audio Engine
 */

class CalculatorApp {
    constructor() {
        this.expression = '';
        this.history = JSON.parse(localStorage.getItem('calc_history')) || [];
        this.isAudioEnabled = true;
        this.isDarkMode = true;
        
        this.initAudio();
        this.bindEvents();
    }

    initAudio() {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    playBeep() {
        if (!this.isAudioEnabled) return;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.type = 'square';
        osc.frequency.setValueAtTime(440, this.audioCtx.currentTime);
        gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.00001, this.audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.1);
    }

    handleInput(val) {
        this.playBeep();
        if (val === 'RESULT') {
            this.calculate();
        } else if (val === 'DEL') {
            this.expression = this.expression.slice(0, -1);
        } else if (val === 'C') {
            this.expression = '';
        } else {
            this.expression += val;
        }
        this.updateDisplay();
    }

    async calculate() {
        try {
            const response = await fetch('http://127.0.0.1:5000/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ expression: this.expression })
            });
            const data = await response.json();
            if (data.status === 'success') {
                this.addHistory(this.expression, data.result);
                this.expression = String(data.result);
            } else {
                this.expression = 'Error';
            }
        } catch (e) {
            this.expression = 'Server Error';
        }
        this.updateDisplay();
    }

    updateDisplay() {
        const display = document.getElementById('calc-val');
        if (display) display.innerText = this.expression || '0';
    }

    // Navigation and Overlays
    toggleOverlay(id) {
        const overlay = document.getElementById(id);
        if (overlay) {
            overlay.classList.toggle('hidden');
        }
    }

    // Unit Converter Logic
    convertUnits() {
        const val = parseFloat(document.getElementById('unit-input').value);
        const from = document.getElementById('unit-from').value;
        // Simple conversion logic...
    }

    bindEvents() {
        document.querySelectorAll('.calc-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleInput(btn.dataset.val));
        });
    }
}

// Initialize the app when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new CalculatorApp();
});
