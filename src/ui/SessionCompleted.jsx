import styled from "styled-components";

import Button from "@/ui/Button";
import Heading from "@/ui/Heading";

const StyledSessionCompleted = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2.4rem;
  padding: 4.8rem 2.4rem;
  background-color: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
  text-align: center;
`;

const Text = styled.p`
  font-size: 1.6rem;
  color: var(--color-grey-600);
`;

// End screen of the one-by-one tools (validation, publication, contact).
function SessionCompleted({ title = "Session terminée", onBack }) {
  return (
    <StyledSessionCompleted>
      <Heading as="h2">{title}</Heading>
      <Text>
        La session est terminée. Merci infiniment pour votre contribution 💚
      </Text>
      <Button onClick={onBack}>Retour</Button>
    </StyledSessionCompleted>
  );
}

export default SessionCompleted;
