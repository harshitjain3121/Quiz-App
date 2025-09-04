import React from 'react'
import clsx from 'clsx'


export default function Button({ as:Tag='button', className, disabled, ...props }){
    const Cmp = Tag
    return (
        <Cmp
            className={clsx('btn', disabled ? 'btn-disabled' : 'btn-primary', className)}
            disabled={disabled}
            {...props}
        />
    )
}