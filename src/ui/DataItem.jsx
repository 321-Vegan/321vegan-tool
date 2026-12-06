import styled, { css } from "styled-components";

const StyledDataItem = styled.div`
  display: flex;
  gap: 1.6rem;
  padding: 0.8rem 0;

  ${(props) =>
    props.type === "horizontal" &&
    css`
      align-items: flex-start;
    `}

  ${(props) =>
    props.type === "vertical" &&
    css`
      flex-direction: column;
    `}

  ${(props) =>
    props.$area &&
    css`
      grid-area: ${props.$area};
    `}
`;

const Label = styled.span`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  font-weight: 500;

  & svg {
    width: 2rem;
    height: 2rem;
    color: var(--color-brand-600);
  }
`;

// "area" places the item in a parent grid (grid-template-areas name).
function DataItem({ icon, label, type = "vertical", area, children }) {
  return (
    <StyledDataItem type={type} $area={area}>
      <Label>
        {icon}
        <span>{label}</span>
      </Label>
      {children}
    </StyledDataItem>
  );
}

export default DataItem;
