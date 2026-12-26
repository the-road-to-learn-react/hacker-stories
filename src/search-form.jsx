import { InputWithLabel } from './input-with-label';
import styles from './App.module.css';

function SearchForm({ searchTerm, onSearchInput, searchAction }) {
  return (
    <form className={styles.form} action={searchAction}>
      <InputWithLabel
        id="search"
        value={searchTerm}
        isFocused
        onInputChange={onSearchInput}
      >
        <strong>Search:</strong>
      </InputWithLabel>

      <button
        type="submit"
        className={`${styles.button} ${styles.button_large}`}
        disabled={!searchTerm}
      >
        Submit
      </button>
    </form>
  );
}

export { SearchForm };
