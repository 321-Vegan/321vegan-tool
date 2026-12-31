import { useState } from "react";
import { HiPencil, HiTrash } from "react-icons/hi2";

import { useDeleteRetailChain } from "./useDeleteRetailChain";
import { useRetailChains } from "./useRetailChains";
import RetailChainForm from "./RetailChainForm";

import ConfirmAction from "@/ui/ConfirmAction";
import Input from "@/ui/Input";
import Menus from "@/ui/Menus";
import Modal from "@/ui/Modal";
import NoDataItem from "@/ui/NoDataItem";
import Spinner from "@/ui/Spinner";
import Table from "@/ui/Table";

function RetailChainTableRow({ retailChain }) {
  const { isDeleting, deleteRetailChain } = useDeleteRetailChain();
  const { id, name, aliases, shop_count, product_count } = retailChain;

  return (
    <Table.Row>
      <strong>{name}</strong>
      {aliases.length ? (
        <span>{aliases.join(", ")}</span>
      ) : (
        <NoDataItem>Aucun</NoDataItem>
      )}
      <span>{shop_count}</span>
      <span>{product_count}</span>

      <Modal>
        <Menus.Menu>
          <Menus.Toggle id={id} />
          <Menus.List id={id}>
            <Modal.Open opens="edit">
              <Menus.Button icon={<HiPencil />}>Éditer</Menus.Button>
            </Modal.Open>
            <Modal.Open opens="delete">
              <Menus.Button icon={<HiTrash />}>Supprimer</Menus.Button>
            </Modal.Open>
          </Menus.List>
        </Menus.Menu>

        <Modal.Window name="edit">
          <RetailChainForm retailChain={retailChain} />
        </Modal.Window>
        <Modal.Window name="delete">
          <ConfirmAction
            variation="delete"
            title={`Supprimer l'enseigne « ${name} » ?`}
            message="Ses magasins sont conservés, sans enseigne. La suppression est définitive."
            onConfirm={() => deleteRetailChain(id)}
            disabled={isDeleting}
          />
        </Modal.Window>
      </Modal>
    </Table.Row>
  );
}

function RetailChainTable() {
  const { isPending, retailChains } = useRetailChains();
  const [search, setSearch] = useState("");

  if (isPending) return <Spinner />;

  const term = search.trim().toLowerCase();
  const matches = retailChains.filter(({ name, aliases }) =>
    [name, ...aliases].some((text) => text.toLowerCase().includes(term)),
  );

  return (
    <Menus>
      <Input
        type="search"
        aria-label="Rechercher une enseigne"
        placeholder="Rechercher une enseigne..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <Table columns="1.6fr 3fr 1fr 1fr 3.2rem">
        <Table.Header>
          <div>Enseigne</div>
          <div>Autres noms reconnus</div>
          <div>Magasins</div>
          <div>Produits</div>
          <div></div>
        </Table.Header>
        <Table.Body
          data={matches}
          render={(retailChain) => (
            <RetailChainTableRow
              key={retailChain.id}
              retailChain={retailChain}
            />
          )}
        />
      </Table>
    </Menus>
  );
}

export default RetailChainTable;
