import { useState } from "react";

import Heading from "@/ui/Heading";

import styled from "styled-components";

import CheckingMessageModeSwitch from "./CheckingMessageModeSwitch";
import GenerateCheckingMessageForm from "./GenerateCheckingMessageForm";
import CheckingMessageSetup from "./CheckingMessageSetup";

const TITLES = {
  generating: "Générer un message de contact",
  settings: "Edition des messages de contact",
};

const StyledCheckingMessageSwitch = styled.div`
  width: 40rem;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  gap: 1.2rem;
`;

const Title = styled(Heading)`
  font-size: 1.6rem;
`;

function CheckingMessageSwitch({ product, onCloseModal }) {
  const [mode, setMode] = useState("generating");

  return (
    <StyledCheckingMessageSwitch>
      <Header>
        <CheckingMessageModeSwitch mode={mode} onChange={setMode} />
        <Title as="h3">{TITLES[mode]}</Title>
      </Header>
      {mode === "generating" ? (
        <GenerateCheckingMessageForm
          product={product}
          onCloseModal={onCloseModal}
        />
      ) : (
        <CheckingMessageSetup />
      )}
    </StyledCheckingMessageSwitch>
  );
}

export default CheckingMessageSwitch;
