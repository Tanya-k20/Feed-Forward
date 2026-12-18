import { useRef } from "react";

const MAX_BYTES = 1.5 * 1024 * 1024;

export default function ImageInput({ value, onChange, label = "Photo" }) {
  const ref = useRef(null);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return alert("Please choose an image file.");
    if (file.size > MAX_BYTES) return alert("Image is too large (max 1.5 MB). Please choose a smaller photo.");
    const reader = new FileReader();
    reader.onload = () => onChange(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="image-input">
      <label className="img-label">{label}</label>
      {value ? (
        <div className="img-preview">
          <img src={value} alt="preview" />
          <button type="button" className="btn btn-outline btn-sm" onClick={() => onChange(null)}>Remove</button>
        </div>
      ) : (
        <button type="button" className="btn btn-outline btn-sm" onClick={() => ref.current?.click()}>
          📷 Add a photo (optional)
        </button>
      )}
      <input ref={ref} type="file" accept="image/*" hidden onChange={onFile} />
    </div>
  );
}
