import { useMemo, useState } from "react";
import { evaluate } from "@/utils/helpers";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { useCurrentUserContext } from "@/contexts/CurrentUserContext";

import Row from "@/ui/Row";
import ButtonGroup from "@/ui/ButtonGroup";
import Button from "@/ui/Button";
import Radios from "@/ui/Radios";
import Textarea from "@/ui/Textarea";
import MailtoLink from "@/ui/MailtoLink";
import SpinnerMini from "@/ui/SpinnerMini";

import { HiOutlineCheck, HiOutlineClipboardDocument } from "react-icons/hi2";

import styled from "styled-components";
import { createMailGenerator } from "./MailGenerator";

const StyledGenerateCheckingMessageForm = styled.div`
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

// The copy button floats over the textarea, in the bottom-right corner with
// a light offset.
const CopyPosition = styled.div`
  position: absolute;
  bottom: 1.2rem;
  right: 2rem;
`;

const Error = styled.span`
  font-size: 1.4rem;
  color: var(--color-red-700);
`;

// The shared Button has no disabled style of its own: without this override,
// the mail button would keep its full primary look while inactive.
const MailButton = styled(Button)`
  &:disabled {
    color: var(--color-grey-500);
    background-color: var(--color-grey-200);
    cursor: not-allowed;
  }
`;

const PLACEHOLDERS = {
  fr: { NAME: "[NOM DU PRODUIT]", PROBLEM_DESCRIPTION: "[PROBLÈMES]" },
  en: { NAME: "[PRODUCT NAME]", PROBLEM_DESCRIPTION: "[ISSUES]" },
};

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

// Copy button floating at the bottom-right of the textarea.
function CopyButton({ body, error, isCopying, isCopied, onCopy }) {
  return (
    <CopyPosition>
      <Button
        $variation="secondary"
        $size="small"
        disabled={!body || isCopying || error}
        onClick={onCopy}
      >
        {isCopying ? (
          <SpinnerMini />
        ) : isCopied ? (
          <HiOutlineCheck />
        ) : (
          <HiOutlineClipboardDocument />
        )}
      </Button>
    </CopyPosition>
  );
}

function GenerateCheckingMessageForm({ product, onCloseModal }) {
  const [body, setBody] = useState("");
  const [subject, setSubject] = useState("");
  const [language, setLanguage] = useState("fr");
  const [template, setTemplate] = useState(null);
  const { isCopying, isCopied, error, copyToClipboard } = useCopyToClipboard();
  const { currentUser } = useCurrentUserContext();
  const { name, ean, problem_description, brand } = product;

  // MailGenerator
  const generator = useMemo(() => {
    const g = createMailGenerator();
    g.loadConfig()
    return g;
  }, []);

  function getData(lang) {
    return {
      NAME: name || PLACEHOLDERS[lang].NAME,
      EAN: ean,
      PROBLEM_DESCRIPTION:
        problem_description?.toLowerCase() ||
        PLACEHOLDERS[lang].PROBLEM_DESCRIPTION,
        USERNAME: currentUser.nickname
    };
  }

  function generate(lang, tpl) {
    if (!tpl) return;
    const new_contents = generator.generate({lang: lang, problemType: tpl, ...getData(lang)})
    
    setBody(new_contents.body)
    setSubject(new_contents.subject)
  }

  function handleGenerate(value) {
    setTemplate(value);
    generate(language, value);
  }

  function handleLanguageChange(value) {
    setLanguage(value);
    generate(value, template);
  }

  function handleCopy() {
    copyToClipboard(body);
  }

  return (
    <StyledGenerateCheckingMessageForm>
      <p>
        Cliquez sur le bouton correspondant au besoin pour générer le message.
      </p>
      <Row type="horizontal">
        <Radios id="template" onChange={handleGenerate}>
          <Radios.RadioButton
            color="indigo"
            value="simpleProblem"
            disabled={isCopying}
          >
            Pour un ingrédient
          </Radios.RadioButton>
          <Radios.RadioButton
            color="indigo"
            value="multiProblem"
            disabled={isCopying}
          >
            Pour des ingrédients
          </Radios.RadioButton>
          <Radios.RadioButton
            color="indigo"
            value="processProblem"
            disabled={isCopying}
          >
            Pour le processus
          </Radios.RadioButton>
        </Radios>
      </Row>

      <Row type="vertical">
        <TextareaWrapper>
          {template !== null && (
            <>
              <LanguagePicker
                onChange={handleLanguageChange}
                disabled={isCopying}
              />
              <CopyButton
                body={body}
                error={error}
                isCopying={isCopying}
                isCopied={isCopied}
                onCopy={handleCopy}
              />
            </>
          )}
          <TextareaBody
            id="result"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            disabled={isCopying}
          />
        </TextareaWrapper>
        {error && <Error>{error}</Error>}
      </Row>
      <ButtonGroup $variation="center">
        <MailtoLink
          email={brand?.root_email || ""}
          subject={subject}
          body={body}
        >
          <MailButton
            disabled={!body || isCopying}
            onClick={() => onCloseModal?.()}
          >
            Ouvrir le client Mail
          </MailButton>
        </MailtoLink>
        {brand?.root_contact_form_url && (
          <a
            href={brand.root_contact_form_url}
            target="_blank"
            rel="noreferrer"
          >
            <Button disabled={isCopying}>Ouvrir le formulaire</Button>
          </a>
        )}
      </ButtonGroup>
    </StyledGenerateCheckingMessageForm>
  );
}

export default GenerateCheckingMessageForm;
