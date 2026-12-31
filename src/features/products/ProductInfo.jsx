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

import HeaderDetail from "@/ui/HeaderDetail";
import DataBox from "@/ui/DataBox";
import Card from "@/ui/Card";
import Heading from "@/ui/Heading";
import DataList from "@/ui/DataList";
import ButtonText from "@/ui/ButtonText";
import CopyableText from "@/ui/CopyableText";
import Tag from "@/ui/Tag";
import YesNoTag from "@/ui/YesNoTag";
import NoDataItem from "@/ui/NoDataItem";
import ImageZoom from "@/ui/ImageZoom";

import ProductHistory from "./ProductHistory";
import CheckingTable from "@/features/checkings/CheckingTable";
import RegisterProductAdmonition from "./RegisterProductAdmonition";
import BrandParent from "@/features/brands/BrandParent";

import { PiPlant } from "react-icons/pi";

import styled from "styled-components";

const StyledProductInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2.4rem;
`;

const SmallBox = styled.div`
  font-size: 1.4rem;
`;

// Two cards a row on wide screens, one on narrow ones
const Cards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(44rem, 1fr));
  gap: 2.4rem;
`;

const WideCard = styled(Card)`
  grid-column: 1 / -1;
`;

const Photos = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
  gap: 2.4rem;
`;

const Photo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const PhotoLabel = styled.p`
  font-weight: 500;
  color: var(--color-grey-500);
`;

const ContactFormLink = styled.a`
  color: var(--color-brand-600);
  text-decoration: underline;
`;

function formatDay(date) {
  return isToday(new Date(date))
    ? " Aujourd'hui"
    : formatDate(date, " dd/MM/yyyy");
}

function ProductPhoto({ label, path }) {
  return (
    <Photo>
      <PhotoLabel>{label}</PhotoLabel>
      {path ? (
        <ImageZoom src={`${S3_STORAGE_URL}/${path}`} height={32} />
      ) : (
        <NoDataItem>Aucune photo</NoDataItem>
      )}
    </Photo>
  );
}

// Everything known about a product: its fields, the brand contacts, the
// contact requests and the edit history. Shared by the product detail page
// and the brand contact session.
function ProductInfo({ product }) {
  const navigate = useNavigate();
  const { hasAccess } = useCurrentUserContext();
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
    is_bio,
    retail_chains,
    image,
    brand_answer,
  } = product;

  return (
    <StyledProductInfo>
      <DataBox>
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
      </DataBox>

      <Cards>
        <Card>
          <Heading as="h3">Produit</Heading>
          <DataList>
            <DataList.Item label="Dénomination">{name}</DataList.Item>
            <DataList.Item label="Marque">
              {brand && (
                <>
                  {isContributor ? (
                    <ButtonText onClick={() => navigate(`/brands/${brand.id}`)}>
                      {brand.name}
                    </ButtonText>
                  ) : (
                    brand.name
                  )}
                  <BrandParent parent={brand.parent} />
                </>
              )}
            </DataList.Item>
            <DataList.Item label="Type">
              <Tag type={PRODUCT_TYPES[product_type].color}>
                {PRODUCT_TYPES[product_type].label}
              </Tag>
            </DataList.Item>
            <DataList.Item label="Description">{description}</DataList.Item>
            <DataList.Item label="Bio" empty="À renseigner">
              {is_bio != null && <YesNoTag value={is_bio} />}
            </DataList.Item>
            <DataList.Item label="Enseignes" empty="À renseigner">
              {retail_chains?.map(({ name }) => name).join(", ")}
            </DataList.Item>
            <DataList.Item label="Créé depuis OpenFoodFacts">
              <YesNoTag value={created_from_off} />
            </DataList.Item>
          </DataList>
        </Card>

        <Card>
          <Heading as="h3">Vérification</Heading>
          <DataList>
            <DataList.Item label="État">
              <Tag type={PRODUCT_STATES[state].color}>
                {PRODUCT_STATES[state].label}
              </Tag>
            </DataList.Item>
            <DataList.Item label="Statut">
              <Tag type={PRODUCT_STATUSES[status].color}>
                {PRODUCT_STATUSES[status].label}
              </Tag>
            </DataList.Item>
            <DataList.Item label="Problèmes">
              {problem_description}
            </DataList.Item>
            <DataList.Item label="Ancienne recette non vegan">
              <YesNoTag value={has_non_vegan_old_receipe} type="orange" />
            </DataList.Item>
            <DataList.Item label="Agriculture biodynamique">
              <YesNoTag value={biodynamic} type="orange" />
            </DataList.Item>
          </DataList>
        </Card>

        {isContributor && (
          <Card>
            <Heading as="h3">Contact de la marque</Heading>
            <RegisterProductAdmonition brand={brand} />
            <DataList>
              <DataList.Item label="Email" empty="Email inconnu">
                {brand?.root_email && (
                  <CopyableText
                    text={brand.root_email}
                    title="Copier l'email"
                  />
                )}
              </DataList.Item>
              <DataList.Item
                label="Formulaire de contact"
                empty="Formulaire de contact inconnu"
              >
                {brand?.root_contact_form_url && (
                  <ContactFormLink
                    href={brand.root_contact_form_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {brand.root_contact_form_url}
                  </ContactFormLink>
                )}
              </DataList.Item>
            </DataList>
          </Card>
        )}

        <Card>
          <Heading as="h3">Photos</Heading>
          <Photos>
            <ProductPhoto label="Produit" path={image} />
            <ProductPhoto label="Réponse de la marque" path={brand_answer} />
          </Photos>
        </Card>

        <WideCard>
          <Heading as="h3">Prises de contact</Heading>
          <CheckingTable checkings={checkings} product={product} />
        </WideCard>

        {isContributor && (
          <WideCard>
            <Heading as="h3">Historique</Heading>
            <ProductHistory productId={productId} />
          </WideCard>
        )}
      </Cards>
    </StyledProductInfo>
  );
}

export default ProductInfo;
