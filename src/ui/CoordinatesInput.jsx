import { useState } from "react";
import styled from "styled-components";

import Input from "./Input";

const ErrorText = styled.div`
  font-size: 1.2rem;
  color: var(--color-red-700);
  margin-top: 0.4rem;
`;

const format = (lat, lng) => `${lat.toFixed(6)}, ${lng.toFixed(6)}`;

// "lat, lng" as Google Maps copies it, or "lat lng", or "lat; lng" with
// decimal commas. null when it isn't a valid position.
function parseCoordinates(text) {
  const value = text.trim();
  const parts = value.includes(";")
    ? value.split(/\s*;\s*/).map((part) => part.replace(",", "."))
    : value.split(/\s*,\s*|\s+/);
  if (parts.length !== 2) return null;
  if (!parts.every((part) => /^[-+]?\d+(\.\d+)?$/.test(part))) return null;
  const [lat, lng] = parts.map(Number);
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}

// Position typed or pasted by hand. Follows lat/lng when they change
// elsewhere (e.g. the pin dragged on the map), and reports only valid ones.
function CoordinatesInput({ lat, lng, onChange, ...props }) {
  const [draft, setDraft] = useState(() => format(lat, lng));
  const [shown, setShown] = useState({ lat, lng });

  if (shown.lat !== lat || shown.lng !== lng) {
    setShown({ lat, lng });
    setDraft(format(lat, lng));
  }

  function handleChange(e) {
    setDraft(e.target.value);
    const position = parseCoordinates(e.target.value);
    if (!position) return;
    // Already shown as typed: not to be reformatted
    setShown(position);
    onChange(position);
  }

  const invalid = !parseCoordinates(draft);

  return (
    <div>
      <Input
        value={draft}
        onChange={handleChange}
        onBlur={() => !invalid && setDraft(format(lat, lng))}
        placeholder="48.856600, 2.352200"
        aria-invalid={invalid}
        {...props}
      />
      {invalid && (
        <ErrorText>
          Format attendu : latitude, longitude (ex : 48.8566, 2.3522). La
          position n&apos;est pas modifiée.
        </ErrorText>
      )}
    </div>
  );
}

export default CoordinatesInput;
