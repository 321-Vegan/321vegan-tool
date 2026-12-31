import { cloneElement, useEffect, useRef, useState } from "react";

import { useClickOutside } from "@/hooks/useClickOutside";
import { useDebounce } from "@/hooks/useDebounce";

import Modal from "@/ui/Modal";
import Input from "@/ui/Input";
import LoaderDots from "@/ui/LoaderDots";

import {
  HiChevronUp,
  HiChevronDown,
  HiXMark,
  HiOutlinePlusCircle,
} from "react-icons/hi2";
import { GiCheckMark } from "react-icons/gi";

import styled, { css } from "styled-components";

const containerVariations = {
  default: css`
    border: 1px solid var(--color-grey-300);
    background-color: var(--color-grey-0);
  `,
  brand: css`
    color: var(--color-brand-10);
    border: 1px solid var(--color-brand-700);
    background-color: var(--color-brand-600);

    &:hover {
      background-color: var(--color-brand-700);
    }
  `,
};

const optionVariations = {
  default: css`
    &:hover {
      background-color: var(--color-grey-50);
    }
  `,
  brand: css`
    &:hover {
      background-color: var(--color-brand-50);
    }

    .dark-mode & {
      &:hover {
        background-color: var(--color-brand-800);
      }
    }
  `,
};

export const SelectContainer = styled.div`
  font-size: 1.4rem;
  font-weight: 500;
  border-radius: var(--border-radius-sm);
  box-shadow: var(--shadow-sm);

  cursor: pointer;
  position: relative;

  display: flex;
  align-items: stretch;
  width: 100%;
  ${(props) => containerVariations[props.$variation || "default"]}

  ${(props) =>
    props.$isDisabled &&
    css`
      background-color: var(--color-grey-200);
      color: var(--color-grey-500);
      cursor: not-allowed;
    `}
`;

export const SelectToggle = styled.div`
  user-select: none;
  font-size: 1.4rem;
  font-weight: 500;
  padding: 0.8rem 1.2rem;

  display: grid;
  grid-template-columns: 1fr 2rem;
  align-items: center;
  gap: 1rem;

  flex: 1 1 auto;

  & svg {
    pointer-events: none;
  }

  &:has(+ span) {
    padding-right: 0;
  }
`;

export const SelectedContent = styled.div`
  color: ${(props) =>
    props.$isPlaceholder ? "var(--color-grey-300)" : "inherit"};
`;

export const SelectAddAction = styled.span`
  display: inline-flex;
  align-items: center;
  font-size: 1.4rem;
  font-weight: 500;
  padding: 0.2rem 0.6rem;
  border-radius: var(--border-radius-sm);
  transition: all 0.2s;

  margin-left: -1px;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;

  &:hover {
    background-color: var(--color-grey-100);
  }

  & svg {
    width: 2.2rem;
    height: 2.2rem;
    color: var(--color-brand-600);
  }
`;

export const SelectPicker = styled.div`
  border: 1px solid var(--color-grey-300);
  background-color: var(--color-grey-0);
  color: var(--color-grey-700);
  border-radius: var(--border-radius-sm);
  box-shadow: var(--shadow-md);
  position: absolute;
  transform: translateY(0.6rem);
  overflow: auto;
  z-index: 99;
  width: 100%;
  max-height: 16rem;
  min-height: 5rem;
  top: 100%;

  ${(props) => (props.$align === "right" ? "right: 0" : "left: 0")};

  &::-webkit-scrollbar {
    width: 0.5rem;
  }

  &::-webkit-scrollbar-track {
    background: var(--color-grey-0);
  }

  &::-webkit-scrollbar-thumb {
    background: var(--color-grey-200);

    &:hover {
      background: var(--color-brand-500);
    }
  }
`;

