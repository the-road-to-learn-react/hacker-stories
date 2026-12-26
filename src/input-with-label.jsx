import { useEffect, useRef } from 'react';

function InputWithLabel({
  id,
  value,
  type = 'text',
  onInputChange,
  isFocused,
  children,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (isFocused && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isFocused]);

  return (
    <>
      <label className="label" htmlFor={id}>
        {children}
      </label>
      &nbsp;
      <input
        ref={inputRef}
        className="input"
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onInputChange}
      />
    </>
  );
}

export { InputWithLabel };
