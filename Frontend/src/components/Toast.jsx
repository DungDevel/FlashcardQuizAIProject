import React from 'react';
import { CheckCircle,Warning } from 'phosphor-react';
const Toast = ({type, message})=>{
    if(!message) return null ;

    return (
        <div className='toast-container'>
            <div className={`popup-message ${type==='success'?'popup-success':'popup-error'}`}>
                <div className='popup-icon'>
                    {type==='success'?<CheckCircle size={24}/>:<Warning size={24}/>}
                </div>
                <span>{message}</span>
            </div>
        </div>    
    )
} 

export default Toast;

