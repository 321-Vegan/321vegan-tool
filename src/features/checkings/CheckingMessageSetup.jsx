import { useMemo, useState } from "react";
import { useCurrentUserContext } from "@/contexts/CurrentUserContext";

import Row from "@/ui/Row";
import ButtonGroup from "@/ui/ButtonGroup";
import Button from "@/ui/Button";
import Radios from "@/ui/Radios";
import Textarea from "@/ui/Textarea";

import styled from "styled-components";
import { createMailGenerator } from "./MailGenerator";

const StyledCheckingMessageSetup = styled.div`
  width: 40rem;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;

  & p {
    color: var(--color-grey-500);
    margin-bottom: 1.2rem;
  }
`;

const TextareaBody = styled(Textarea)`
  height: 20rem;
  min-height: 18rem;
  resize: vertical;

  /* Scrollbar: transparent track, brand-colored thumb. The thumb carries a
     transparent border (clipped to the padding box) so it stays inset from
     the edges and never overlaps the language selector at the top-right. */
  scrollbar-width: thin;
  scrollbar-color: var(--color-brand-600) transparent;

  &::-webkit-scrollbar {
    width: 0.8rem;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background-color: var(--color-brand-600);
    border-radius: var(--border-radius-lg);
    border: 0.2rem solid transparent;
    background-clip: padding-box;
  }
`;

const TextareaWrapper = styled.div`
  position: relative;
`;

// The language selector floats over the textarea: the wrapper is relative and
// the selector absolute, so the flags stay at the top-right corner even when
// the textarea content scrolls.
const LanguagePosition = styled.div`
  position: absolute;
  top: 0.8rem;
  right: 1.2rem;
`;


const Message = styled.span`
  display: block;
  min-height: 1.4em;
  text-align: center;
  color: ${({ $type }) =>
    $type === "error" ? "var(--color-red-700)" : "var(--color-green-700)"};
  visibility: ${({ children }) => (children?.trim() ? "visible" : "hidden")};
`;

const TextField = styled.div`
  position: relative;
  margin: 1rem auto 0;
  width: 100%;

  label {
    position: absolute;
    top: -0.9rem;
    left: 0.6rem;
    padding: 0 0.4rem;
    background: var(--color-grey-0);
    color: var(--color-grey-700);
    font-size: 1.3rem;
  }

  input {
    width: 50%;
    box-sizing: border-box;
    padding: 1rem 1.2rem;
    font: inherit;
    color: inherit;
    background: var(--color-grey-0);
    border: 1px solid var(--color-grey-300);
    border-radius: var(--border-radius-sm);
  }
  input#subject {
    width: 100%;
  }
`;

// Language selector floating at the top-right of the textarea.
function LanguagePicker({ onChange, disabled }) {
  return (
    <LanguagePosition>
      <Radios id="language" segmented defaultValue="fr" onChange={onChange}>
        <Radios.RadioButton color="brand" value="fr" disabled={disabled}>
          🇫🇷
        </Radios.RadioButton>
        <Radios.RadioButton color="brand" value="en" disabled={disabled}>
          🇬🇧
        </Radios.RadioButton>
      </Radios>
    </LanguagePosition>
  );
}

function CheckingMessageSetup() {
  const [body, setBody] = useState("");
  const [subject, setSubject] = useState("");
  const [username, setUsername] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [language, setLanguage] = useState("fr");
  const [template, setTemplate] = useState(null);
  const { currentUser } = useCurrentUserContext();

  // MailGenerator
  const generator = useMemo(() => {
    const g = createMailGenerator();
    g.loadConfig()
    let signature = g.getConfig().signature;
    if (!signature) {
      g.saveConfig({ signature: currentUser.nickname });
      signature = currentUser.nickname;
    }
    setUsername(signature);
    return g;
  }, []);

  function saveChanges() {
    try {
      console.log(username)
      generator.saveConfig({
        signature: username,
        subject: {
          [language]: subject
        },
        body: {
          [language]: {
            [template]: body
          }
        }
      });
      setError(null)
      setSuccess("Vos modifications ont bien été enregistrées!")
      setTimeout(() => {
        setSuccess(null)
      }, 3000);
    } catch (e) {
      setError(e.message);
      setSuccess(null)
      console.error(e)
    }
  }

  function generate(lang, tpl) {
    if (!tpl) return;
    const content = generator.getConfig()

    setBody(content.body[lang][tpl])
    setSubject(content.subject[lang])
  }

  function handleGenerate(value) {
    setTemplate(value);
    generate(language, value);
  }

  function handleLanguageChange(value) {
    setLanguage(value);
    generate(value, template);
  }

  return (
    <StyledCheckingMessageSetup>
      <p>
        Cliquez sur le bouton correspondant au besoin pour modifier le message.
      </p>
      <Row type="horizontal">
        <Radios id="template" onChange={handleGenerate}>
          <Radios.RadioButton
            color="indigo"
            value="simpleProblem"
          >
            Pour un ingrédient
          </Radios.RadioButton>
          <Radios.RadioButton
            color="indigo"
            value="multiProblem"
          >
            Pour des ingrédients
          </Radios.RadioButton>
          <Radios.RadioButton
            color="indigo"
            value="processProblem"
          >
            Pour le processus
          </Radios.RadioButton>
        </Radios>
      </Row>

      <Row type="vertical">
        <TextField>
          <label htmlFor="username">Objet de l'email</label>
          <input
            type="text"
            id="subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </TextField>
        <TextareaWrapper>
          {template !== null && (
            <>
              <LanguagePicker
                onChange={handleLanguageChange}
              />
            </>
          )}
          <TextareaBody
            id="result"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </TextareaWrapper>

        <TextField>
          <label htmlFor="username">Signature</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </TextField>
        <Message $type={error ? "error" : "success"}>
          {error || success || "\u00A0"}
        </Message>
      </Row>
      <ButtonGroup $variation="center">
        <Button onClick={() => saveChanges()}>
          Valider ces modifications
        </Button>
      </ButtonGroup>
    </StyledCheckingMessageSetup>
  );
}

export default CheckingMessageSetup;
