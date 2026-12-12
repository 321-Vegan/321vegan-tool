import { useNavigate } from "react-router-dom";
import { isToday } from "date-fns";

import { formatDate } from "@/utils/helpers";
import {
  PRODUCT_STATUSES,
  PRODUCT_STATES,
  PRODUCT_TYPES,
  S3_STORAGE_URL,
} from "@/utils/constants";
import { useCurrentUserContext } from "@/contexts/CurrentUserContext";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

import HeaderDetail from "@/ui/HeaderDetail";
import Section from "@/ui/Section";
import DataBox from "@/ui/DataBox";
import ButtonText from "@/ui/ButtonText";
import ButtonIcon from "@/ui/ButtonIcon";
import Tag from "@/ui/Tag";
import DataItem from "@/ui/DataItem";
import NoDataItem from "@/ui/NoDataItem";
import ImageZoom from "@/ui/ImageZoom";

import ProductHistory from "./ProductHistory";
import CheckingTable from "@/features/checkings/CheckingTable";
import BrandParent from "@/features/brands/BrandParent";

import { PiPlant } from "react-icons/pi";
import {
  HiOutlineCheck,
  HiOutlineCheckCircle,
  HiOutlineClipboardDocument,
} from "react-icons/hi2";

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
    "off off off"
    "name name brand"
    ${(props) => props.$withContact && `"email email form"`}
    "description description description"
    "old old biodynamic"
    "problem problem problem"
    "img img img"
    "answer answer answer";
  gap: 4rem;

  & > :last-child {
    padding-bottom: 4rem;
  }
`;

const BrandEmail = styled.span`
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

const ContactFormLink = styled.a`
  color: var(--color-brand-600);
  text-decoration: underline;
  overflow-wrap: anywhere;
`;

function formatDay(date) {
  return isToday(new Date(date))
    ? " Aujourd'hui"
    : formatDate(date, " dd/MM/yyyy");
}

// Everything known about a product: its fields, the brand contacts, the
// contact requests and the edit history. Shared by the product detail page
// and the brand contact session.
function ProductInfo({ product }) {
  const navigate = useNavigate();
  const { hasAccess } = useCurrentUserContext();
  const { isCopying, error: copyError, copyToClipboard } = useCopyToClipboard();
  const isContributor = hasAccess("contributor");

  const {
    id: productId,
    created_at,
    updated_at,
    ean,
    name,
    brand,
    status,
    state,
    product_type,
    description,
    problem_description,
    created_from_off,
    checkings,
    has_non_vegan_old_receipe,
    biodynamic,
    image,
    brand_answer,
  } = product;

  return (
    <ProductDataBox>
      <HeaderDetail type={PRODUCT_STATUSES[status].color}>
        <div>
          <PiPlant />
          <p>
            Ean <span>{ean}</span>
          </p>
        </div>

        <SmallBox>
          <p>Ajouté le :{formatDay(created_at)}</p>
          <p>Modifié le :{formatDay(updated_at)}</p>
        </SmallBox>
      </HeaderDetail>

      <Section>
        <InfoBox $withContact={isContributor}>
          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="État :"
            type="horizontal"
            area="state"
          >
            <Tag type={PRODUCT_STATES[state].color}>
              {PRODUCT_STATES[state].label}
            </Tag>
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Statut :"
            type="horizontal"
            area="status"
          >
            <Tag type={PRODUCT_STATUSES[status].color}>
              {PRODUCT_STATUSES[status].label}
            </Tag>
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Type :"
            type="horizontal"
            area="type"
          >
            <Tag type={PRODUCT_TYPES[product_type].color}>
              {PRODUCT_TYPES[product_type].label}
            </Tag>
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Créé depuis OpenFoodFacts :"
            type="horizontal"
            area="off"
          >
            <Tag type={created_from_off ? "green" : "red"}>
              {created_from_off ? "OUI" : "NON"}
            </Tag>
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Dénomination :"
            type="horizontal"
            area="name"
          >
            {name || <NoDataItem>--</NoDataItem>}
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Marque :"
            type="horizontal"
            area="brand"
          >
            {brand ? (
              <div>
                {isContributor ? (
                  <ButtonText onClick={() => navigate(`/brands/${brand.id}`)}>
                    {brand.name}
                  </ButtonText>
                ) : (
                  brand.name
                )}
                <BrandParent parent={brand.parent} />
              </div>
            ) : (
              <NoDataItem>--</NoDataItem>
            )}
          </DataItem>

          {isContributor && (
            <>
              <DataItem
                icon={<HiOutlineCheckCircle />}
                label="Email :"
                type="horizontal"
                area="email"
              >
                {brand?.root_email ? (
                  <BrandEmail>
                    {brand.root_email}
                    <CopyButton
                      type="button"
                      title="Copier l'email"
                      onClick={() => copyToClipboard(brand.root_email)}
                    >
                      {isCopying && !copyError ? (
                        <HiOutlineCheck />
                      ) : (
                        <HiOutlineClipboardDocument />
                      )}
                    </CopyButton>
                  </BrandEmail>
                ) : (
                  <NoDataItem>Email inconnu</NoDataItem>
                )}
              </DataItem>

              <DataItem
                icon={<HiOutlineCheckCircle />}
                label="Formulaire de contact :"
                type="horizontal"
                area="form"
              >
                {brand?.root_contact_form_url ? (
                  <ContactFormLink
                    href={brand.root_contact_form_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {brand.root_contact_form_url}
                  </ContactFormLink>
                ) : (
                  <NoDataItem>Formulaire de contact inconnu</NoDataItem>
                )}
              </DataItem>
            </>
          )}

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Description :"
            type="horizontal"
            area="description"
          >
            {description || <NoDataItem>--</NoDataItem>}
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="A une ancienne recette non vegan ?"
            type="horizontal"
            area="old"
          >
            <Tag type={has_non_vegan_old_receipe ? "orange" : "red"}>
              {has_non_vegan_old_receipe ? "OUI" : "NON"}
            </Tag>
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Agriculture biodynamique ?"
            type="horizontal"
            area="biodynamic"
          >
            <Tag type={biodynamic ? "orange" : "red"}>
              {biodynamic ? "OUI" : "NON"}
            </Tag>
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Problèmes :"
            type="horizontal"
            area="problem"
          >
            {problem_description || <NoDataItem>--</NoDataItem>}
          </DataItem>

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Photo :"
            type="horizontal"
            area="img"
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

          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Réponse de la marque :"
            type="horizontal"
            area="answer"
          >
            {brand_answer ? (
              <ImageZoom
                src={`${S3_STORAGE_URL}/${brand_answer}`}
                height={40}
                width={80}
              />
            ) : (
              <NoDataItem>--</NoDataItem>
            )}
          </DataItem>
        </InfoBox>
      </Section>

      <Section>
        <DataItem
          icon={<HiOutlineCheckCircle />}
          label="Prises de contact :"
          type="vertical"
        >
          <CheckingTable checkings={checkings} product={product} />
        </DataItem>
      </Section>

      {isContributor && (
        <Section>
          <DataItem
            icon={<HiOutlineCheckCircle />}
            label="Historique :"
            type="vertical"
          >
            <ProductHistory productId={productId} />
          </DataItem>
        </Section>
      )}
    </ProductDataBox>
  );
}

export default ProductInfo;
