import React, { useState, useEffect, useCallback } from 'react';
import './Calculator.css';

const Calculator = ({ onApply, onClose }) => {
    const [expression, setExpression] = useState('');
    const [result, setResult] = useState('');
    const [position, setPosition] = useState({ top: 20, left: window.innerWidth - 300 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

    const handleKeyPress = useCallback((key) => {
        if (key === 'C' || key === 'Escape') {
            setExpression('');
            setResult('');
            if (key === 'Escape') onClose();
        } else if (key === '=') {
            calculateResult();
        } else if (key === '⌫' || key === 'Backspace') {
            setExpression(prev => prev.slice(0, -1));
        } else if (key === '+/-') {
            if (expression) {
                if (expression.startsWith('-')) {
                    setExpression(expression.slice(1));
                } else {
                    setExpression('-' + expression);
                }
            }
        } else {
            setExpression(prev => prev + key);
        }
    }, [expression, onClose]);

    const calculateResult = useCallback(() => {
        try {
            const sanitizedExpression = expression
                .replace(/×/g, '*')
                .replace(/÷/g, '/')
                .replace(/%/g, '/100');

            // Basic evaluation
            // eslint-disable-next-line no-eval
            const evalResult = eval(sanitizedExpression);
            if (evalResult !== undefined && !isNaN(evalResult)) {
                setResult(evalResult.toString());
            }
        } catch (error) {
            setResult('Error');
        }
    }, [expression]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            // IGNORE if user is typing in an input, textarea, or select field
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
                return;
            }

            const key = e.key;
            if (/[0-9]/.test(key)) handleKeyPress(key);
            else if (key === '+') handleKeyPress('+');
            else if (key === '-') handleKeyPress('-');
            else if (key === '*') handleKeyPress('×');
            else if (key === '/') {
                e.preventDefault();
                handleKeyPress('÷');
            }
            else if (key === '.') handleKeyPress('.');
            else if (key === '%') handleKeyPress('%');
            else if (key === '(' || key === ')') handleKeyPress(key);
            else if (key === 'Enter') handleKeyPress('=');
            else if (key === 'Backspace') handleKeyPress('Backspace');
            else if (key === 'Escape') handleKeyPress('Escape');
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyPress]);

    // Dragging logic
    const onMouseDown = (e) => {
        setIsDragging(true);
        setDragOffset({
            x: e.clientX - position.left,
            y: e.clientY - position.top
        });
    };

    useEffect(() => {
        const onMouseMove = (e) => {
            if (!isDragging) return;
            setPosition({
                top: e.clientY - dragOffset.y,
                left: e.clientX - dragOffset.x
            });
        };

        const onMouseUp = () => {
            setIsDragging(false);
        };

        if (isDragging) {
            window.addEventListener('mousemove', onMouseMove);
            window.addEventListener('mouseup', onMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };
    }, [isDragging, dragOffset]);

    const applyResult = () => {
        if (result && result !== 'Error') {
            onApply(result);
        } else if (expression && !result) {
            try {
                const sanitizedExpression = expression
                    .replace(/×/g, '*')
                    .replace(/÷/g, '/')
                    .replace(/%/g, '/100');
                // eslint-disable-next-line no-eval
                const evalResult = eval(sanitizedExpression);
                if (evalResult !== undefined && !isNaN(evalResult)) {
                    onApply(evalResult.toString());
                }
            } catch (error) { }
        }
    };

    const buttons = [
        ['C', '+/-', '%', '÷'],
        ['7', '8', '9', '×'],
        ['4', '5', '6', '-'],
        ['1', '2', '3', '+'],
        ['0', '(', '.', '=']
    ];

    return (
        <div className="calculator-modal">
            <div
                className="calculator-card"
                style={{ top: position.top, left: position.left }}
            >
                <div className="drag-handle" onMouseDown={onMouseDown}></div>
                <div className="calculator-display">
                    <div className="expression">{expression || '0'}</div>
                    <div className="result">{result}</div>
                    <div className="calc-header">
                        <span className="history-label">HISTORY</span>
                        <button className="backspace-btn" onClick={() => handleKeyPress('⌫')}>
                            <svg viewBox="0 0 24 24" width="16" height="16">
                                <path fill="currentColor" d="M22,3H7C6.31,3 5.77,3.35 5.41,3.88L0,12L5.41,20.11C5.77,20.64 6.31,21 7,21H22A2,2 0 0,0 24,19V5A2,2 0 0,0 22,3M19,15.59L17.59,17L14,13.41L10.41,17L9,15.59L12.59,12L9,8.41L10.41,7L14,10.59L17.59,7L19,8.41L15.41,12L19,15.59Z" />
                            </svg>
                        </button>
                    </div>
                </div>
                <div className="calculator-grid">
                    {buttons.flat().map((btn) => {
                        let className = "calc-btn";
                        if (['C', '+/-', '%', '÷', '×', '-', '+', '='].includes(btn)) {
                            className += " operator-btn";
                        } else {
                            className += " number-btn";
                        }
                        return (
                            <button
                                key={btn}
                                className={className}
                                onClick={() => handleKeyPress(btn)}
                            >
                                {btn === '(' ? '()' : btn}
                            </button>
                        );
                    })}
                </div>
                <div className="calculator-actions">
                    <button className="calc-cancel" onClick={onClose}>Cancel</button>
                    <button className="calc-apply" onClick={applyResult}>Apply</button>
                </div>
            </div>
        </div>
    );
};

export default Calculator;
