import Row from "@/ui/Row";
import Heading from "@/ui/Heading";
import ContactSessionTool from "@/features/checkings/ContactSessionTool";
import ContactViewSwitch from "@/features/checkings/ContactViewSwitch";

import { HiOutlineEnvelope } from "react-icons/hi2";

function ContactSession() {
  return (
    <>
      <Row type="horizontal">
        <Heading as="h1">
          <HiOutlineEnvelope /> Session de contact
        </Heading>
        <ContactViewSwitch />
      </Row>

      <ContactSessionTool />
    </>
  );
}

export default ContactSession;
