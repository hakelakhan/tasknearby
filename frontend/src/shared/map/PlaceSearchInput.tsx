import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useMapsLibrary } from "@vis.gl/react-google-maps";
import { isMapsConfigured, SEARCH_REGION_CODES } from "./config";
import type { MapLocation } from "./types";

interface PlaceSearchInputProps {
  id: string;
  value: MapLocation | null;
  onChange: (location: MapLocation | null) => void;
  placeholder?: string;
  className?: string;
}

function LoadedSearch({ id, value, onChange, placeholder, className }: PlaceSearchInputProps) {
  const places = useMapsLibrary("places");
  // null = not editing, so the selected location's label is shown.
  const [query, setQuery] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<google.maps.places.PlacePrediction[]>([]);
  const [message, setMessage] = useState("");
  // Groups keystrokes + the final selection into one billed session.
  const session = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const latestPick = useRef(0);

  // A location set from outside (e.g. a map click) replaces any half-typed text.
  const [shownValue, setShownValue] = useState(value);
  if (value !== shownValue) {
    setShownValue(value);
    if (value) {
      setQuery(null);
      setSuggestions([]);
      setMessage("");
    }
  }

  useEffect(() => {
    const input = query?.trim() ?? "";
    if (!places || input.length < 3) return;
    let cancelled = false;

    const timer = setTimeout(async () => {
      session.current ??= new places.AutocompleteSessionToken();
      try {
        const result = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input,
          sessionToken: session.current,
          includedRegionCodes: SEARCH_REGION_CODES,
        });
        if (cancelled) return;
        const found = result.suggestions.flatMap((s) => s.placePrediction ?? []);
        setSuggestions(found);
        setMessage(found.length ? "" : "No matching places");
      } catch (error) {
        console.error("Place search failed", error);
        if (!cancelled) setMessage("Search failed. Please try again.");
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [places, query]);

  const handleType = (text: string) => {
    latestPick.current += 1; // ignore any selection still loading
    setQuery(text);
    setSuggestions([]);
    setMessage("");
    if (value) onChange(null); // never keep coordinates that don't match the text
  };

  const select = async (prediction: google.maps.places.PlacePrediction) => {
    const pick = ++latestPick.current;
    setSuggestions([]);
    setQuery(prediction.text.text);
    try {
      const place = prediction.toPlace();
      await place.fetchFields({ fields: ["location", "formattedAddress", "displayName"] });
      session.current = null;
      if (pick !== latestPick.current || !place.location) return;

      const name = place.displayName ?? "";
      const address = place.formattedAddress ?? "";
      onChange({
        label: address.startsWith(name) ? address : `${name}, ${address}`,
        lat: place.location.lat(),
        lng: place.location.lng(),
      });
      setQuery(null);
    } catch (error) {
      console.error("Place details failed", error);
      setMessage("Could not load that place. Please try again.");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault(); // don't submit the surrounding form
      if (suggestions[0]) select(suggestions[0]);
    }
    if (e.key === "Escape") setSuggestions([]);
  };

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        autoComplete="off"
        value={query ?? value?.label ?? ""}
        placeholder={placeholder}
        onChange={(e) => handleType(e.target.value)}
        onKeyDown={handleKeyDown}
        className={className}
      />
      {suggestions.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white shadow-lg">
          {suggestions.map((s) => (
            <li key={s.placeId}>
              <button
                type="button"
                onClick={() => select(s)}
                className="block w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-violet-50 focus:bg-violet-50"
              >
                {s.text.text}
              </button>
            </li>
          ))}
        </ul>
      )}
      {message && <p className="mt-1 text-xs text-slate-500">{message}</p>}
    </div>
  );
}

/** Address search that returns a label and coordinates. */
function PlaceSearchInput(props: PlaceSearchInputProps) {
  if (!isMapsConfigured) {
    return (
      <input id={props.id} disabled placeholder="Search needs a Google Maps key" className={props.className} />
    );
  }
  return <LoadedSearch {...props} />;
}

export default PlaceSearchInput;
