import { useForm } from "react-hook-form";

import { useSaveRetailChain } from "./useSaveRetailChain";

import Button from "@/ui/Button";
import Form from "@/ui/Form";
import FormRow from "@/ui/FormRow";
import Input from "@/ui/Input";
import Textarea from "@/ui/Textarea";

// Creates a chain, or edits the given one.
function RetailChainForm({ retailChain, onCloseModal, onCreateOption }) {
  const { isSaving, saveRetailChain } = useSaveRetailChain();
  const { register, formState, handleSubmit } = useForm({
    defaultValues: {
      name: retailChain?.name ?? "",
      aliases: retailChain?.aliases.join("\n") ?? "",
    },
  });

  function onSubmit({ name, aliases }) {
    saveRetailChain(
      {
        id: retailChain?.id,
        name: name.trim(),
        aliases: aliases
          .split("\n")
          .map((alias) => alias.trim())
          .filter(Boolean),
      },
      {
        onSuccess: (saved) => {
          onCloseModal?.();
          onCreateOption?.({ value: saved.id, label: saved.name });
        },
      },
    );
  }

  return (
    <Form type={onCloseModal ? "modal" : "regular"}>
      <FormRow label="Nom" error={formState.errors.name?.message}>
        <Input
          type="text"
          id="name"
          {...register("name", {
            validate: (value) =>
              Boolean(value.trim()) || "Ce champ est obligatoire",
          })}
          disabled={isSaving}
          required
        />
      </FormRow>

      <FormRow
        label="Autres noms reconnus"
        hint="Un par ligne. Les magasins dont le nom commence par l'un d'eux sont rattachés à l'enseigne, sans tenir compte des accents ni des majuscules."
      >
        <Textarea
          id="aliases"
          rows={5}
          placeholder={"Hyper U\nU Express"}
          {...register("aliases")}
          disabled={isSaving}
        />
      </FormRow>

      <FormRow>
        <Button
          $variation="secondary"
          type="reset"
          onClick={() => onCloseModal?.()}
          disabled={isSaving}
        >
          Annuler
        </Button>
        <Button disabled={isSaving} onClick={handleSubmit(onSubmit)}>
          {retailChain ? "Modifier" : "Créer"}
        </Button>
      </FormRow>
    </Form>
  );
}

export default RetailChainForm;
