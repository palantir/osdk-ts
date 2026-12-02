/*
 * Copyright 2025 Palantir Technologies, Inc. All rights reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { MenuItem } from "@blueprintjs/core";
import { MultiSelect, type ItemRendererProps } from "@blueprintjs/select";
import classnames from "classnames";
import React, { memo, useCallback, useMemo, useState } from "react";

import type { PropertyAggregationValue } from "../../types/AggregationTypes.js";
import { useFilterListBoundary } from "../FilterListBoundaryContext.js";
import { getOptionLabelText, OptionLabel } from "./OptionLabel.js";
import { SelectInputSkeleton } from "./SelectInputSkeleton.js";

import sharedStyles from "./shared.module.css";
import styles from "./TextTagsInput.module.css";

const TAG_SEPARATOR_PATTERN = /[,\n]/u;

interface TextTagsInputProps {
  suggestions: PropertyAggregationValue[];
  isLoading: boolean;
  error: Error | null;
  tags: string[];
  onChange: (tags: string[]) => void;
  className?: string;
  style?: React.CSSProperties;
  placeholder?: string;
  allowCustomTags?: boolean;
  suggestionLimit?: number;
  ariaLabel?: string;
}

function TextTagsInputInner({
  suggestions,
  isLoading,
  error,
  tags,
  onChange,
  className,
  style,
  placeholder = "Add a tag...",
  allowCustomTags = true,
  suggestionLimit = 10,
  ariaLabel = "Add tag",
}: TextTagsInputProps): React.ReactElement {
  const collisionBoundary = useFilterListBoundary();
  const [inputValue, setInputValue] = useState("");

  const availableSuggestions = useMemo(
    () => suggestions.filter(({ value }) => !tags.includes(value)),
    [suggestions, tags],
  );
  const countByValue = useMemo(
    () => new Map(suggestions.map(({ value, count }) => [value, count])),
    [suggestions],
  );

  const addTag = useCallback(
    (tag: string) => {
      const trimmedTag = tag.trim();
      if (trimmedTag && !tags.includes(trimmedTag)) {
        onChange([...tags, trimmedTag]);
      }
      setInputValue("");
    },
    [tags, onChange],
  );

  const removeTag = useCallback(
    (tag: string) => {
      onChange(tags.filter((t) => t !== tag));
    },
    [tags, onChange],
  );

  const handleInputValueChange = useCallback((value: string) => {
    setInputValue(value);
  }, []);

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLInputElement>) => {
      const pastedText = e.clipboardData.getData("text");
      if (TAG_SEPARATOR_PATTERN.test(pastedText)) {
        e.preventDefault();
        const newTags = pastedText
          .split(TAG_SEPARATOR_PATTERN)
          .map((t) => t.trim())
          .filter((t) => t && !tags.includes(t));
        if (newTags.length > 0) {
          onChange([...tags, ...newTags]);
        }
      }
    },
    [tags, onChange],
  );

  const renderItem = useCallback(
    (value: string, { handleClick, modifiers, ref, id }: ItemRendererProps) => (
      <MenuItem
        key={value}
        ref={ref}
        id={id}
        roleStructure="listoption"
        aria-label={getOptionLabelText(value)}
        active={modifiers.active}
        text={
          <>
            <OptionLabel value={value} /> (
            {(countByValue.get(value) ?? 0).toLocaleString()})
          </>
        }
        onClick={handleClick}
        shouldDismissPopover={false}
      />
    ),
    [countByValue],
  );
  const renderTag = useCallback(
    (tag: string) => <OptionLabel value={tag} />,
    [],
  );
  const renderCreateItem = useCallback(
    (
      query: string,
      active: boolean,
      handleClick: React.MouseEventHandler<HTMLElement>,
    ) => (
      <MenuItem
        roleStructure="listoption"
        text={`Add "${query}"`}
        active={active}
        onClick={handleClick}
      />
    ),
    [],
  );

  return (
    <div
      className={classnames(styles.textTags, className)}
      style={style}
      data-loading={isLoading && suggestions.length > 0}
    >
      <span className={sharedStyles.srOnly} role="status">
        {isLoading ? "Loading options" : ""}
      </span>

      {error && (
        <div className={sharedStyles.errorMessage}>
          Error loading suggestions: {error.message}
        </div>
      )}

      <MultiSelect<string>
        items={availableSuggestions.map(({ value }) => value)}
        itemRenderer={renderItem}
        onItemSelect={addTag}
        selectedItems={tags}
        tagRenderer={renderTag}
        onRemove={removeTag}
        onClear={() => onChange([])}
        query={inputValue}
        onQueryChange={handleInputValueChange}
        itemListPredicate={(query, items) =>
          items
            .filter((value) =>
              value.toLowerCase().includes(query.toLowerCase()),
            )
            .slice(0, suggestionLimit)
        }
        createNewItemFromQuery={
          allowCustomTags ? (query) => query.trim() : undefined
        }
        createNewItemRenderer={allowCustomTags ? renderCreateItem : undefined}
        noResults={
          <MenuItem
            roleStructure="listoption"
            disabled
            text={suggestionLimit ? "No suggestions" : "Type to add a tag"}
          />
        }
        placeholder={placeholder}
        menuProps={{ "aria-label": ariaLabel }}
        tagInputProps={{
          inputProps: { "aria-label": ariaLabel, onPaste: handlePaste },
        }}
        popoverProps={{ boundary: collisionBoundary, minimal: true }}
      />

      {!error && suggestions.length === 0 && isLoading && !!suggestionLimit && (
        <SelectInputSkeleton />
      )}
    </div>
  );
}

export const TextTagsInput = memo(
  TextTagsInputInner,
) as typeof TextTagsInputInner;
