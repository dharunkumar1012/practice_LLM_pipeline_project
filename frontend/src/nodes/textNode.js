import { BaseNode } from "./baseNode";

export const TextNode = ({ id, data }) => {
  return (
    <div>
      <BaseNode
        id={id}
        label="Text"
        fields={[
          {
            name: "text",
            label: "Text",
            type: "text",
            defaultValue: data?.text || "",
          },
        ]}
        handles={[{ type: "source", position: "Right", id: "output" }]}
        autoResize={true}
        detectVariables={true}
      />
    </div>
  );
};
