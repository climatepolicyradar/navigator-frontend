import { Select } from "@base-ui/react/select";
import { LucideCheck, LucideChevronDown } from "lucide-react";

import { TLabelCategoryValue } from "@/types";

interface IProps {
  categories: TLabelCategoryValue[];
  category: TLabelCategoryValue;
  onSelectCategory: (category: TLabelCategoryValue) => void;
}

export const MapCategorySelect = ({ categories, category, onSelectCategory }: IProps) => {
  const isMultipleCategories = categories.length > 1;

  const itemClasses =
    "flex cursor-pointer items-center gap-2 py-2.5 pr-3 pl-2 text-sm font-medium text-text-primary outline-none data-highlighted:bg-neutral-50 data-selected:bg-neutral-100";
  const selectIndicator = (
    <span className="flex w-5 shrink-0 justify-center" aria-hidden>
      <Select.ItemIndicator>
        <LucideCheck className="size-4 text-neutral-600" strokeWidth={2.5} />
      </Select.ItemIndicator>
    </span>
  );

  return (
    <Select.Root value={category} onValueChange={(newValue) => onSelectCategory(newValue)}>
      <Select.Trigger className="h-9 max-w-full min-w-0 px-4 py-1.5 inline-flex items-center justify-between gap-2 bg-white border border-border-normal rounded-full text-sm text-text-primary text-left font-medium select-none transition-colors focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-blue-800 data-popup-open:bg-bg-flat">
        <Select.Value className="truncate">{category || "All categories"}</Select.Value>
        <Select.Icon className="flex shrink-0">
          <LucideChevronDown width={16} height={16} aria-hidden />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner className="outline-hidden z-50" sideOffset={6} align="start" alignItemWithTrigger={false}>
          <Select.Popup className="max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-lg border border-border-normal bg-white py-1 shadow-lg outline-none transition-[transform,scale,opacity] data-ending-style:scale-95 data-ending-style:opacity-0">
            {isMultipleCategories && (
              <Select.Item key="all" value={null} className={itemClasses}>
                {selectIndicator}
                <Select.ItemText>All categories</Select.ItemText>
              </Select.Item>
            )}
            {categories.map((categoryOption) => (
              <Select.Item key={categoryOption} value={categoryOption} className={itemClasses}>
                {selectIndicator}
                <Select.ItemText>{categoryOption}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
};
