import React from 'react';
import { Warning } from 'phosphor-react';

const FormField = ({
  label,
  name,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  disable,
  icon: Icon,
  children
}) => {  
  return (
    <div className="input_content">
      <label>{label}</label>
      <div className={`input_wrapper ${error ? "input_error_border" : ""}`}>
        {Icon && <Icon size={20} className="input_icon" />}
        
        <input
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          disabled={disable}
          autoComplete="off"
        />
        
        {children} 
      </div>
      {error && (
        <div className="infor_error">
          <Warning size={18} weight="fill" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default FormField;