export const SelectOption = styled.div`
  font-size: 1.4rem;
  padding: 0.8rem 1.2rem;
  cursor: pointer;
  display: grid;
  grid-template-columns: 1rem 1fr 1rem;
  align-items: center;
  gap: 1rem;
  text-wrap: balance;

  ${(props) => optionVariations[props.$variation || "default"]}

  & svg {
    color: transparent;
  }

  ${(props) =>
    props.$isHilighted &&
    css`
      background-color: ${props.$variation === "brand"
        ? "var(--color-brand-50)"
        : "var(--color-grey-50)"};

      & svg:first-of-type {
        color: var(--color-brand-600);
      }
      & svg:nth-of-type(2) {
        color: var(--color-red-700);
      }

      ${props.$variation === "brand" &&
      css`
        .dark-mode & {
          background-color: var(--color-brand-800);
        }
      `}
    `}

  ${(props) =>
    props.$disabled &&
    css`
      cursor: not-allowed;
      background-color: var(--color-grey-200);
      color: var(--color-grey-500);
      &:hover {
        background-color: var(--color-grey-200);
      }
    `}
`;

export const SearchBox = styled.div`
  padding: 0.6rem 0.8rem;
  & input {
    width: 100%;
  }
`;

export const MultiValuesContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

export const MultiValuesItem = styled.div`
  border-radius: var(--border-radius-sm);
  background-color: var(--color-grey-200);
  color: var(--color-grey-500);
  font-size: 1.2rem;
  font-weight: 500;
  padding: 0.2rem 0.4rem;
  display: grid;
  grid-template-columns: 1fr 2rem;
  align-items: center;
  gap: 0.4rem;
`;

export const EmptyOptions = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: default;
  gap: 1rem;
  font-size: 1.4rem;
  padding: 0.8rem 1.2rem;
  color: var(--color-grey-300);
