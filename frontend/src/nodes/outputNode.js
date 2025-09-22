import { BaseNode } from "./baseNode";

export const OutputNode = ({ id, data }) => {
  return (
    <BaseNode
      id={id}
      label="Output"
      fields={[
        {
          name: "outputName",
          label: "Name",
          type: "text",
          defaultValue:
            data?.outputName || id.replace("customOutput-", "output_"),
        },
        {
          name: "outputType",
          label: "Type",
          type: "select",
          options: ["Text", "Image"],
          defaultValue: data?.outputType || "Text",
        },
      ]}
      handles={[{ type: "target", position: "Left", id: "value" }]}
    />
  );
};
