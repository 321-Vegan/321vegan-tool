import { HiOutlineShoppingCart } from "react-icons/hi2";

import RetailChainForm from "@/features/retail-chains/RetailChainForm";
import RetailChainTable from "@/features/retail-chains/RetailChainTable";
import AddAction from "@/ui/AddAction";
import Heading from "@/ui/Heading";
import ListOperations from "@/ui/ListOperations";
import Row from "@/ui/Row";

function RetailChains() {
  return (
    <>
      <Row type="horizontal">
        <Heading as="h1">
          <HiOutlineShoppingCart /> Enseignes
        </Heading>
        <ListOperations>
          <AddAction
            id="retail-chain-create-form"
            formComponent={<RetailChainForm />}
          />
        </ListOperations>
      </Row>

      <RetailChainTable />
    </>
  );
}

export default RetailChains;
