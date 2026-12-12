import styled from "styled-components";

// A block of a detail page, usually opened by a <Heading as="h3"> title
const Card = styled.section`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  padding: 2.4rem;
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
`;

export default Card;
