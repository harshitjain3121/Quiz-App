import React from 'react'


export default function ProgressBar({ value, max }){
    const pct = Math.round(((value) / max) * 100)
    return (
        <div aria-label="Progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} role="progressbar" className="flex-1">
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">Progress</span>
                <span className="text-sm font-bold text-indigo-600">{pct}%</span>
            </div>
            <div className="progress-bar">
                <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-2 text-sm text-gray-600 font-medium">
                Question {value} of {max}
            </div>
        </div>
    )
}