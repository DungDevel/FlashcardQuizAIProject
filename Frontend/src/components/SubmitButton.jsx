import React from 'react';
import {Spinner} from 'phosphor-react';

const  SubmitButton =({isLoading,text,loadingText="Processing..."})=>{
    return (
        <button 
        type="submit"
        className='btn_login'
        disabled={isLoading}
        style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'8px'}}
        >
          {isLoading ? (
            <>
              <Spinner className='spinner-icon' size={20} />
              <div style={{ marginLeft: "8px" }}>{loadingText}</div>
            </>
          ) : (
            <span>{text}</span>
          )}

        </button>
    )
}

export default SubmitButton;