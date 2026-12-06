import styled from "styled-components";

import Button from "@/ui/Button";
import Checkbox from "@/ui/Checkbox";
import Heading from "@/ui/Heading";

const StyledSessionSetup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2.4rem;
  padding: 2.4rem;
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
`;

const StyledGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

const GroupTitle = styled.h3`
  font-size: 1.6rem;
  font-weight: 600;
`;

const CountText = styled.p`
  font-size: 1.4rem;
  color: var(--color-grey-500);
`;

// Setup screen of the one-by-one tools (validation, publication, contact):
// a description and option groups as children, then the number of selected
// items and the start button.
function SessionSetup({
  title,
  count,
  countLabel,
  label = "élément",
  actionLabel,
  onStart,
  disabled = false,
  children,
}) {
  return (
    <StyledSessionSetup>
      <Heading as="h2">{title}</Heading>
      {children}

      <CountText>
        {count} {label}
        {count !== 1 ? "s" : ""} {countLabel}
      </CountText>

      <Button onClick={onStart} disabled={count === 0 || disabled}>
        {actionLabel}
      </Button>
    </StyledSessionSetup>
  );
}

function Group({ title, children }) {
  return (
    <StyledGroup>
      {title && <GroupTitle>{title}</GroupTitle>}
      {children}
    </StyledGroup>
  );
}

// A checkbox with the number of items it selects, disabled when there is none.
function Option({ name, checked, onToggle, count, children }) {
  return (
    <Checkbox
      name={name}
      checked={checked}
      onChange={onToggle}
      disabled={count <= 0}
    >
      {children}
      <CountText>({count})</CountText>
    </Checkbox>
  );
}

SessionSetup.Group = Group;
SessionSetup.Option = Option;

export default SessionSetup;
