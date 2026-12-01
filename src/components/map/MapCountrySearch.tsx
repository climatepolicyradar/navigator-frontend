import { Autocomplete } from "@base-ui/react/autocomplete";
import sortBy from "lodash/sortBy";
import { LucideSearch } from "lucide-react";
import { useMemo, useState } from "react";

import { MAP_EXCLUDE_COUNTRIES } from "@/constants/map";
import { TWorldMapCountryData } from "@/types";
import { toSearchableText } from "@/utils/text/toSearchableText";

const getCountryName = (country: TWorldMapCountryData) => country.label.value;

const countryMatchesQuery = (country: TWorldMapCountryData, query: string) => {
  const searchableQuery = toSearchableText(query);
  const names = [getCountryName(country), ...(country.label.alternative_labels ?? [])];
  return names.some((name) => toSearchableText(name).includes(searchableQuery));
};

interface IProps {
  countries: Record<string, TWorldMapCountryData>;
  onSelectCountry: (country: TWorldMapCountryData) => void;
}

export const MapCountrySearch = ({ countries, onSelectCountry }: IProps) => {
  const [inputValue, setInputValue] = useState("");

  const countryList = useMemo(
    () =>
      sortBy(
        Object.values(countries).filter((country) => !MAP_EXCLUDE_COUNTRIES.includes(country.label.id)),
        "label.value"
      ),
    [countries]
  );

  // Clear the input value when an option is selected - there is no benefit in a selected state
  const handleValueChange = (value: string, eventDetails: Autocomplete.Root.ChangeEventDetails) => {
    setInputValue(eventDetails.reason === "item-press" ? "" : value);
  };

  return (
    <Autocomplete.Root
      items={countryList}
      filter={countryMatchesQuery}
      itemToStringValue={getCountryName}
      value={inputValue}
      onValueChange={handleValueChange}
    >
      <Autocomplete.InputGroup className="h-9 w-70 px-4 py-1.5 max-w-full min-w-0 flex items-center gap-2 bg-white border border-border-normal rounded-full text-sm text-text-primary font-medium transition-colors focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-bg-brand data-popup-open:bg-bg-flat">
        <LucideSearch width={16} height={16} className="shrink-0" aria-hidden />
        <Autocomplete.Input
          placeholder="Search for a country or territory"
          className="min-w-0 flex-1 border-none bg-transparent p-0 text-sm placeholder:text-text-tertiary focus:shadow-[none] focus:outline-none"
        />
      </Autocomplete.InputGroup>
      <Autocomplete.Portal>
        <Autocomplete.Positioner className="z-50" sideOffset={1}>
          <Autocomplete.Popup className="w-(--anchor-width) max-h-(--available-height) origin-(--transform-origin) py-1 overflow-y-auto bg-white border border-border-normal rounded-lg shadow-lg outline-none transition-[transform,scale,opacity] data-ending-style:scale-95 data-ending-style:opacity-0">
            <Autocomplete.Empty className="px-3 py-2.5 empty:p-0 text-sm text-text-tertiary font-medium outline-none select-none">
              No matches found.
            </Autocomplete.Empty>
            <Autocomplete.List>
              {(country: TWorldMapCountryData) => (
                <Autocomplete.Item
                  key={country.label.id}
                  value={country}
                  onClick={() => onSelectCountry(country)}
                  className="px-3 py-2.5 text-sm text-text-primary font-medium outline-none data-highlighted:bg-neutral-50 cursor-pointer"
                >
                  {getCountryName(country)}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
};
