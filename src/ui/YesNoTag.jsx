import Tag from "./Tag";

// "Oui" in the given color, "Non" in the neutral one
function YesNoTag({ value, type = "green" }) {
  return <Tag type={value ? type : "silver"}>{value ? "Oui" : "Non"}</Tag>;
}

export default YesNoTag;
