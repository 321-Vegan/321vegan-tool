import Admonition from "@/ui/Admonition";

function RegisterProductAdmonition({ brand }) {
  if (!brand?.background) return null;

  // Inherited from a parent brand, the brand having none of its own
  const parent =
    brand.backgroundBrand && brand.backgroundBrand.id !== brand.value
      ? brand.backgroundBrand
      : null;

  return (
    <Admonition variation="general_info" icon="accent">
      <h4>
        {parent
          ? `Réponse générale de la maison mère ${parent.name}`
          : `Réponse générale de la marque ${brand.label}`}
      </h4>
      {brand.background}
    </Admonition>
  );
}

export default RegisterProductAdmonition;
