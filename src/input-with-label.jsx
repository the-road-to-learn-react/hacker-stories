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
      <label className="border-t border-l pl-1 text-2xl" htmlFor={id}>
        {children}
      </label>
      &nbsp;
      <input
        ref={inputRef}
        className="w-50 border-b text-2xl"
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
