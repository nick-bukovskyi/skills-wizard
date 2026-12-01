import "./ItemsToolbar.css";
import type { Catalog } from "../../../../shared/catalog/catalog.schema";
import { Icon } from "../../ui/Icon";
import { FilterControl } from "./FilterControl";
import { GROUPS } from "./items.constants";
import type { ItemFilter } from "./items.types";

interface ItemsToolbarProps {
  catalog: Catalog;
  filter: ItemFilter;
  query: string;
  onFilterChange: (filter: ItemFilter) => void;
  onQueryChange: (query: string) => void;
  onSelectionChange: (selection: string[]) => void;
}

export function ItemsToolbar({
  catalog,
  filter,
  query,
  onFilterChange,
  onQueryChange,
  onSelectionChange,
}: ItemsToolbarProps) {
  return (
    <div className="toolbar">
      <FilterControl
        options={[
          { value: "all", label: "All", count: catalog.items.length },
          ...GROUPS.map((group) => ({
            value: group.filter,
            label: group.title,
            count: catalog.items.filter((item) =>
              group.types.includes(item.type),
            ).length,
          })),
        ]}
        value={filter}
        onChange={onFilterChange}
      />
      <label className="search">
        <Icon name="search" />
        <input
          type="search"
          placeholder="Search"
          aria-label="Search items"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>
      <button
        type="button"
        className="link-button"
        onClick={() => onSelectionChange(catalog.items.map((item) => item.id))}
      >
        Select all
      </button>
      <button
        type="button"
        className="link-button"
        onClick={() => onSelectionChange([])}
      >
        Clear
      </button>
    </div>
  );
}
