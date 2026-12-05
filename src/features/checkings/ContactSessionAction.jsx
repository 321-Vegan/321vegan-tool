import { useNavigate } from "react-router-dom";
import { HiOutlineEnvelope } from "react-icons/hi2";

import Button from "@/ui/Button";

function ContactSessionAction() {
  const navigate = useNavigate();

  return (
    <Button onClick={() => navigate("/contact-session")}>
      <HiOutlineEnvelope />
      Session de contact
    </Button>
  );
}

export default ContactSessionAction;
