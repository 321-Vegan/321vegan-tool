import { useController } from "react-hook-form";
import Checkbox from "@/ui/Checkbox";
import FormRow from "@/ui/FormRow";

export default function CategoryPublicationField({
  control,
  disabled,
  hasParent,
}) {
  const { field } = useController({ control, name: "is_published" });

  return (
    <FormRow
      label="Publiée"
      hint={
        hasParent &&
        "Visible dans l’application si toutes les catégories parentes sont publiées."
      }
    >
      <Checkbox
        id="category-published"
        name={field.name}
        checked={field.value}
        onChange={field.onChange}
        disabled={disabled}
      />
    </FormRow>
  );
}