`;

const Select = ({
  name,
  "aria-label": ariaLabel,
  onChange,
  createComponent,
  getOptions,
  options: suppliedOptions,
  selection,
  defaultOptions = [],
  defaultValue = [],
  required = false,
  disabled = false,
  placeHolder = "Sélectionnez",
  isSearchable = false,
  isMulti = false,
  isNullable = false,
  align = "left",
  variation = "default",
}) => {
  const debounce = useDebounce(400);
  const [showPicker, setShowPicker] = useState(false);
  const [isPendingOptions, setIsPendingOptions] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const searchRequest = useRef(0);
  const [searchValue, setSearchValue] = useState("");
  const [localSelection, setSelectedValue] = useState(() => {
    const initialOptions = suppliedOptions ?? defaultOptions;
    return isMulti
      ? initialOptions.filter((opt) => defaultValue.includes(opt.value))
      : initialOptions.find((opt) => opt.value === defaultValue[0]);
  });
  const selectedValue = selection === undefined ? localSelection : selection;
  const searchRef = useRef();
  const inputRef = useClickOutside(() => setShowPicker(false), false);

  const selectedOptions = isMulti ? selectedValue : [selectedValue].filter(Boolean);
  const hasSelection = selectedOptions.length > 0;

  function getChoices() {
    const term = searchValue.trim().toLowerCase();
    if (getOptions) return term ? searchResults : selectedOptions;
    const options = suppliedOptions ?? defaultOptions;
    return term
      ? options.filter((option) => option.label.toLowerCase().includes(term))
      : options;
  }
  const choices = getChoices();

  function isSelected(option) {
    return selectedOptions.some((item) => item.value === option.value);
  }

  function handleToggle() {
    if (disabled) return;
    searchRequest.current++;
    setIsPendingOptions(false);
    setSearchValue("");
    setShowPicker(!showPicker);
  }

  function handleSelectOption(option) {
    if (disabled || option.disabled) return;
    if (isMulti && isSelected(option)) {
      handleUnselectOption(option);
      return;
    }
    const newValue = isMulti ? [...selectedValue, option] : option;
    setSelectedValue(newValue);
    // The whole option(s) come second, for callers needing more than the value
    onChange(isMulti ? newValue.map((item) => item.value) : option.value, newValue);
    if (!isMulti) setShowPicker(false);
  }

  function handleUnselectOption(option) {
    if (disabled || option.disabled) return;
    const newValue = isMulti
      ? selectedValue.filter((item) => item.value !== option.value)
      : null;
    setSelectedValue(newValue);
    onChange(isMulti ? newValue.map((item) => item.value) : null, newValue);
  }

  function handleSearch(event) {
    const value = event.target.value;
    setSearchValue(value);
    if (!getOptions) return;

    const query = value.trim();
    const request = ++searchRequest.current;
    setSearchResults([]);
    setIsPendingOptions(Boolean(query));
    if (!query) return;

    debounce(async () => {
      if (request !== searchRequest.current) return;
      try {
        const result = await getOptions(query);
        if (request === searchRequest.current) {
          setSearchResults(result?.data ?? []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (request === searchRequest.current) setIsPendingOptions(false);
      }
    });
  }

  useEffect(() => {
    if (showPicker && searchRef.current) {
      searchRef.current.focus();
    }
  }, [showPicker]);

  return (
    <SelectContainer
      ref={inputRef}
      $isDisabled={disabled}
      $variation={variation}
      className={required ? "required" : ""}
      id={name}
    >
      <SelectToggle
        onClick={handleToggle}
        role="listbox"
        aria-label={ariaLabel}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleToggle();
          }
        }}
        aria-expanded={showPicker}
        aria-disabled={disabled}
      >
        <SelectedContent $isPlaceholder={!hasSelection}>
          {!hasSelection ? (
            placeHolder
          ) : isMulti ? (
            <MultiValuesContainer>
              {selectedValue.map((o) => (
                <MultiValuesItem
                  key={o.value}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleUnselectOption(o);
                  }}
                >
                  {o.label}
                  {!disabled && <HiXMark />}
                </MultiValuesItem>
              ))}
            </MultiValuesContainer>
          ) : (
            selectedValue.label
          )}
        </SelectedContent>
        {showPicker ? <HiChevronUp /> : <HiChevronDown />}
      </SelectToggle>
      {createComponent && (
        <Modal>
          <Modal.Open opens={`create-options-${name}`}>
            <SelectAddAction>
              <HiOutlinePlusCircle />
            </SelectAddAction>
          </Modal.Open>
          <Modal.Window name={`create-options-${name}`}>
            {cloneElement(createComponent, {
              onCreateOption: handleSelectOption,
            })}
          </Modal.Window>
        </Modal>
      )}

      {showPicker && (
        <SelectPicker $align={align}>
          {(!!getOptions || isSearchable) && (
            <SearchBox>
              <Input
                type="search"
                id={`${name}-search`}
                onChange={handleSearch}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setShowPicker(false);
                  if (event.key === "Enter") {
                    event.preventDefault();
                    const first = choices.find((option) => !option.disabled);
                    if (first && !isPendingOptions) handleSelectOption(first);
                  }
                }}
                value={searchValue}
                ref={searchRef}
                placeholder={!getOptions ? "Filtrer..." : "Rechercher..."}
              />
            </SearchBox>
          )}
          {isPendingOptions && (
            <EmptyOptions>
              <LoaderDots />
            </EmptyOptions>
          )}
          {choices.length > 0 ? (
            choices.map((option) => (
              <SelectOption
                onClick={() =>
                  isSelected(option) && isNullable
                    ? handleUnselectOption(option)
                    : handleSelectOption(option)
                }
                key={option.value}
                $isHilighted={isSelected(option)}
                $disabled={option.disabled}
                $variation={variation}
                role="option"
                aria-selected={isSelected(option)}
                aria-disabled={Boolean(option.disabled)}
              >
                <GiCheckMark />
                {option.label}
                {isSelected(option) && isNullable && <HiXMark />}
              </SelectOption>
            ))
          ) : !isPendingOptions && (
            <EmptyOptions>Aucun résultat</EmptyOptions>
          )}
        </SelectPicker>
      )}
    </SelectContainer>
  );
};

export default Select;
