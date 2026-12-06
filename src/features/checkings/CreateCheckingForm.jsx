import { useForm } from "react-hook-form";

import { toDatetimeLocal } from "@/utils/helpers";
import { useRegisterContact } from "./useRegisterContact";

import Button from "@/ui/Button";
import Form from "@/ui/Form";
import FormRow from "@/ui/FormRow";
import Input from "@/ui/Input";
import Spinner from "@/ui/Spinner";

function CreateCheckingForm({ product, onCloseModal }) {
  const { isRegistering: isPending, registerContact } = useRegisterContact();
  const { register, formState, handleSubmit, reset } = useForm();
  const { errors } = formState;

  function onSubmit({ requested_on }) {
    registerContact(
      { product, requestedOn: requested_on },
      {
        onSuccess: () => {
          reset();
          onCloseModal?.();
        },
      },
    );
  }

  if (isPending) return <Spinner />;

  return (
    <Form type={onCloseModal ? "modal" : "regular"}>
      <FormRow
        label="Date de la prise de contact"
        error={errors.requested_on?.message}
      >
        <Input
          id="requested_on"
          type="datetime-local"
          {...register("requested_on", {
            valueAsDate: true,
            required: "Ce champ est obligatoire",
          })}
          defaultValue={toDatetimeLocal()}
          disabled={isPending}
          required
        />
      </FormRow>

      <FormRow>
        <Button
          $variation="secondary"
          type="reset"
          onClick={() => onCloseModal?.()}
          disabled={isPending}
        >
          Annuler
        </Button>
        <Button disabled={isPending} onClick={handleSubmit(onSubmit)}>
          Créer
        </Button>
      </FormRow>
    </Form>
  );
}

export default CreateCheckingForm;
