import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

import ButtonIcon from "./ButtonIcon";

import { HiOutlineCheck, HiOutlineClipboardDocument } from "react-icons/hi2";
import styled from "styled-components";

const StyledCopyableText = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
`;

const CopyButton = styled(ButtonIcon)`
  padding: 0.2rem;

  & svg {
    width: 1.8rem;
    height: 1.8rem;
  }
`;

// A text followed by a button copying it, checked for a moment once copied
function CopyableText({ text, title = "Copier" }) {
  const { isCopying, error, copyToClipboard } = useCopyToClipboard();

  return (
    <StyledCopyableText>
      {text}
      <CopyButton
        type="button"
        title={title}
        onClick={() => copyToClipboard(text)}
      >
        {isCopying && !error ? (
          <HiOutlineCheck />
        ) : (
          <HiOutlineClipboardDocument />
        )}
      </CopyButton>
    </StyledCopyableText>
  );
}

export default CopyableText;
