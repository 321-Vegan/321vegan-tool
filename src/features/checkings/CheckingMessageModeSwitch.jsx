import Radios from "@/ui/Radios";

// Segmented switch between the mail generator and its settings, emoji-only
// like the language picker. Rendered in the shared header, at the left of
// the title.
function CheckingMessageModeSwitch({ mode, onChange }) {
  return (
    <Radios
      id="checking-message-mode"
      segmented
      defaultValue={mode}
      onChange={onChange}
    >
      <Radios.RadioButton color="grey" value="generating">
        ✉️
      </Radios.RadioButton>
      <Radios.RadioButton color="grey" value="settings">
        ⚙️
      </Radios.RadioButton>
    </Radios>
  );
}

export default CheckingMessageModeSwitch;
