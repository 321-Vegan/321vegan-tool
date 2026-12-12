import { useState } from "react";
import { evaluate } from "@/utils/helpers";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { useCurrentUserContext } from "@/contexts/CurrentUserContext";

import Row from "@/ui/Row";
import ButtonGroup from "@/ui/ButtonGroup";
import Button from "@/ui/Button";
import Radios from "@/ui/Radios";
import Textarea from "@/ui/Textarea";
import MailtoLink from "@/ui/MailtoLink";
import Heading from "@/ui/Heading";
import SpinnerMini from "@/ui/SpinnerMini";

import { HiOutlineCheck, HiOutlineClipboardDocument } from "react-icons/hi2";

import styled from "styled-components";

const StyledGenerateCheckingMessage = styled.div`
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

const TEMPLATES = {
  fr: {
    simpleProblem: `Bonjour,\n\nJe souhaiterais savoir si le produit {{ NAME }} (code-barres {{ EAN }}) est adapté à un régime alimentaire végétalien.\nEn effet, il contient l'ingrédient suivant : "{{ PROBLEM_DESCRIPTION }}", un composant pouvant être d’origine animale ou végétale.\nPouvez-vous, s'il vous plait, m'indiquer s'il est d'origine animale ou non ?\n\nMerci d'avance pour votre retour.\n\nCordialement,\n{{ USERNAME }}`,
    multiProblem: `Bonjour,\n\nJe souhaiterais savoir si le produit {{ NAME }} (code-barres {{ EAN }}) est adapté à un régime alimentaire végétalien.\nEn effet, il contient les ingrédients suivants : "{{ PROBLEM_DESCRIPTION }}", des composants pouvant être d’origine animale ou végétale.\nPouvez-vous, s'il vous plait, m'indiquer s'ils sont d'origine animale ou non ?\n\nMerci d'avance pour votre retour.\n\nCordialement,\n{{ USERNAME }}`,
    processProblem: `Bonjour,\n\nJe souhaite savoir si le produit {{ NAME }} (code-barres {{ EAN }}) est adapté à un régime alimentaire végétalien.\nMa question porte sur le procédé utilisé pour {{ PROBLEM_DESCRIPTION }}.\nCe procédé implique-t-il l’utilisation d’animaux ou de sous-produits d’origine animale ?\n\nMerci par avance pour votre retour.\n\nCordialement,\n{{ USERNAME }}`,
  },
  en: {
    simpleProblem: `Hello,\n\nI would like to know whether the product {{ NAME }} (barcode {{ EAN }}) is suitable for a vegan diet.\nIt contains the following ingredient: "{{ PROBLEM_DESCRIPTION }}", which can be of either animal or plant origin.\nCould you please let me know whether it is of animal origin or not?\n\nThank you in advance for your reply.\n\nKind regards,\n{{ USERNAME }}`,
    multiProblem: `Hello,\n\nI would like to know whether the product {{ NAME }} (barcode {{ EAN }}) is suitable for a vegan diet.\nIt contains the following ingredients: "{{ PROBLEM_DESCRIPTION }}", which can be of either animal or plant origin.\nCould you please let me know whether they are of animal origin or not?\n\nThank you in advance for your reply.\n\nKind regards,\n{{ USERNAME }}`,
    processProblem: `Hello,\n\nI would like to know whether the product {{ NAME }} (barcode {{ EAN }}) is suitable for a vegan diet.\nMy question concerns the process used for {{ PROBLEM_DESCRIPTION }}.\nDoes this process involve the use of animals or animal by-products?\n\nThank you in advance for your reply.\n\nKind regards,\n{{ USERNAME }}`,
  },
};

const SUBJECTS = {
  fr: "Demande concernant le produit {{ NAME }} code barre : {{ EAN }}",
  en: "Request regarding the product {{ NAME }} barcode: {{ EAN }}",
};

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

function GenerateCheckingMessage({ product, onCloseModal }) {
  const [body, setBody] = useState("");
  const [language, setLanguage] = useState("fr");
  const [template, setTemplate] = useState(null);
  const { isCopying, isCopied, error, copyToClipboard } = useCopyToClipboard();
  const { currentUser } = useCurrentUserContext();
  const { name, ean, problem_description, brand } = product;

  function getData(lang) {
    return {
      NAME: name || PLACEHOLDERS[lang].NAME,
      EAN: ean,
      PROBLEM_DESCRIPTION:
        problem_description?.toLowerCase() ||
        PLACEHOLDERS[lang].PROBLEM_DESCRIPTION,
      USERNAME: currentUser.nickname,
    };
  }

  function generate(lang, tpl) {
    if (!tpl) return;
    setBody(evaluate(TEMPLATES[lang][tpl], getData(lang)));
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
    <StyledGenerateCheckingMessage>
      <Heading as="h3">Générer un message de contact</Heading>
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
          subject={evaluate(SUBJECTS[language], getData(language))}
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
    </StyledGenerateCheckingMessage>
  );
}

export default GenerateCheckingMessage;
