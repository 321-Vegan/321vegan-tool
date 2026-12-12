import styled from "styled-components";

const StyledBrandParent = styled.p`
  font-size: 1.3rem;
  color: var(--color-grey-500);
  padding-top: 0.6rem;
`;

// Parent brand of the selected brand, nothing without one
function BrandParent({ parent }) {
  if (!parent) return null;

  return <StyledBrandParent>Maison mère : {parent.name}</StyledBrandParent>;
}

export default BrandParent;
