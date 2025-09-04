import React, { useEffect, useState } from 'react'


export default function Timer({ seconds=30, onExpire, keyRef }){
    const [time, setTime] = useState(seconds)

    useEffect(()=>{ setTime(seconds) }, [keyRef, seconds])

    useEffect(()=>{
        if (time <= 0){ onExpire?.(); return }
        const id = setTimeout(() => setTime(t => t - 1), 1000)
        return () => clearTimeout(id)
    }, [time, onExpire])

    const pct = Math.round((time/seconds)*100)
    
    // Determine timer state based on remaining time
    const getTimerState = () => {
        if (time <= 5) return 'danger'
        if (time <= 10) return 'warning'
        return 'normal'
    }
    
    const timerState = getTimerState()
    const stateClass = timerState === 'warning' ? 'warning' : timerState === 'danger' ? 'danger' : ''

    return (
        <div aria-live="polite">
            <div className="timer-bar" title={`${time}s left`}>
                <div 
                    className={`timer-fill ${stateClass}`} 
                    style={{ width: `${pct}%` }} 
                />
            </div>
            <div className={`mt-2 text-xs ${timerState === 'danger' ? 'text-red-500 font-semibold' : timerState === 'warning' ? 'text-yellow-600 font-medium' : 'text-gray'}`}>
                {time}s remaining
            </div>
        </div>
    )
}