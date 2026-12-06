import { NavLink } from "react-router-dom";
import styled from "styled-components";

import { HiOutlineListBullet, HiOutlineRectangleStack } from "react-icons/hi2";

const StyledSwitch = styled.nav`
  display: flex;
  gap: 0.4rem;
  padding: 0.4rem;
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-sm);
  box-shadow: var(--shadow-sm);
`;

const SwitchLink = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.6rem 1.2rem;
  font-size: 1.4rem;
  font-weight: 500;
  color: var(--color-grey-600);
  border-radius: var(--border-radius-sm);
  transition: all 0.3s;

  & svg {
    width: 1.8rem;
    height: 1.8rem;
  }

  &:hover {
    background-color: var(--color-grey-100);
  }

  &.active {
    color: var(--color-brand-10);
    background-color: var(--color-brand-600);
  }
`;

// Switch between the one-by-one contact tool and the brand contacts list.
// An ongoing session is kept in sessionStorage, so switching does not lose it.
function ContactViewSwitch() {
  return (
    <StyledSwitch>
      <SwitchLink to="/contact-session">
        <HiOutlineRectangleStack /> Session
      </SwitchLink>
      <SwitchLink to="/checkings">
        <HiOutlineListBullet /> Liste
      </SwitchLink>
    </StyledSwitch>
  );
}

export default ContactViewSwitch;
