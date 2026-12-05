import Row from "@/ui/Row";
import Heading from "@/ui/Heading";
import ContactSessionTool from "@/features/checkings/ContactSessionTool";

import { HiOutlineEnvelope } from "react-icons/hi2";

function ContactSession() {
  return (
    <>
      <Row type="horizontal">
        <Heading as="h1">
          <HiOutlineEnvelope /> Session de contact
        </Heading>
      </Row>

      <ContactSessionTool />
    </>
  );
}

export default ContactSession;
