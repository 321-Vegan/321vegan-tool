import styled from "styled-components";

import NoDataItem from "./NoDataItem";

const StyledDataList = styled.dl`
  display: grid;
  grid-template-columns: fit-content(24rem) 1fr;
  column-gap: 2.4rem;
`;

// Each item spans both columns of the list, so that all the labels of the
// list share the same width
const StyledItem = styled.div`
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  align-items: baseline;
  padding: 1.2rem 0;

  & + & {
    border-top: 1px solid var(--color-grey-100);
  }
`;

const Label = styled.dt`
  font-weight: 500;
  color: var(--color-grey-500);
`;

const Value = styled.dd`
  min-width: 0;
  overflow-wrap: anywhere;
`;

function isEmpty(value) {
  return (
    value === null || value === undefined || value === "" || value === false
  );
}

// A value and its label. `empty` is shown when there is no value.
function Item({ label, empty = "--", children }) {
  return (
    <StyledItem>
      <Label>{label}</Label>
      <Value>
        {isEmpty(children) ? <NoDataItem>{empty}</NoDataItem> : children}
      </Value>
    </StyledItem>
  );
}

// Read-only values with their labels, on two aligned columns:
// <DataList>
//   <DataList.Item label="Nom">{name}</DataList.Item>
// </DataList>
function DataList({ children }) {
  return <StyledDataList>{children}</StyledDataList>;
}

DataList.Item = Item;

export default DataList;
