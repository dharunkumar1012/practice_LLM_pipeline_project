import { BaseNode } from "./baseNode";

export const InputNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      label="Input"
      fields={[
        {
          name: "inputName",
          label: "Name",
          type: "text",
          defaultValue: data?.inputName || id.replace("customInput-", "input_"),
        },
        {
          name: "inputType",
          label: "Type",
          type: "select",
          options: ["Text", "File"],
          defaultValue: data?.inputType || "Text",
        },
      ]}
      handles={[{ type: "source", position: "Right", id: "value" }]}
    />
  );
};
