import React from 'react'
import clsx from 'clsx'


export default function QuestionCard({ q, selectedId, locked, showCorrection, onSelect }){
    // Safety checks
    if (!q || !q.question || !Array.isArray(q.options) || q.options.length === 0) {
        return (
            <div className="card text-center">
                <div className="text-6xl mb-4">❓</div>
                <div className="text-lg font-semibold text-gray-600">Invalid Question</div>
                <div className="text-gray-500 mt-2">This question could not be displayed properly.</div>
            </div>
        );
    }

    return (
        <div className="card" role="group" aria-labelledby={`q-${q.id}`}>
            <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    Q
                </div>
                <div id={`q-${q.id}`} className="text-xl font-bold leading-relaxed text-gray-800">
                    {q.question}
                </div>
            </div>
            <div className="space-y-3">
                {q.options.map((opt, index) => {
                    if (!opt || !opt.id || !opt.text) {
                        return null; // Skip invalid options
                    }
                    const isSelected = selectedId === opt.id
                    const isCorrect = showCorrection && opt.id === q.correctId
                    const isWrongSel = showCorrection && isSelected && opt.id !== q.correctId
                    return (
                        <button
                            key={opt.id}
                            className={clsx('option', {
                            'option-selected': isSelected && !showCorrection,
                            'option-correct': isCorrect,
                            'option-wrong': isWrongSel,
                            })}
                            onClick={() => onSelect(opt.id)}
                            disabled={locked}
                            aria-pressed={isSelected}
                            aria-label={`Option ${String.fromCharCode(65 + index)}: ${opt.text}`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                                    isSelected && !showCorrection 
                                        ? 'bg-indigo-500 text-white' 
                                        : isCorrect 
                                            ? 'bg-green-500 text-white'
                                            : isWrongSel
                                                ? 'bg-red-500 text-white'
                                                : 'bg-gray-200 text-gray-600'
                                }`}>
                                    {String.fromCharCode(65 + index)}
                                </div>
                                <span className="flex-1 text-left">{opt.text}</span>
                                {isCorrect && (
                                    <div className="text-green-500 text-xl">✓</div>
                                )}
                                {isWrongSel && (
                                    <div className="text-red-500 text-xl">✗</div>
                                )}
                            </div>
                        </button>
                    )
                })}
            </div>
        </div>
    )
}