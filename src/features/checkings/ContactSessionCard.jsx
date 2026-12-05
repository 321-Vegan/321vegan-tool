import { useNavigate } from "react-router-dom";

import {
  PRODUCT_STATUSES,
  PRODUCT_STATES,
  PRODUCT_TYPES,
  S3_STORAGE_URL,
} from "@/utils/constants";

import HeaderDetail from "@/ui/HeaderDetail";
import Section from "@/ui/Section";
import DataBox from "@/ui/DataBox";
import ButtonGroup from "@/ui/ButtonGroup";
import ButtonText from "@/ui/ButtonText";
import Button from "@/ui/Button";
import Tag from "@/ui/Tag";
import Modal from "@/ui/Modal";
import DataItem from "@/ui/DataItem";
import NoDataItem from "@/ui/NoDataItem";
import ImageZoom from "@/ui/ImageZoom";

import ProductHistory from "@/features/products/ProductHistory";
import UpdateProductForm from "@/features/products/UpdateProductForm";
import { useProductByEan } from "@/features/products/useProductByEan";
import CreateCheckingForm from "./CreateCheckingForm";
import CheckingTable from "./CheckingTable";
import GenerateCheckingMessage from "./GenerateCheckingMessage";

import { PiPlant } from "react-icons/pi";
import { HiOutlineCheckCircle, HiOutlineForward } from "react-icons/hi2";

import styled from "styled-components";

const ProductDataBox = styled(DataBox)`
  & > section:last-child {
    padding-top: 0;
    padding-bottom: 4rem;
  }
`;

const SmallBox = styled.div`
  font-size: 1.4rem;
`;

const InfoBox = styled.div`
  display: grid;
  grid-template-areas:
    "state status type"
    "name name brand"
    "description description description"
    "problem problem problem"
    "img img img";
  gap: 4rem;

  & div:first-child {
    grid-area: state;
  }
  & div:nth-child(2) {
    grid-area: status;
  }
  & div:nth-child(3) {
    grid-area: type;
  }
  & div:nth-child(4) {
    grid-area: name;
  }
  & div:nth-child(5) {
    grid-area: brand;
  }
  & div:nth-child(6) {
    grid-area: description;
  }
  & div:nth-child(7) {
    grid-area: problem;
  }

  & div:last-child {
    grid-area: img;
  }
`;

// Card shown for each product during a contact session.
// Same layout as the product detail page, with the session actions on top.
function ContactSessionCard({ product, onClose }) {
  const navigate = useNavigate();
  // Live product data: the snapshot taken at session start never changes,
  // but the detail query is invalidated on every product update.
  const { product: freshProduct } = useProductByEan(product.ean);
  const displayed = freshProduct || product;
  const {
    id: productId,
    ean,
    name,
    brand,
    status,
    state,
    product_type,
    description,
    problem_description,
    image,
    checkings,
  } = displayed;

  return (
    <ProductDataBox>
      <HeaderDetail type={PRODUCT_STATUSES[status]?.color || "grey"}>
        <div>
          <PiPlant />
          <p>
            Ean <span>{ean}</span>
          </p>
        </div>

        <SmallBox>
          <p>Session de contact des marques</p>
        </SmallBox>
      </HeaderDetail>

      <Section>
        <InfoBox>
          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="État :"
            type="horizontal"
          >
            <Tag type={PRODUCT_STATES[state]?.color}>
              {PRODUCT_STATES[state]?.label}
            </Tag>
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Statut :"
            type="horizontal"
          >
            <Tag type={PRODUCT_STATUSES[status]?.color}>
              {PRODUCT_STATUSES[status]?.label}
            </Tag>
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Type :"
            type="horizontal"
          >
            <Tag type={PRODUCT_TYPES[product_type]?.color}>
              {PRODUCT_TYPES[product_type]?.label}
            </Tag>
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Dénomination :"
            type="horizontal"
          >
            {name || <NoDataItem>--</NoDataItem>}
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Marque :"
            type="horizontal"
          >
            {brand ? (
              <ButtonText onClick={() => navigate(`/brands/${brand.id}`)}>
                {brand.name}
              </ButtonText>
            ) : (
              <NoDataItem>--</NoDataItem>
            )}
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Description :"
            type="horizontal"
          >
            {description || <NoDataItem>--</NoDataItem>}
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Problèmes :"
            type="horizontal"
          >
            {problem_description || <NoDataItem>--</NoDataItem>}
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Photo :"
            type="horizontal"
          >
            {image ? (
              <ImageZoom
                src={`${S3_STORAGE_URL}/${image}`}
                height={40}
                width={80}
              />
            ) : (
              <NoDataItem>--</NoDataItem>
            )}
          </DataItem>
        </InfoBox>
      </Section>

      {checkings?.length > 0 && (
        <Section>
          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Prises de contact :"
            type="vertical"
          >
            <CheckingTable checkings={checkings} product={displayed} />
          </DataItem>
        </Section>
      )}

      <Section>
        <DataItem
          icon={<HiOutlineCheckCircle />}
          label="Historique :"
          type="vertical"
        >
          <ProductHistory productId={productId} />
        </DataItem>
      </Section>

      <Section>
        <Modal>
          <ButtonGroup $variation="end">
            <Modal.Open opens="edit">
              <Button $variation="secondary">Modifier le produit</Button>
            </Modal.Open>
            <Modal.Open opens="generate-message">
              <Button>Générer un message</Button>
            </Modal.Open>
            {brand?.root_contact_form_url && (
              <a
                href={brand.root_contact_form_url}
                target="_blank"
                rel="noreferrer"
              >
                <Button $variation="secondary">Ouvrir le formulaire</Button>
              </a>
            )}
            <Modal.Open opens="register-contact">
              <Button $variation="warning">
                Enregistrer une prise de contact <HiOutlineForward />
              </Button>
            </Modal.Open>
          </ButtonGroup>

          <Modal.Window name="generate-message">
            <GenerateCheckingMessage product={displayed} />
          </Modal.Window>

          <Modal.Window name="register-contact">
            <CreateCheckingForm product={displayed} onCloseModal={onClose} />
          </Modal.Window>

          <Modal.Window name="edit">
            <UpdateProductForm productToUpdate={displayed} />
          </Modal.Window>
        </Modal>
      </Section>
    </ProductDataBox>
  );
}

export default ContactSessionCard;
