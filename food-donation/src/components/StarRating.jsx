export default function StarRating({ value = 0, onChange, size = 20, readOnly = false }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className={`star-rating ${readOnly ? "readonly" : ""}`} style={{ fontSize: size }}>
      {stars.map((s) => (
        <span
          key={s}
          className={s <= value ? "star filled" : "star"}
          onClick={() => !readOnly && onChange && onChange(s)}
        >
          ★
        </span>
      ))}
    </div>
  );
}
